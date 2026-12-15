import { Image, StyleSheet, View } from 'react-native';
import { getCountry } from '../game/countries';
import { FLAG_IMAGES, FLAG_RATIOS } from '../theme/tripAssets';

export interface FlagImageProps {
  /** Two-letter country code. */
  code: string;
  /** The flag is scaled to fit inside this box without being stretched. */
  maxWidth: number;
  maxHeight: number;
}

// Nepal's flag is not a rectangle, so a rectangular outline would look wrong.
const NO_OUTLINE = new Set(['np']);

/**
 * Draws a flag at its own official proportions (they differ: most are 3:2,
 * some 2:1, Switzerland is square) with a thin outline, so flags with white
 * areas do not blend into a white card.
 */
export function FlagImage({ code, maxWidth, maxHeight }: FlagImageProps) {
  const source = FLAG_IMAGES[code];
  const ratio = FLAG_RATIOS[code] ?? 1.5;

  let width = maxWidth;
  let height = width / ratio;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * ratio;
  }

  // The flag fills a box of exactly its own shape, so it is never cropped or
  // stretched. The outline is a separate layer on top: a border on the box
  // itself would make the inside a hair too wide and leave a white strip.
  return (
    <View style={[styles.box, { width, height }]}>
      <Image
        source={source}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel={`Flag of ${getCountry(code).name}`}
      />
      {!NO_OUTLINE.has(code) && <View style={styles.outline} pointerEvents="none" />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 3,
    overflow: 'hidden',
  },
  outline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderColor: 'rgba(28, 16, 38, 0.18)',
    borderRadius: 3,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
