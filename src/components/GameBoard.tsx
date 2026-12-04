import { ReactNode, useState } from 'react';
import { ImageSourcePropType, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { Card } from '../game/types';
import { spacing } from '../theme/spacing';
import { CardVisualState, MemoryCard } from './MemoryCard';

export interface GameBoardProps {
  cards: Card[];
  columns: number;
  isBoardLocked: boolean;
  onSelectCard: (cardId: number) => void;
  /** World Trip: draws the face-up side of a card (a flag or a country name). */
  renderFront?: (card: Card, cardSize: number) => ReactNode;
  /** World Trip: artwork for the hidden side of every card. */
  backImage?: ImageSourcePropType;
  /** Tallest the board may be; cards shrink (and the board centres) to fit. */
  maxHeight?: number;
}

/** Space between cards, and under each row. */
export const BOARD_GAP = spacing.sm;
const GAP = BOARD_GAP;

export function GameBoard({ cards, columns, isBoardLocked, onSelectCard, renderFront, backImage, maxHeight }: GameBoardProps) {
  // Measured via onLayout rather than derived from window width, so the grid is
  // correct regardless of whatever padding the parent screen happens to apply.
  const [boardWidth, setBoardWidth] = useState(0);
  const rows = Math.ceil(cards.length / columns);
  const widthLimited = boardWidth > 0 ? (boardWidth - GAP * (columns - 1)) / columns : 0;
  const heightLimited = maxHeight && maxHeight > 0 ? (maxHeight - GAP * rows) / rows : widthLimited;
  const cardSize = Math.max(0, Math.floor(Math.min(widthLimited, heightLimited)));
  // When height is the limit the cards no longer span the full width, so the
  // grid is given its exact width and centred.
  const gridWidth = cardSize * columns + GAP * (columns - 1);

  const handleLayout = (event: LayoutChangeEvent) => {
    setBoardWidth(event.nativeEvent.layout.width);
  };

  return (
    <View style={styles.measure} onLayout={handleLayout}>
      <View style={[styles.board, { width: cardSize > 0 ? gridWidth : undefined }]}>
      {cardSize > 0 &&
        cards.map((card) => (
          <View key={card.id} style={{ width: cardSize, height: cardSize, marginBottom: GAP }}>
            <MemoryCard
              symbol={card.symbol}
              visualState={getVisualState(card, isBoardLocked)}
              size={cardSize}
              onPress={() => onSelectCard(card.id)}
              front={renderFront?.(card, cardSize)}
              backImage={backImage}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

function getVisualState(card: Card, isBoardLocked: boolean): CardVisualState {
  if (card.state === 'matched') return 'matched';
  if (card.state === 'faceUp') return isBoardLocked ? 'mismatch' : 'faceUp';
  return isBoardLocked ? 'locked' : 'hidden';
}

const styles = StyleSheet.create({
  measure: {
    alignItems: 'center',
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
