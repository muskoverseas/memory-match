import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '../components/AppButton';
import { FactCard } from '../components/FactCard';
import { FlagImage } from '../components/FlagImage';
import { COUNTRIES, Country, REGIONS } from '../game/countries';
import { TOTAL_STAGES } from '../game/stages';
import { useTripProgress } from '../hooks/useTripProgress';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { getShadow } from '../theme/shadows';
import { spacing } from '../theme/spacing';
import { REGION_BADGES, STAMP_SHAPES, TRIP_MASCOTS } from '../theme/tripAssets';
import { typography } from '../theme/typography';
import { RootStackScreenProps } from '../types/navigation';
import { fitFontSize } from '../utils/fitFontSize';

// Passport pages are drawn as cream paper in both themes, like a real booklet.
const PAPER = '#FFF8E7';
const PAPER_LINE = '#EADFC4';
const INK = '#1C1026';
const INK_SOFT = '#6B7280';

const STAMPS_PER_ROW = 4;
const STAMP_NAME_SIZE = 11;

export function PassportScreen({ navigation }: RootStackScreenProps<'Passport'>) {
  const { colors, colorScheme } = useTheme();
  const { name, hasStamp, totalStars } = useTripProgress();
  const [opened, setOpened] = useState<Country | null>(null);

  const stampCount = COUNTRIES.filter((country) => hasStamp(country.code)).length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Passport</Text>
        <View style={styles.iconButtonSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.owner, { backgroundColor: colors.accentSoft }]}>
          <Image source={TRIP_MASCOTS.passport} style={styles.ownerMascot} resizeMode="contain" />
          <View style={styles.ownerText}>
            <Pressable
              onPress={() => navigation.navigate('Welcome', { editing: true })}
              accessibilityRole="button"
              accessibilityLabel={`Name: ${name || 'Explorer'}. Tap to change.`}
              style={styles.ownerNameRow}
            >
              <Text style={[styles.ownerName, { color: colors.textPrimary }]} numberOfLines={1}>
                {name || 'Explorer'}
              </Text>
              <Ionicons name="pencil" size={16} color={colors.accent} />
            </Pressable>
            <Text style={[styles.ownerStat, { color: colors.textSecondary }]}>
              {stampCount} of {COUNTRIES.length} stamps
            </Text>
            <Text style={[styles.ownerStat, { color: colors.textSecondary }]}>
              {totalStars} of {TOTAL_STAGES * 3} stars
            </Text>
          </View>
        </View>

        {REGIONS.map((region) => {
          const collected = region.countries.filter((country) => hasStamp(country.code)).length;
          const complete = collected === region.countries.length;
          return (
            <View key={region.id} style={[styles.page, getShadow('s1', colorScheme, colors)]}>
              <View style={styles.pageHeader}>
                <Image
                  source={REGION_BADGES[region.id]}
                  style={[styles.badge, !complete && styles.badgeLocked]}
                  resizeMode="contain"
                  accessibilityLabel={complete ? `${region.name} badge earned` : `${region.name} badge not earned yet`}
                />
                <View style={styles.pageHeaderText}>
                  <Text style={styles.pageTitle}>{region.name}</Text>
                  <Text style={styles.pageCount}>
                    {collected} of {region.countries.length} stamps
                  </Text>
                </View>
              </View>

              <View style={styles.stampGrid}>
                {region.countries.map((country, index) => (
                  <Stamp
                    key={country.code}
                    country={country}
                    shapeIndex={index}
                    collected={hasStamp(country.code)}
                    onPress={() => setOpened(country)}
                  />
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={opened !== null} animationType="fade" transparent onRequestClose={() => setOpened(null)}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.factModal,
              { backgroundColor: colors.card, borderColor: colors.border, ...getShadow('s3', colorScheme, colors) },
            ]}
          >
            {opened && <FactCard country={opened} />}
            <AppButton label="Close" onPress={() => setOpened(null)} variant="primary" />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Stamp({
  country,
  shapeIndex,
  collected,
  onPress,
}: {
  country: Country;
  shapeIndex: number;
  collected: boolean;
  onPress: () => void;
}) {
  const shape = STAMP_SHAPES[shapeIndex % STAMP_SHAPES.length];
  const { width } = useWindowDimensions();
  // A stamp is a quarter of the page, which is the screen less the screen's and the page's own padding.
  const nameWidth = (width - 2 * (spacing.lg + spacing.md)) / STAMPS_PER_ROW - 6;
  const label = collected ? country.cardName ?? country.name : '???';

  return (
    <Pressable
      onPress={onPress}
      disabled={!collected}
      accessibilityRole="button"
      accessibilityLabel={collected ? `${country.name} stamp. Tap for a fun fact.` : 'Stamp not collected yet'}
      style={({ pressed }) => [styles.stamp, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.stampArt}>
        <Image source={shape} style={[styles.stampShape, !collected && styles.stampShapeEmpty]} resizeMode="contain" />
        {collected ? (
          <FlagImage code={country.code} maxWidth={30} maxHeight={20} />
        ) : (
          <Text style={styles.stampQuestion}>?</Text>
        )}
      </View>
      <Text
        style={[
          styles.stampName,
          { fontSize: fitFontSize(label, STAMP_NAME_SIZE, nameWidth, 7) },
          !collected && styles.stampNameEmpty,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: typography.heading.fontSize,
    fontFamily: typography.heading.fontFamily,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonSpacer: {
    width: 40,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  owner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  ownerMascot: {
    width: 96,
    height: 96,
  },
  ownerText: {
    flex: 1,
    gap: 2,
  },
  ownerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  ownerName: {
    flexShrink: 1,
    fontSize: typography.title.fontSize,
    fontFamily: typography.title.fontFamily,
    lineHeight: typography.title.lineHeight,
  },
  ownerStat: {
    fontSize: 14,
    fontFamily: typography.body.fontFamily,
  },
  page: {
    backgroundColor: PAPER,
    borderWidth: 1,
    borderColor: PAPER_LINE,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    width: 52,
    height: 52,
  },
  badgeLocked: {
    opacity: 0.3,
  },
  pageHeaderText: {
    flex: 1,
  },
  pageTitle: {
    color: INK,
    fontSize: typography.heading.fontSize,
    fontFamily: typography.heading.fontFamily,
  },
  pageCount: {
    color: INK_SOFT,
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
  },
  stampGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stamp: {
    width: `${100 / STAMPS_PER_ROW}%`,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: 2,
  },
  stampArt: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stampShape: {
    position: 'absolute',
    width: 64,
    height: 64,
  },
  stampShapeEmpty: {
    opacity: 0.18,
  },
  stampQuestion: {
    color: '#C9BD9F',
    fontSize: typography.stat.fontSize,
    fontFamily: typography.stat.fontFamily,
  },
  stampName: {
    color: INK,
    fontSize: STAMP_NAME_SIZE,
    fontFamily: typography.heading.fontFamily,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  stampNameEmpty: {
    color: '#C9BD9F',
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  factModal: {
    width: '100%',
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
