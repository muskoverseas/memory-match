import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stars } from '../components/Stars';
import { REGIONS } from '../game/countries';
import { Stage, STAGES, STAGES_PER_REGION, TOTAL_STAGES } from '../game/stages';
import { useTripProgress } from '../hooks/useTripProgress';
import { playSound } from '../services/sound';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';
import {
  LANDMARKS,
  LANDMARKS_LOCKED,
  MAP_TILES,
  MAP_TILES_PALE,
  PATH_STONES,
  REGION_BADGES,
  STAGE_BUTTONS,
  TRIP_MASCOTS,
} from '../theme/tripAssets';
import { typography } from '../theme/typography';
import { RootStackScreenProps } from '../types/navigation';

// The map is painted artwork on a cream background, so this screen keeps the
// same light colours in both themes instead of following dark mode.
const MAP_BACKGROUND = '#FBF5EA';
const INK = '#1C1026';
const INK_SOFT = '#6B7280';
const PURPLE = '#6F5AF7';

/** Height of a map tile as a multiple of its width (the artwork is 841 x 1870). */
const TILE_RATIO = 1870 / 841;
/**
 * Where the cream path sits across a tile (0 = left edge, 1 = right edge) at
 * each of the twelve stage heights, bottom stage first. Measured from the
 * artwork; all three region tiles share the same winding path.
 */
const PATH_X = [0.44, 0.4, 0.29, 0.36, 0.54, 0.575, 0.41, 0.31, 0.445, 0.565, 0.4, 0.45];
/** How far down a tile the first and last stage sit (0 = top, 1 = bottom). */
const FIRST_STAGE_Y = 0.94;
const LAST_STAGE_Y = 0.09;
/** Height of the "coming soon" strip above the last region, as a share of a tile. */
const SOON_SHARE = 0.36;

// Sizes as a share of the screen width, so the map scales with the device.
const BUTTON_SIZE = 0.21;
const FINALE_SIZE = 0.27;
const STONE_SIZE = 0.065;
const MASCOT_SIZE = 0.2;
const LANDMARK_SIZE = 0.27;

// The mascot's hop to the next stage, started once the map is back on screen.
const HOP_DELAY_MS = 450;
const HOP_DURATION_MS = 800;

// Small motions that keep the map alive. All of them stop when Reduce Motion is on.
/** The stage to play next grows and shrinks a little, with a ring spreading out behind it. */
const PULSE_SCALE = 1.07;
const PULSE_HALF_CYCLE_MS = 800;
const RING_CYCLE_MS = 1600;
/** The waiting mascot drifts up and down by this share of its height. */
const BOB_SHARE = 0.04;
const BOB_HALF_CYCLE_MS = 1100;
/** A locked stage wobbles sideways by this many pixels when tapped. */
const SHAKE_DISTANCE = 6;

interface Point {
  x: number;
  y: number;
}

