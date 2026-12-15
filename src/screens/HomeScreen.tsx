import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { ReactNode, useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { useTripProgress } from '../hooks/useTripProgress';
import { playSound } from '../services/sound';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { getShadow } from '../theme/shadows';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { RootStackScreenProps } from '../types/navigation';
import { TOTAL_STAGES } from '../game/stages';

// The Home screen is painted artwork on a cream background, so like the trip
// map it keeps the same colours in both themes instead of following dark mode.
// The globe and leaves are cut from the design mock-up by
// scripts/cut_home_art.py; the title picture is made by
// scripts/make_brand_art.py, which fades its left and right edges so the
// clouds do not end in a straight cut where the picture is narrower than the screen.
const HOME_BACKGROUND = '#FDF1E2';
const HOME_ART = {
  /** Mascot, title plaque, "World Trip" ribbon and the two tagline lines. */
  hero: require('../../assets/game/home/hero.png'),
  /** The title picture's top edge, stretched up behind the status bar. */
  heroTop: require('../../assets/game/home/hero-top.png'),
  globe: require('../../assets/game/home/globe.png'),
  leaves: require('../../assets/game/home/leaves.png'),
};
// Width divided by height of each picture.
const HERO_RATIO = 1200 / 1026;
const GLOBE_RATIO = 1400 / 443;
const LEAVES_RATIO = 877 / 194;
/** How far the World Trip button sits over the globe's flat lower edge, hiding it. */
const GLOBE_OVERLAP = 12;

// Gentle motion that never stops: the globe rocks from side to side like a
// ball settling. The title stays still. It is small on purpose.
const ROCK_DEGREES = 1.3;
const ROCK_HALF_CYCLE_MS = 2600;

// Button colours: the face, and the darker rim underneath that makes it look raised.
const YELLOW = { face: '#FFD21F', rim: '#E9A100', text: '#2B1055' };
const PURPLE = { face: '#8B4DFF', rim: '#6A2BDD', text: '#FFFFFF' };
const NAVY = { face: '#4A3B8C', rim: '#32266B', text: '#FFFFFF' };

export function HomeScreen({ navigation }: RootStackScreenProps<'Home'>) {
  const { colors, colorScheme, reduceMotion } = useTheme();
  const { name: tripName, totalStars, clearedCount } = useTripProgress();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [howToPlayVisible, setHowToPlayVisible] = useState(false);

  // Swings between 0 and 1 and back, for ever. With Reduce Motion on, the globe stays still.
  const rock = useSharedValue(0.5);
  useEffect(() => {
    if (reduceMotion) {
      rock.value = 0.5;
      return undefined;
    }
    const ease = Easing.inOut(Easing.sin);
    rock.value = 0;
    rock.value = withRepeat(withTiming(1, { duration: ROCK_HALF_CYCLE_MS, easing: ease }), -1, true);
    return () => cancelAnimation(rock);
  }, [reduceMotion, rock]);

  // The globe turns about the middle of its lower edge, which is hidden behind the World Trip button.
  const rockStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(rock.value - 0.5) * 2 * ROCK_DEGREES}deg` }],
  }));

  // The title picture is as wide as the screen, but on short screens it
  // shrinks so the buttons below it always fit.
  const heroHeight = Math.min(width / HERO_RATIO, height * 0.4);
  const heroWidth = heroHeight * HERO_RATIO;
  // The globe is as wide as the screen, a little smaller on short screens.
  const globeHeight = Math.min(width / GLOBE_RATIO, height * 0.17);
  const globeWidth = globeHeight * GLOBE_RATIO;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Image
        source={HOME_ART.leaves}
        style={[styles.leaves, { width, height: width / LEAVES_RATIO }]}
        resizeMode="stretch"
        accessibilityIgnoresInvertColors
      />

      {/*
        The title picture starts below the status bar, and a cloud runs off
        its top edge. This strip carries the cloud on to the top of the
        screen; without it the cloud ended in a straight line under the clock.
      */}
      {insets.top > 0 && (
        <Image
          source={HOME_ART.heroTop}
          style={[styles.heroTop, { left: (width - heroWidth) / 2, width: heroWidth, height: insets.top + 1 }]}
          resizeMode="stretch"
          accessibilityIgnoresInvertColors
        />
      )}

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <Image
          source={HOME_ART.hero}
          style={{ width: heroWidth, height: heroHeight, alignSelf: 'center' }}
          resizeMode="contain"
          accessibilityRole="header"
          accessibilityLabel="Musk Memory, World Trip. Find every pair. A sharper mind is a happier you."
        />

        {/* The score tiles sit in the middle of the space between the title and the globe. */}
        <View style={styles.middle}>
          <View style={styles.bestRow}>
          {/* World Trip progress, so there is always something to show, even before the first game. */}
          <BestTile label="Stars" value={`${totalStars} / ${TOTAL_STAGES * 3}`} icon="star" iconColor="#FFC61A" />
          <BestTile label="Stamps" value={`${clearedCount} / ${TOTAL_STAGES}`} icon="ribbon" iconColor="#3DA9FF" />
          </View>
        </View>

        <View style={styles.globeBox} pointerEvents="none">
          {/* Rounded lower corners, so the bit that shows beside the button ends in a curve, not a flat cut. */}
          <Animated.View
            style={[styles.globeClip, { width: globeWidth, height: globeHeight, marginBottom: -GLOBE_OVERLAP }, rockStyle]}
          >
            <Image
              source={HOME_ART.globe}
              style={{ width: globeWidth, height: globeHeight }}
              resizeMode="stretch"
              accessibilityIgnoresInvertColors
            />
          </Animated.View>
        </View>

        <View style={styles.actions}>
          {/* First-time players are asked for a nickname before they see the map. */}
          <ChunkyButton
            label="World Trip"
            icon="airplane"
            palette={YELLOW}
            size="large"
            onPress={() => navigation.navigate(tripName ? 'TripMap' : 'Welcome')}
            accessibilityHint="Travel the world, match flags and collect passport stamps"
          />
          <ChunkyButton label="Quick Game" icon="play" palette={PURPLE} size="large" onPress={() => navigation.navigate('Game')} />
          <View style={styles.secondaryRow}>
            <ChunkyButton
              label="Settings"
              icon="settings-outline"
              palette={NAVY}
              size="small"
              onPress={() => navigation.navigate('Settings')}
            />
            <ChunkyButton
              label="How to Play"
              icon="help-circle-outline"
              palette={NAVY}
              size="small"
              onPress={() => setHowToPlayVisible(true)}
            />
          </View>
        </View>
      </SafeAreaView>

      <Modal visible={howToPlayVisible} animationType="fade" transparent onRequestClose={() => setHowToPlayVisible(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.card, borderColor: colors.border, ...getShadow('s3', colorScheme, colors) },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>How to Play</Text>
            <Text style={[styles.modalBody, { color: colors.textSecondary }]}>
              Tap two cards to turn them over. If they match, they stay face up. If not, they turn back, so remember
              where they were!
              {'\n\n'}
              World Trip: match flags to travel through five parts of the world. Each stage you clear earns up to 3
              stars and a passport stamp for a new country. Some stages add a twist: look first, match a flag to its
              name, limited turns, or beat the clock.
              {'\n\n'}
              Quick Game: one board of shapes. Choose its size and a time limit in Settings.
            </Text>
            <AppButton label="Got it" onPress={() => setHowToPlayVisible(false)} variant="primary" />
          </View>
        </View>
      </Modal>
    </View>
  );
}

/** A rounded button with a darker rim along the bottom; it sinks a little when pressed. */
function ChunkyButton({
  label,
  icon,
  palette,
  size,
  onPress,
  accessibilityHint,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  palette: { face: string; rim: string; text: string };
  size: 'large' | 'small';
  onPress: () => void;
  accessibilityHint?: string;
}) {
  const large = size === 'large';
  return (
    <Pressable
      onPress={() => {
        playSound('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={[styles.chunky, !large && styles.chunkyHalf, { backgroundColor: palette.rim }]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.chunkyFace,
            large ? styles.chunkyFaceLarge : styles.chunkyFaceSmall,
            { backgroundColor: palette.face, borderColor: palette.rim },
            pressed && styles.chunkyFacePressed,
          ]}
        >
          <Ionicons name={icon} size={large ? 24 : 22} color={palette.text} />
          <Text
            style={[styles.chunkyLabel, { color: palette.text, fontSize: large ? 20 : 15 }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

function BestTile({
  label,
  value,
  icon,
  iconColor,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
}): ReactNode {
  return (
    <View style={styles.bestTile} accessible accessibilityLabel={`${label}: ${value.replace('/', 'of')}`}>
      <Ionicons name={icon} size={26} color={iconColor} />
      <View style={styles.bestTileText}>
        <Text style={styles.bestTileLabel}>{label.toUpperCase()}</Text>
        <Text style={styles.bestTileValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HOME_BACKGROUND,
  },
  safeArea: {
    flex: 1,
  },
  leaves: {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
  heroTop: {
    position: 'absolute',
    top: 0,
  },
  bestRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl + spacing.sm,
  },
  bestTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: NAVY.face,
    borderColor: NAVY.rim,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  bestTileText: {
    alignItems: 'center',
  },
  bestTileLabel: {
    color: '#E9E2FF',
    fontSize: 10,
    fontFamily: typography.heading.fontFamily,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  bestTileValue: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 28,
    fontFamily: typography.stat.fontFamily,
  },
  middle: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  globeBox: {
    alignItems: 'center',
  },
  globeClip: {
    overflow: 'hidden',
    transformOrigin: 'bottom',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  actions: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chunky: {
    borderRadius: radii.round,
    paddingBottom: 5,
  },
  chunkyHalf: {
    flex: 1,
  },
  chunkyFace: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.round,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  chunkyFaceLarge: {
    height: 54,
  },
  chunkyFaceSmall: {
    height: 46,
  },
  chunkyFacePressed: {
    transform: [{ translateY: 3 }],
  },
  chunkyLabel: {
    flexShrink: 1,
    fontFamily: typography.heading.fontFamily,
  },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  modalCard: {
    width: '100%',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.title.fontSize,
    fontFamily: typography.title.fontFamily,
  },
  modalBody: {
    fontSize: typography.body.fontSize,
    fontFamily: typography.body.fontFamily,
    lineHeight: typography.body.lineHeight,
  },
});
