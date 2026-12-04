import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';
import { STAR_IMAGES } from '../theme/tripAssets';

export interface StarsProps {
  /** How many of the three stars are filled (0-3). */
  count: number;
  /** Width and height of one star. */
  size: number;
  /** Filled stars pop in one after another instead of all being there at once. */
  popIn?: boolean;
}

// The star artwork has an empty margin around it; overlapping neighbours by
// this share of their width keeps the row tight.
const OVERLAP = 0.22;

/** When the first star pops in, and the gap before each one after it. */
export const STAR_POP_DELAY_MS = 900;
export const STAR_POP_GAP_MS = 350;
const STAR_POP_DURATION_MS = 260;

export function Stars({ count, size, popIn = false }: StarsProps) {
  return (
    <View style={styles.row} accessibilityLabel={`${count} of 3 stars`}>
      {[1, 2, 3].map((position) => {
        const filled = position <= count;
        const style = { width: size, height: size, marginHorizontal: (-size * OVERLAP) / 2 };
        return popIn && filled ? (
          <PoppingStar key={position} delay={STAR_POP_DELAY_MS + (position - 1) * STAR_POP_GAP_MS} style={style} />
        ) : (
          <Image key={position} source={filled ? STAR_IMAGES.filled : STAR_IMAGES.empty} style={style} resizeMode="contain" />
        );
      })}
    </View>
  );
}

/** An empty star with the filled one growing in over it after `delay`. */
function PoppingStar({ delay, style }: { delay: number; style: { width: number; height: number; marginHorizontal: number } }) {
  const { reduceMotion } = useTheme();
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = withDelay(
      delay,
      withTiming(1, { duration: reduceMotion ? 0 : STAR_POP_DURATION_MS, easing: Easing.out(Easing.back(2)) })
    );
  }, [delay, reduceMotion, shown]);

  const filledStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value * 3),
    transform: [{ scale: shown.value }],
  }));

  return (
    <View style={style}>
      <Image source={STAR_IMAGES.empty} style={styles.fill} resizeMode="contain" />
      <Animated.Image source={STAR_IMAGES.filled} style={[styles.fill, filledStyle]} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fill: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
});
