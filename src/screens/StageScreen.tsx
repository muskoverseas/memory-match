import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { FactCard } from '../components/FactCard';
import { FlagImage } from '../components/FlagImage';
import { GameBoard } from '../components/GameBoard';
import { SceneFooter, MascotPeek, PlayArea, SCREEN_PADDING, useHintTextWidth, useShowMascot } from '../components/GameScenery';
import { STAR_POP_DELAY_MS, STAR_POP_GAP_MS, Stars } from '../components/Stars';
import { StatsBar } from '../components/StatsBar';
import { getCountry } from '../game/countries';
import { describeStage, getStage, Stage, STAGE_KIND_LABEL, STAGES, starsFor } from '../game/stages';
import { Card } from '../game/types';
import { useBoardSounds } from '../hooks/useBoardSounds';
import { useStageGame } from '../hooks/useStageGame';
import { useTripProgress } from '../hooks/useTripProgress';
import { showInterstitialThen } from '../services/ads';
import { playSound } from '../services/sound';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { getShadow } from '../theme/shadows';
import { spacing } from '../theme/spacing';
import { CARD_BACKS, STAGE_ICONS, TRIP_MASCOTS } from '../theme/tripAssets';
import { typography } from '../theme/typography';
import { RootStackScreenProps } from '../types/navigation';
import { fitFontSize } from '../utils/fitFontSize';
import { formatTime } from '../utils/formatTime';

/** A short pause so the jingle does not land on top of the last pair's sound. */
const CLEAR_JINGLE_DELAY_MS = 300;
/** Text size in the hint bar under the board; long hints are made smaller to fit. */
const HINT_FONT_SIZE = 13;
const PEEK_HINT = 'Look closely. They are about to flip!';
const START_HINT = 'Tap two cards. Remember what you see.';

interface ClearResult {
  stars: number;
  /** True the first time this stage is cleared, which is when its passport stamp is earned. */
  firstClear: boolean;
}

