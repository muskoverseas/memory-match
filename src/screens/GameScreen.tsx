import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameBoard } from '../components/GameBoard';
import { GameHeader } from '../components/GameHeader';
import { SceneFooter, MascotPeek, PlayArea, SCREEN_PADDING, useHintTextWidth, useShowMascot } from '../components/GameScenery';
import { StatsBar } from '../components/StatsBar';
import { useBoardSounds } from '../hooks/useBoardSounds';
import { useGame } from '../hooks/useGame';
import { useGameSettings } from '../hooks/useGameSettings';
import { playSound } from '../services/sound';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';
import { RootStackScreenProps } from '../types/navigation';
import { fitFontSize } from '../utils/fitFontSize';
import { formatTime } from '../utils/formatTime';

const HINT_FONT_SIZE = 13;
const TIPS = ['Focus, you’ve got this.', 'Take your time — accuracy beats speed.', 'Remember what you flip.'];

export function GameScreen({ navigation }: RootStackScreenProps<'Game'>) {
  const { colors } = useTheme();
  const { difficulty, difficultyConfig, timeLimitSec, cycleDifficulty, recordResult } = useGameSettings();
  const game = useGame({ pairCount: difficultyConfig.pairCount, timeLimitSec });
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const tipWidth = useHintTextWidth();
  const hasNavigatedAway = useRef(false);
  const showMascot = useShowMascot(difficultyConfig.rows);

  useBoardSounds({
    cards: game.cards,
    matchedPairs: game.matchedPairs,
    isBoardLocked: game.isBoardLocked,
    playing: game.status === 'playing',
    secondsLeft: timeLimitSec > 0 ? timeLimitSec - game.seconds : null,
  });

  useEffect(() => {
    if (hasNavigatedAway.current) return;

    if (game.status === 'won') {
      hasNavigatedAway.current = true;
      playSound('stageClear');
      const newBests = recordResult(difficulty, { seconds: game.seconds, moves: game.moves });
      navigation.replace('Win', {
        difficulty,
        moves: game.moves,
        seconds: game.seconds,
        matchedPairs: game.matchedPairs,
        totalPairs: game.totalPairs,
        newBestTime: newBests.time,
        newBestMoves: newBests.moves,
      });
    } else if (game.status === 'timeUp') {
      hasNavigatedAway.current = true;
      playSound('stageFail');
      navigation.replace('TimeUp', {
        difficulty,
        moves: game.moves,
        matchedPairs: game.matchedPairs,
        totalPairs: game.totalPairs,
        timeLimitSec,
      });
    }
  }, [game.status, game.seconds, game.moves, game.matchedPairs, game.totalPairs, difficulty, timeLimitSec, navigation, recordResult]);

  const timeValue =
    timeLimitSec > 0 ? formatTime(Math.max(0, timeLimitSec - game.seconds)) : formatTime(game.seconds);
  const timeLow = timeLimitSec > 0 && timeLimitSec - game.seconds <= 10;
  const difficultyLabel = `${difficultyConfig.label} ${difficultyConfig.columns}×${difficultyConfig.rows}`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <GameHeader
        difficultyLabel={difficultyLabel}
        onBack={() => navigation.navigate('Home')}
        onCycleDifficulty={cycleDifficulty}
        onRestart={game.restart}
      />

      <View>
        {showMascot && <MascotPeek />}
        <StatsBar
          items={[
          {
            label: 'Pairs',
            value: `${game.matchedPairs} / ${game.totalPairs}`,
            icon: 'star',
            iconColor: colors.accentYellow,
            valueColor: colors.accent,
          },
          { label: 'Moves', value: `${game.moves}`, icon: 'footsteps', iconColor: colors.info },
          {
            label: timeLimitSec > 0 ? 'Time Left' : 'Time',
            value: timeValue,
            icon: 'time',
            iconColor: timeLow ? colors.mismatch : colors.success,
            valueColor: timeLow ? colors.mismatch : colors.success,
          },
        ]}
        />
      </View>

      {/* The board is centred in whatever height is left above the hill scene. */}
      <PlayArea>
        {(boardMaxHeight) => (
          <GameBoard
            cards={game.cards}
            columns={difficultyConfig.columns}
            isBoardLocked={game.isBoardLocked}
            onSelectCard={game.selectCard}
            maxHeight={boardMaxHeight}
          />
        )}
      </PlayArea>

      <SceneFooter>
        <Ionicons name="bulb-outline" size={18} color={colors.accent} />
        <Text
          style={[styles.tipText, { color: colors.textPrimary, fontSize: fitFontSize(tip, HINT_FONT_SIZE, tipWidth) }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {tip}
        </Text>
      </SceneFooter>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  tipText: {
    flexShrink: 1,
    fontSize: HINT_FONT_SIZE,
    fontFamily: typography.heading.fontFamily,
    textAlign: 'center',
  },
});
