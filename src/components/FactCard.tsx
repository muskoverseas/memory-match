import { Image, StyleSheet, Text, View } from 'react-native';
import { Country } from '../game/countries';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { spacing } from '../theme/spacing';
import { FACT_IMAGES } from '../theme/tripAssets';
import { typography } from '../theme/typography';
import { FlagImage } from './FlagImage';

/**
 * A country's flag, name, fact picture and one-line fun fact. Always drawn on
 * a light panel, in both themes, because several fact pictures are cream or
 * near-black and need a light background to read.
 */
export function FactCard({ country }: { country: Country }) {
  const { colors } = useTheme();
  const picture = FACT_IMAGES[country.code];

  return (
    <View style={[styles.panel, { borderColor: colors.accentYellow }]}>
      {picture && <Image source={picture} style={styles.picture} resizeMode="contain" />}
      <View style={styles.text}>
        <View style={styles.nameRow}>
          <FlagImage code={country.code} maxWidth={34} maxHeight={22} />
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
            {country.name}
          </Text>
        </View>
        <Text style={styles.fact}>{country.fact}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#FFFDF7',
    borderWidth: 2,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  picture: {
    width: 84,
    height: 84,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    color: '#1C1026',
    fontSize: typography.heading.fontSize,
    fontFamily: typography.heading.fontFamily,
  },
  fact: {
    color: '#4B5563',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: typography.body.fontFamily,
  },
});
