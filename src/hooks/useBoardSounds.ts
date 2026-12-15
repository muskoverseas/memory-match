import { useEffect, useRef } from 'react';
import { Card } from '../game/types';
import { playSound } from '../services/sound';

export interface BoardSoundsInput {
  cards: Card[];
  matchedPairs: number;
  /** True while a wrong pair is showing, just before it flips back. */
  isBoardLocked: boolean;
  /** Sounds only play while the round is being played (not during the peek or after it ends). */
  playing: boolean;
  /** Seconds left on a timed round, or null when there is no time limit. */
  secondsLeft: number | null;
}

/**
 * Plays the sounds that follow what happens on the board: a card turning
 * over, a pair being found, a wrong pair flipping back, and a tick for each
 * of the last ten seconds of a timed round.
 */
export function useBoardSounds({ cards, matchedPairs, isBoardLocked, playing, secondsLeft }: BoardSoundsInput) {
  const faceUpCount = cards.filter((card) => card.state === 'faceUp').length;
  const previous = useRef({ faceUpCount, matchedPairs, isBoardLocked, secondsLeft });

  useEffect(() => {
    const before = previous.current;
    previous.current = { faceUpCount, matchedPairs, isBoardLocked, secondsLeft };

    if (matchedPairs > before.matchedPairs) {
      playSound('match');
      return;
    }
    if (!playing) return;

    if (faceUpCount > before.faceUpCount) {
      playSound('cardFlip');
    } else if (before.isBoardLocked && !isBoardLocked && matchedPairs === before.matchedPairs && faceUpCount === 0) {
      playSound('mismatch');
    }

    if (secondsLeft !== null && secondsLeft !== before.secondsLeft && secondsLeft > 0 && secondsLeft <= 10) {
      playSound('tick');
    }
  }, [faceUpCount, matchedPairs, isBoardLocked, playing, secondsLeft]);
}