export function TripMapScreen({ navigation }: RootStackScreenProps<'TripMap'>) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { name, starsOf, isUnlocked, currentStage, totalStars } = useTripProgress();
  const scrollRef = useRef<ScrollView>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const hasScrolled = useRef(false);

  const tileHeight = width * TILE_RATIO;
  const soonHeight = tileHeight * SOON_SHARE;
  const contentHeight = soonHeight + tileHeight * REGIONS.length + insets.bottom;

  // Regions are stacked with the first one at the bottom, so the trip climbs up the screen.
  const tileTop = (regionIndex: number) => soonHeight + (REGIONS.length - 1 - regionIndex) * tileHeight;

  const pointOf = (stage: Stage): Point => {
    const regionIndex = Math.floor((stage.number - 1) / STAGES_PER_REGION);
    const share = FIRST_STAGE_Y - (stage.indexInRegion * (FIRST_STAGE_Y - LAST_STAGE_Y)) / (STAGES_PER_REGION - 1);
    return { x: PATH_X[stage.indexInRegion] * width, y: tileTop(regionIndex) + share * tileHeight };
  };

  // Keep the stage the player is on in view: jump there on first show, glide there after a clear.
  const focusStage = currentStage ?? STAGES[TOTAL_STAGES - 1];
  const focusY = pointOf(focusStage).y;
  useEffect(() => {
    if (viewportHeight === 0) return;
    const y = Math.max(0, Math.min(focusY - viewportHeight * 0.55, contentHeight - viewportHeight));
    scrollRef.current?.scrollTo({ y, animated: hasScrolled.current });
    hasScrolled.current = true;
  }, [focusY, viewportHeight, contentHeight]);

  const mascotSize = width * MASCOT_SIZE;
  // Once the whole trip is finished the mascot stays at the last stage.
  const tripFinished = currentStage === undefined;
  const mascotStage = focusStage;

  /** Top-left corner of the mascot when it stands beside a stage. */
  const mascotSpot = (stage: Stage): Point => {
    const point = pointOf(stage);
    // Stand on whichever side of the path has more room. At a region's last
    // stage the landmark is on the left, so go right.
    const x = stage.isFinale
      ? point.x + width * 0.13
      : point.x < width * 0.45
        ? point.x + width * 0.08
        : point.x - width * 0.08 - mascotSize;
    return { x, y: point.y - mascotSize * 0.8 };
  };

  // The mascot is drawn at `standingAt`. When progress moves on while a stage
  // is being played, it stays put until the map is on screen again and then
  // hops across to the new stage, so the player sees the trip move forward.
  const { reduceMotion } = useTheme();
  const isFocused = useIsFocused();
  const [standingAt, setStandingAt] = useState(mascotStage.number);
  const hop = useSharedValue(0);
  const hopping = isFocused && standingAt !== mascotStage.number;

  useEffect(() => {
    if (!isFocused || standingAt === mascotStage.number) return undefined;
    if (reduceMotion) {
      setStandingAt(mascotStage.number);
      return undefined;
    }
    hop.value = 0;
    hop.value = withDelay(HOP_DELAY_MS, withTiming(1, { duration: HOP_DURATION_MS, easing: Easing.inOut(Easing.quad) }));
    const takeOff = setTimeout(() => playSound('hop'), HOP_DELAY_MS);
    const done = setTimeout(() => setStandingAt(mascotStage.number), HOP_DELAY_MS + HOP_DURATION_MS + 60);
    return () => {
      clearTimeout(takeOff);
      clearTimeout(done);
    };
  }, [isFocused, standingAt, mascotStage.number, reduceMotion, hop]);

  // Back to the start of the hop only after the mascot has landed, so it never jumps backwards.
  useEffect(() => {
    hop.value = 0;
  }, [standingAt, hop]);

  const hopFrom = mascotSpot(STAGES[standingAt - 1]);
  const hopTo = mascotSpot(mascotStage);
  const hopHeight = mascotSize * 0.7;
  const mascotStyle = useAnimatedStyle(() => ({
    left: hopFrom.x + (hopTo.x - hopFrom.x) * hop.value,
    top: hopFrom.y + (hopTo.y - hopFrom.y) * hop.value - Math.sin(Math.PI * hop.value) * hopHeight,
  }));

  // While it waits beside a stage, the mascot bobs gently up and down.
  const bob = useSharedValue(0.5);
  useEffect(() => {
    if (reduceMotion) {
      bob.value = 0.5;
      return undefined;
    }
    bob.value = 0;
    bob.value = withRepeat(withTiming(1, { duration: BOB_HALF_CYCLE_MS, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(bob);
  }, [reduceMotion, bob]);
  const bobDistance = mascotSize * BOB_SHARE;
  const bobStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (bob.value - 0.5) * 2 * bobDistance }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
      >
        <View style={{ width, height: contentHeight }}>
          {/* Coming soon: the bottom of a pale tile, so the path visibly carries on. */}
          <View style={[styles.soonStrip, { width, height: soonHeight }]}>
            <Image
              source={MAP_TILES_PALE.comingSoon}
              style={{ width, height: tileHeight, opacity: 0.45 }}
              resizeMode="stretch"
            />
            <View style={[styles.soonContent, { paddingTop: insets.top + 64 }]}>
              <Image
                source={STAGE_BUTTONS.soon}
                style={{ width: width * BUTTON_SIZE, height: width * BUTTON_SIZE }}
                resizeMode="contain"
              />
              <Text style={styles.soonText}>More adventures are on the way</Text>
            </View>
          </View>

          {REGIONS.map((region, regionIndex) => {
            const firstStage = STAGES[regionIndex * STAGES_PER_REGION];
            const reached = isUnlocked(firstStage.number);
            const top = tileTop(regionIndex);
            return (
              <View key={region.id} style={[styles.tile, { top, width, height: tileHeight }]}>
                <Image
                  source={reached ? MAP_TILES[region.id] : MAP_TILES_PALE[region.id]}
                  style={{ width, height: tileHeight }}
                  resizeMode="stretch"
                />
                <View style={[styles.regionLabel, { bottom: tileHeight * 0.012, right: spacing.lg }]}>
                  <Image source={REGION_BADGES[region.id]} style={styles.regionBadge} resizeMode="contain" />
                  <Text style={styles.regionName}>{region.name}</Text>
                </View>
              </View>
            );
          })}

          {/*
            Each region's landmark stands in the plain cream gap where its tile
            meets the next one, beside the region's last stage, so it never
            covers the painted scenery. It stays grey until that stage is cleared.
          */}
          {REGIONS.map((region, regionIndex) => {
            const finale = STAGES[regionIndex * STAGES_PER_REGION + STAGES_PER_REGION - 1];
            const size = width * LANDMARK_SIZE;
            const colour = LANDMARKS[region.id];
            const grey = LANDMARKS_LOCKED[region.id];
            if (!colour || !grey) return null;
            return (
              <Landmark
                key={`landmark-${region.id}`}
                colour={colour}
                grey={grey}
                earned={starsOf(finale.number) > 0}
                onScreen={isFocused}
                reduceMotion={reduceMotion}
                size={size}
                left={width * 0.03}
                top={tileTop(regionIndex) - size * 0.5}
              />
            );
          })}

          {/* One stepping stone between each pair of neighbouring stages. */}
          {STAGES.slice(0, -1).map((stage) => {
            const from = pointOf(stage);
            const to = pointOf(STAGES[stage.number]);
            const size = width * STONE_SIZE;
            return (
              <Image
                key={`stone-${stage.number}`}
                source={starsOf(stage.number) > 0 ? PATH_STONES.travelled : PATH_STONES.ahead}
                style={[
                  styles.absolute,
                  { width: size, height: size, left: (from.x + to.x) / 2 - size / 2, top: (from.y + to.y) / 2 - size / 2 },
                ]}
                resizeMode="contain"
              />
            );
          })}

          {STAGES.map((stage) => (
            <StageButton
              key={stage.number}
              stage={stage}
              point={pointOf(stage)}
              screenWidth={width}
              stars={starsOf(stage.number)}
              unlocked={isUnlocked(stage.number)}
              isNext={stage.number === currentStage?.number}
              reduceMotion={reduceMotion}
              onPress={() => navigation.navigate('Stage', { stageNumber: stage.number })}
            />
          ))}

          <Animated.View
            pointerEvents="none"
            style={[styles.absolute, { width: mascotSize, height: mascotSize }, mascotStyle]}
          >
            <Animated.Image
              source={hopping || tripFinished ? TRIP_MASCOTS.jump : TRIP_MASCOTS.wave}
              style={[{ width: mascotSize, height: mascotSize }, bobStyle]}
              resizeMode="contain"
            />
          </Animated.View>
        </View>
      </ScrollView>

      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]} pointerEvents="box-none">
        <RoundButton icon="chevron-back" label="Back to Home" onPress={() => navigation.popTo('Home')} />
        <View style={styles.playerPill}>
          <Text style={styles.playerName} numberOfLines={1}>
            {name || 'Explorer'}
          </Text>
          <Ionicons name="star" size={14} color="#FFB200" />
          <Text style={styles.playerStars}>
            {totalStars} / {TOTAL_STAGES * 3}
          </Text>
        </View>
        <RoundButton icon="book" label="Open passport" onPress={() => navigation.navigate('Passport')} />
      </View>
    </View>
  );
}

