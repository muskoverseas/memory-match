import { ReactNode, useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';

/**
 * The scenery around the board on both game screens: the mascot peeking over
 * the score bar, and along the bottom a green hill with landmarks standing on
 * it and the hint bar resting on its slope. The pictures are cut-outs
 * (scripts/cut_game_art.py), so they sit on the light and the dark background alike.
 */
const ART = {
  scene: require('../../assets/game/scenery/scene.png'),
  mascotPeek: require('../../assets/game/scenery/mascot-peek.png'),
};
const MASCOT_RATIO = 1200 / 306;
// The scene file is 1400 wide: 442 rows of picture, then 400 rows of plain
// hill added underneath (scripts/cut_game_art.py) so it reaches the bottom
// edge behind a phone's navigation buttons.
const SCENE_PICTURE_HEIGHT = 442 / 1400;
const SCENE_FILE_HEIGHT = 842 / 1400;
/** The hill's colour along its bottom edge, for insets taller than the added rows. */
const HILL_GREEN = '#39A602';
/** The gap between the hint bar and the phone's navigation buttons or gesture line. */
const HINT_CLEARANCE = 6;

/** The game screens' own left and right padding, which the scene reaches past. */
export const SCREEN_PADDING = spacing.lg;
/** The mascot is left out on boards taller than this, and on short screens. */
const MASCOT_MAX_ROWS = 4;
const MASCOT_MIN_SCREEN_HEIGHT = 700;

/** Whether there is room for the mascot above the score bar. */
export function useShowMascot(rows: number): boolean {
  const { height } = useWindowDimensions();
  return rows <= MASCOT_MAX_ROWS && height >= MASCOT_MIN_SCREEN_HEIGHT;
}

/** The mascot with its globe and map, resting its hands on whatever is drawn next (the score bar). */
export function MascotPeek() {
  const { width } = useWindowDimensions();
  const artWidth = (width - SCREEN_PADDING * 2) * 0.8;
  return (
    <View style={styles.mascot} pointerEvents="none">
      <Image
        source={ART.mascotPeek}
        style={{ width: artWidth, height: artWidth / MASCOT_RATIO }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

export interface PlayAreaProps {
  /** Draws the board; it must not be taller than the height it is given. */
  children: (boardMaxHeight: number) => ReactNode;
}

/** Everything between the score bar and the scene: the board, centred in the height that is left. */
export function PlayArea({ children }: PlayAreaProps) {
  const [areaHeight, setAreaHeight] = useState(0);
  return (
    <View style={styles.playArea} onLayout={(event) => setAreaHeight(event.nativeEvent.layout.height)}>
      {areaHeight > 0 && children(areaHeight)}
    </View>
  );
}

const HINT_SIDE_MARGIN = SCREEN_PADDING + spacing.sm;
const HINT_PADDING = spacing.md;
const HINT_GAP = spacing.sm;

/**
 * How wide the text in the hint bar may be, given the width of the icon or
 * flag drawn before it. Used to size the text so it is never cut off.
 */
export function useHintTextWidth(leadWidth: number = 18): number {
  const { width } = useWindowDimensions();
  // The 2 is the bar's border.
  return width - 2 * (HINT_SIDE_MARGIN + HINT_PADDING) - 2 - leadWidth - HINT_GAP;
}

/**
 * The hill with its landmarks along the bottom edge of the screen, edge to
 * edge, with the hint bar (the children) resting on the hill.
 */
export function SceneFooter({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const pictureHeight = width * SCENE_PICTURE_HEIGHT;
  return (
    <View style={[styles.scene, { height: pictureHeight + insets.bottom }]}>
      <View style={[styles.sceneGround, { height: insets.bottom }]} />
      <Image
        source={ART.scene}
        style={[styles.sceneArt, { width, height: width * SCENE_FILE_HEIGHT }]}
        resizeMode="stretch"
        accessibilityIgnoresInvertColors
      />
      <View
        style={[
          styles.hint,
          // Above the bottom inset, so the bar never sits on the navigation buttons.
          { backgroundColor: colors.surface, borderColor: colors.border, bottom: insets.bottom + HINT_CLEARANCE },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Above the score bar in the stacking order, so the hands overlap its top edge.
  mascot: {
    alignItems: 'center',
    marginBottom: -5,
    zIndex: 2,
    elevation: 6,
  },
  playArea: {
    flex: 1,
    justifyContent: 'center',
  },
  scene: {
    marginHorizontal: -SCREEN_PADDING,
    overflow: 'hidden',
  },
  sceneGround: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: HILL_GREEN,
  },
  sceneArt: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  hint: {
    position: 'absolute',
    left: HINT_SIDE_MARGIN,
    right: HINT_SIDE_MARGIN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: HINT_GAP,
    minHeight: 38,
    borderRadius: radii.round,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: HINT_PADDING,
  },
});
