import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveMismatch, selectCard as selectCardLogic } from '../game/match';
import { buildStageDeck, Stage } from '../game/stages';
import { Card, GameState } from '../game/types';
import { useTimer } from './useTimer';

const MISMATCH_DELAY_MS = 700;

export type StageStatus = 'peeking' | 'playing' | 'won' | 'timeUp' | 'outOfMoves';

export interface UseStageGameResult {
  cards: Card[];
  status: StageStatus;
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  seconds: number;
  /** True for the brief window where two mismatched cards are visible and every other card is untappable. */
  isBoardLocked: boolean;
  /** Country code of the pair found most recently, or null before the first match. */
  lastMatched: string | null;
  selectCard: (cardId: number) => void;
  restart: () => void;
}

interface Round {
  game: GameState;
  lastMatched: string | null;
  /** Bumped on every restart so the peek countdown starts again. */
  id: number;
}

function newRound(stage: Stage, id: number): Round {
  return {
    game: {
      cards: buildStageDeck(stage),
      status: 'playing',
      moves: 0,
      selectedIds: [],
      matchedPairs: 0,
      totalPairs: stage.pairCount,
    },
    lastMatched: null,
    id,
  };
}

/**
 * Runs one World Trip stage. The matching rules are the same pure functions
 * the classic game uses (game/match.ts); this hook adds what stages need on
 * top: flag decks, the "look first" peek, and move and time limits.
 */
export function useStageGame(stage: Stage): UseStageGameResult {
  const [round, setRound] = useState(() => newRound(stage, 0));
  const [peeking, setPeeking] = useState(stage.peekSec > 0);
  const mismatchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingMismatch = useCallback(() => {
    if (mismatchTimeout.current !== null) {
      clearTimeout(mismatchTimeout.current);
      mismatchTimeout.current = null;
    }
  }, []);

  // Guarantees the pending mismatch timer never fires after this hook unmounts.
  useEffect(() => clearPendingMismatch, [clearPendingMismatch]);

  // Peek stages: show every card for a few seconds at the start of each round.
  useEffect(() => {
    if (stage.peekSec <= 0) return undefined;
    setPeeking(true);
    const timeout = setTimeout(() => setPeeking(false), stage.peekSec * 1000);
    return () => clearTimeout(timeout);
  }, [stage.peekSec, round.id]);

  const { game } = round;
  const won = game.status === 'won';
  const outOfMoves = stage.moveLimit > 0 && !won && game.moves >= stage.moveLimit;
  // The clock stops as soon as the round is over, whichever way it ended.
  const { seconds, reset: resetTimer } = useTimer(!won && !peeking && !outOfMoves);

  const timeUp = stage.timeLimitSec > 0 && !won && seconds >= stage.timeLimitSec;
  const status: StageStatus = won ? 'won' : peeking ? 'peeking' : timeUp ? 'timeUp' : outOfMoves ? 'outOfMoves' : 'playing';

  const selectCard = useCallback(
    (cardId: number) => {
      if (status !== 'playing') return;

      setRound((current) => {
        const next = selectCardLogic(current.game, cardId);
        if (next === current.game) return current;

        // Two pending ids on a new state means this tap just completed a
        // mismatched pair; that is the one moment the flip-back is scheduled.
        if (next.selectedIds.length === 2) {
          clearPendingMismatch();
          mismatchTimeout.current = setTimeout(() => {
            mismatchTimeout.current = null;
            setRound((latest) => ({ ...latest, game: resolveMismatch(latest.game) }));
          }, MISMATCH_DELAY_MS);
        }

        const justMatched = next.matchedPairs > current.game.matchedPairs;
        const matchedSymbol = justMatched ? next.cards.find((card) => card.id === cardId)?.symbol ?? null : null;
        return { ...current, game: next, lastMatched: matchedSymbol ?? current.lastMatched };
      });
    },
    [status, clearPendingMismatch]
  );

  const restart = useCallback(() => {
    clearPendingMismatch();
    resetTimer();
    setRound((current) => newRound(stage, current.id + 1));
  }, [clearPendingMismatch, resetTimer, stage]);

  // While peeking, every card is drawn face up without touching the real game state.
  const cards = peeking ? game.cards.map((card) => ({ ...card, state: 'faceUp' as const })) : game.cards;

  return {
    cards,
    status,
    moves: game.moves,
    matchedPairs: game.matchedPairs,
    totalPairs: game.totalPairs,
    seconds,
    isBoardLocked: !peeking && game.selectedIds.length === 2,
    lastMatched: round.lastMatched,
    selectCard,
    restart,
  };
}