export function StageScreen({ navigation, route }: RootStackScreenProps<'Stage'>) {
  const { colors, colorScheme } = useTheme();
  const { recordClear } = useTripProgress();
  const stage: Stage = getStage(route.params.stageNumber) ?? STAGES[0];
  const game = useStageGame(stage);
  const [result, setResult] = useState<ClearResult | null>(null);
  const boardRows = Math.ceil((stage.pairCount * 2) / stage.columns);
  const showMascot = useShowMascot(boardRows);

  // Save the clear exactly once per round, the moment the last pair is found.
  useEffect(() => {
    if (game.status !== 'won' || result) return;
    const stars = starsFor(stage, game.moves);
    setResult({ stars, firstClear: recordClear(stage.number, stars) });
  }, [game.status, game.moves, result, stage, recordClear]);

  useBoardSounds({
    cards: game.cards,
    matchedPairs: game.matchedPairs,
    isBoardLocked: game.isBoardLocked,
    playing: game.status === 'playing',
    secondsLeft: stage.timeLimitSec > 0 ? stage.timeLimitSec - game.seconds : null,
  });

  // Sounds for the moments a round changes: the peek ending, and the round
  // being won or lost.
  const lastStatus = useRef(game.status);
  useEffect(() => {
    const before = lastStatus.current;
    lastStatus.current = game.status;
    if (before === game.status) return;
    if (before === 'peeking' && game.status === 'playing') playSound('peekEnd');
    if (game.status === 'timeUp' || game.status === 'outOfMoves') playSound('stageFail');
  }, [game.status]);

  // Stage cleared: the jingle, then one chime as each star pops in, then the
  // stamp when a new one was earned. The timings match the Stars animation.
  useEffect(() => {
    if (!result) return undefined;
    const timers = [setTimeout(() => playSound('stageClear'), CLEAR_JINGLE_DELAY_MS)];
    for (let star = 0; star < result.stars; star += 1) {
      timers.push(setTimeout(() => playSound('star'), STAR_POP_DELAY_MS + star * STAR_POP_GAP_MS));
    }
    if (result.firstClear) {
      timers.push(setTimeout(() => playSound('stamp'), STAR_POP_DELAY_MS + result.stars * STAR_POP_GAP_MS + 200));
    }
    return () => timers.forEach(clearTimeout);
  }, [result]);

  const handleRestart = () => {
    setResult(null);
    game.restart();
  };

  /** Leaving a finished round for the map: every few rounds a full-screen ad comes first. */
  const leaveToMap = () => showInterstitialThen(() => navigation.popTo('TripMap'));

  const nextStage = getStage(stage.number + 1);
  const failed = game.status === 'timeUp' || game.status === 'outOfMoves';

  const timeLeft = Math.max(0, stage.timeLimitSec - game.seconds);
  const timeLow = stage.timeLimitSec > 0 && timeLeft <= 10;
  const movesLeft = Math.max(0, stage.moveLimit - game.moves);
  const movesLow = stage.moveLimit > 0 && movesLeft <= 3;

  // A long single word ("Netherlands") must not be split across two lines,
  // so the name is sized to let its longest word fit the card's width.
  const nameFontSize = (name: string, cardSize: number) => {
    const longestWord = Math.max(...name.split(' ').map((word) => word.length));
    const fitsWord = (cardSize - 14) / (longestWord * 0.62);
    return Math.max(8, Math.min(16, cardSize * 0.17, fitsWord));
  };

  // "You found …" follows a flag, which is wider than the icon before the other hints.
  const foundTextWidth = useHintTextWidth(36);
  const hintTextWidth = useHintTextWidth();

  const renderFront = (card: Card, cardSize: number) =>
    card.face === 'name' ? (
      <Text
        style={[
          styles.nameCardText,
          {
            color: colors.textPrimary,
            fontSize: nameFontSize(getCountry(card.symbol).cardName ?? getCountry(card.symbol).name, cardSize),
          },
        ]}
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {getCountry(card.symbol).cardName ?? getCountry(card.symbol).name}
      </Text>
    ) : (
      <View style={styles.flagCard}>
        <FlagImage code={card.symbol} maxWidth={cardSize * 0.74} maxHeight={cardSize * 0.46} />
        {/*
          The country's name sits under its flag so players learn it as they
          play. In a flag-to-name stage that would give the answer away, so
          there it only appears once the pair has been found.
        */}
        {(stage.kind !== 'names' || card.state === 'matched') && (
          <Text
            style={[
              styles.flagCardName,
              {
                color: colors.textPrimary,
                // Sized so that a long name ("South Korea") still fits the card's width.
                fontSize: fitFontSize(
                  getCountry(card.symbol).cardName ?? getCountry(card.symbol).name,
                  Math.max(9, Math.min(14, cardSize * 0.13)),
                  cardSize - 12,
                  7
                ),
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {getCountry(card.symbol).cardName ?? getCountry(card.symbol).name}
          </Text>
        )}
      </View>
    );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" label="Back to the map" onPress={() => navigation.popTo('TripMap')} />
        <View style={styles.headerTitle}>
          <Text style={[styles.stageTitle, { color: colors.textPrimary }]}>Stage {stage.number}</Text>
          <Text style={[styles.stageRegion, { color: colors.textSecondary }]}>{stage.region.name}</Text>
        </View>
        <IconButton icon="refresh" label="Restart stage" onPress={handleRestart} />
      </View>

      <View style={[styles.ruleCard, { backgroundColor: colors.accentSoft }]}>
        <View style={styles.ruleIconPlate}>
          <Image source={STAGE_ICONS[stage.kind]} style={styles.ruleIcon} resizeMode="contain" />
        </View>
        <View style={styles.ruleText}>
          <Text style={[styles.ruleTitle, { color: colors.textPrimary }]}>{STAGE_KIND_LABEL[stage.kind]}</Text>
          <Text style={[styles.ruleBody, { color: colors.textSecondary }]}>{describeStage(stage)}</Text>
        </View>
      </View>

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
          stage.moveLimit > 0
            ? {
                label: 'Turns Left',
                value: `${movesLeft}`,
                icon: 'footsteps',
                iconColor: movesLow ? colors.mismatch : colors.info,
                valueColor: movesLow ? colors.mismatch : undefined,
              }
            : { label: 'Turns', value: `${game.moves}`, icon: 'footsteps', iconColor: colors.info },
          stage.timeLimitSec > 0
            ? {
                label: 'Time Left',
                value: formatTime(timeLeft),
                icon: 'time',
                iconColor: timeLow ? colors.mismatch : colors.success,
                valueColor: timeLow ? colors.mismatch : colors.success,
              }
            : { label: 'Time', value: formatTime(game.seconds), icon: 'time', iconColor: colors.success },
        ]}
        />
      </View>

      {/* The board is centred in whatever height is left above the hill scene. */}
      <PlayArea>
        {(boardMaxHeight) => (
          <GameBoard
            cards={game.cards}
            columns={stage.columns}
            isBoardLocked={game.isBoardLocked}
            onSelectCard={game.selectCard}
            renderFront={renderFront}
            backImage={CARD_BACKS[stage.region.id]}
            maxHeight={boardMaxHeight}
          />
        )}
      </PlayArea>

      <SceneFooter>
        {game.status === 'peeking' ? (
          <>
            <Ionicons name="eye" size={18} color={colors.accent} />
            <Text
              style={[styles.infoText, { color: colors.textPrimary, fontSize: fitFontSize(PEEK_HINT, HINT_FONT_SIZE, hintTextWidth) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {PEEK_HINT}
            </Text>
          </>
        ) : game.lastMatched ? (
          <>
            <FlagImage code={game.lastMatched} maxWidth={36} maxHeight={24} />
            <Text
              style={[
                styles.infoText,
                {
                  color: colors.textPrimary,
                  fontSize: fitFontSize(`You found ${getCountry(game.lastMatched).name}!`, HINT_FONT_SIZE, foundTextWidth),
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              You found {getCountry(game.lastMatched).name}!
            </Text>
          </>
        ) : (
          <>
            <Ionicons name="bulb-outline" size={18} color={colors.accent} />
            <Text
              style={[styles.infoText, { color: colors.textSecondary, fontSize: fitFontSize(START_HINT, HINT_FONT_SIZE, hintTextWidth) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {START_HINT}
            </Text>
          </>
        )}
      </SceneFooter>

      <Modal visible={result !== null || failed} animationType="fade" transparent onRequestClose={leaveToMap}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.resultCard,
              { backgroundColor: colors.card, borderColor: colors.border, ...getShadow('s3', colorScheme, colors) },
            ]}
          >
            <ScrollView contentContainerStyle={styles.resultContent} showsVerticalScrollIndicator={false}>
              {result ? (
                <>
                  <Image source={TRIP_MASCOTS.jump} style={styles.resultMascot} resizeMode="contain" />
                  <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
                    {stage.isFinale ? `${stage.region.name} complete!` : 'Stage cleared!'}
                  </Text>
                  <Stars count={result.stars} size={56} popIn />
                  <Text style={[styles.resultStats, { color: colors.textSecondary }]}>
                    {game.moves} turns · {formatTime(game.seconds)}
                  </Text>
                  {result.firstClear && (
                    <View style={[styles.stampBanner, { backgroundColor: colors.successSoft }]}>
                      <Ionicons name="ribbon" size={16} color={colors.success} />
                      <Text style={[styles.stampText, { color: colors.textPrimary }]}>
                        New passport stamp: {stage.featured.name}
                      </Text>
                    </View>
                  )}
                  <FactCard country={stage.featured} />
                  {nextStage && (
                    <AppButton
                      label="Next stage"
                      icon="arrow-forward"
                      onPress={() => showInterstitialThen(() => navigation.replace('Stage', { stageNumber: nextStage.number }))}
                      variant="primary"
                    />
                  )}
                  <View style={styles.resultRow}>
                    <AppButton label="Map" icon="map-outline" onPress={leaveToMap} variant="secondary" style={styles.half} />
                    <AppButton label="Again" icon="refresh" onPress={() => showInterstitialThen(handleRestart)} variant="secondary" style={styles.half} />
                  </View>
                </>
              ) : (
                <>
                  <Image source={TRIP_MASCOTS.think} style={styles.resultMascot} resizeMode="contain" />
                  <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
                    {game.status === 'timeUp' ? 'Time is up!' : 'No turns left!'}
                  </Text>
                  <Text style={[styles.resultStats, { color: colors.textSecondary }]}>
                    You found {game.matchedPairs} of {game.totalPairs} pairs. Have another go!
                  </Text>
                  <AppButton label="Try again" icon="refresh" onPress={() => showInterstitialThen(handleRestart)} variant="primary" />
                  <AppButton label="Back to the map" icon="map-outline" onPress={leaveToMap} variant="secondary" />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => {
        playSound('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    alignItems: 'center',
  },
  stageTitle: {
    fontSize: typography.heading.fontSize,
    fontFamily: typography.heading.fontFamily,
  },
  stageRegion: {
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  // A white plate behind the icon: the eye icon is cream and needs a light, plain backing.
  ruleIconPlate: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleIcon: {
    width: 40,
    height: 40,
  },
  ruleText: {
    flex: 1,
  },
  ruleTitle: {
    fontSize: 14,
    fontFamily: typography.heading.fontFamily,
  },
  ruleBody: {
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    lineHeight: typography.caption.lineHeight,
  },
  flagCard: {
    width: '100%',
    alignItems: 'center',
    gap: 3,
  },
  flagCardName: {
    fontFamily: typography.heading.fontFamily,
    textAlign: 'center',
    paddingHorizontal: 3,
  },
  nameCardText: {
    fontFamily: typography.heading.fontFamily,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  infoText: {
    flexShrink: 1,
    fontSize: HINT_FONT_SIZE,
    fontFamily: typography.heading.fontFamily,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  resultCard: {
    width: '100%',
    maxHeight: '100%',
    borderRadius: radii.xl,
    borderWidth: 1,
  },
  resultContent: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  resultMascot: {
    alignSelf: 'center',
    width: 110,
    height: 110,
  },
  resultTitle: {
    fontSize: typography.title.fontSize,
    fontFamily: typography.title.fontFamily,
    lineHeight: typography.title.lineHeight,
    textAlign: 'center',
  },
  resultStats: {
    fontSize: 14,
    fontFamily: typography.body.fontFamily,
    lineHeight: 20,
    textAlign: 'center',
  },
  stampBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radii.round,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  stampText: {
    flexShrink: 1,
    fontSize: 14,
    fontFamily: typography.heading.fontFamily,
  },
  resultRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
});