function StageButton({
  stage,
  point,
  screenWidth,
  stars,
  unlocked,
  isNext,
  reduceMotion,
  onPress,
}: {
  stage: Stage;
  point: Point;
  screenWidth: number;
  stars: number;
  unlocked: boolean;
  /** The stage the player is due to play next; it pulses to draw the eye. */
  isNext: boolean;
  reduceMotion: boolean;
  onPress: () => void;
}) {
  const cleared = stars > 0;
  const showFinaleArt = stage.isFinale && unlocked && !cleared;
  const size = screenWidth * (showFinaleArt ? FINALE_SIZE : BUTTON_SIZE);
  const source = cleared
    ? STAGE_BUTTONS.cleared
    : !unlocked
      ? STAGE_BUTTONS.locked
      : showFinaleArt
        ? STAGE_BUTTONS.finale
        : STAGE_BUTTONS.current;
  // Inside its square image the button's body is centred about two thirds of
  // the way down, and its flat top face a little above that.
  const bodyCentre = showFinaleArt ? 0.62 : 0.665;
  const faceCentre = showFinaleArt ? 0.52 : 0.56;
  const numberSize = size * 0.2;

  const pulse = useSharedValue(0);
  const ring = useSharedValue(0);
  const shake = useSharedValue(0);
  const pulsing = isNext && !reduceMotion;

  useEffect(() => {
    if (!pulsing) {
      pulse.value = 0;
      ring.value = 0;
      return undefined;
    }
    pulse.value = withRepeat(
      withTiming(1, { duration: PULSE_HALF_CYCLE_MS, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    ring.value = withRepeat(withTiming(1, { duration: RING_CYCLE_MS, easing: Easing.out(Easing.quad) }), -1, false);
    return () => {
      cancelAnimation(pulse);
      cancelAnimation(ring);
    };
  }, [pulsing, pulse, ring]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }, { scale: 1 + pulse.value * (PULSE_SCALE - 1) }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - ring.value),
    transform: [{ scale: 0.7 + ring.value * 0.9 }],
  }));

  // A locked stage cannot be opened, but tapping it gives a little "no" wobble.
  const wobble = () => {
    if (reduceMotion) return;
    const step = { duration: 60 };
    shake.value = withSequence(
      withTiming(-SHAKE_DISTANCE, step),
      withTiming(SHAKE_DISTANCE, step),
      withTiming(-SHAKE_DISTANCE * 0.6, step),
      withTiming(SHAKE_DISTANCE * 0.6, step),
      withTiming(0, step)
    );
  };

  const ringSize = size * 0.72;

  return (
    <Pressable
      onPress={() => {
        if (!unlocked) {
          wobble();
          return;
        }
        playSound('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ disabled: !unlocked }}
      accessibilityLabel={
        !unlocked
          ? `Stage ${stage.number}, locked`
          : cleared
            ? `Stage ${stage.number}, ${stage.featured.name}, cleared with ${stars} of 3 stars. Play again.`
            : `Stage ${stage.number}, ${stage.featured.name}. Play.`
      }
      style={({ pressed }) => [
        styles.absolute,
        { width: size, height: size, left: point.x - size / 2, top: point.y - size * bodyCentre },
        pressed && unlocked && { transform: [{ scale: 0.94 }] },
      ]}
    >
      {pulsing && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            {
              width: ringSize,
              height: ringSize,
              borderRadius: ringSize / 2,
              left: (size - ringSize) / 2,
              top: size * bodyCentre - ringSize / 2,
            },
            ringStyle,
          ]}
        />
      )}
      <Animated.View style={bodyStyle}>
      <Image source={source} style={{ width: size, height: size }} resizeMode="contain" />
      {unlocked && (
        <Text
          style={[
            styles.stageNumber,
            { top: size * faceCentre - numberSize * 0.7, fontSize: numberSize, lineHeight: numberSize * 1.4 },
          ]}
        >
          {stage.number}
        </Text>
      )}
      {cleared && (
        <View style={[styles.stageStars, { top: size * 0.76 }]}>
          <Stars count={stars} size={size * 0.27} />
        </View>
      )}
      </Animated.View>
    </Pressable>
  );
}

/**
 * A region's landmark. It is grey until the region's last stage is cleared;
 * the first time the map is shown after that, it turns to colour with a bounce.
 */
function Landmark({
  colour,
  grey,
  earned,
  onScreen,
  reduceMotion,
  size,
  left,
  top,
}: {
  colour: ImageSourcePropType;
  grey: ImageSourcePropType;
  earned: boolean;
  onScreen: boolean;
  reduceMotion: boolean;
  size: number;
  left: number;
  top: number;
}) {
  // What is drawn lags behind `earned` until the map is back on screen, so the change is seen.
  const [shownEarned, setShownEarned] = useState(earned);
  const bounce = useSharedValue(1);

  useEffect(() => {
    if (!onScreen || earned === shownEarned) return undefined;
    if (!earned || reduceMotion) {
      setShownEarned(earned);
      return undefined;
    }
    const reveal = setTimeout(() => {
      setShownEarned(true);
      bounce.value = withSequence(
        withTiming(1.3, { duration: 220, easing: Easing.out(Easing.quad) }),
        withTiming(0.92, { duration: 160 }),
        withTiming(1.06, { duration: 140 }),
        withTiming(1, { duration: 120 })
      );
    }, HOP_DELAY_MS);
    return () => clearTimeout(reveal);
  }, [onScreen, earned, shownEarned, reduceMotion, bounce]);

  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));

  return (
    <Animated.Image
      source={shownEarned ? colour : grey}
      style={[styles.absolute, { width: size, height: size, left, top }, bounceStyle]}
      resizeMode="contain"
    />
  );
}

function RoundButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        playSound('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.roundButton, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={22} color={PURPLE} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: MAP_BACKGROUND,
  },
  absolute: {
    position: 'absolute',
  },
  tile: {
    position: 'absolute',
    left: 0,
  },
  soonStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  soonContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  soonText: {
    color: INK_SOFT,
    fontSize: typography.body.fontSize,
    fontFamily: typography.heading.fontFamily,
    textAlign: 'center',
  },
  regionLabel: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: radii.round,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
  },
  regionBadge: {
    width: 30,
    height: 30,
  },
  regionName: {
    color: INK,
    fontSize: 14,
    fontFamily: typography.heading.fontFamily,
  },
  stageNumber: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFFFFF',
    fontFamily: typography.stat.fontFamily,
    textShadowColor: 'rgba(28, 16, 38, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  pulseRing: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: PURPLE,
  },
  stageStars: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E7EB',
  },
  playerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: '60%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E7EB',
    borderRadius: radii.round,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  playerName: {
    flexShrink: 1,
    color: INK,
    fontSize: 14,
    fontFamily: typography.heading.fontFamily,
    marginRight: spacing.xs,
  },
  playerStars: {
    color: INK,
    fontSize: 14,
    fontFamily: typography.heading.fontFamily,
  },
});
