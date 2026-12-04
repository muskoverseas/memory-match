import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radii } from '../theme/radii';
import { getShadow } from '../theme/shadows';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export interface StatItem {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  /** Overrides the default dark value text color (e.g. a countdown turning coral when low). */
  valueColor?: string;
}

export interface StatsBarProps {
  items: StatItem[];
}

export function StatsBar({ items }: StatsBarProps) {
  const { colors, colorScheme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.border, ...getShadow('s1', colorScheme, colors) },
      ]}
    >
      {items.map((item, index) => (
        <View key={item.label} style={[styles.item, index > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border }]}>
          <View style={styles.labelRow}>
            <Ionicons name={item.icon} size={13} color={item.iconColor} />
            <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.label}
            </Text>
          </View>
          {/* The pill is a light tint of the value's own colour (theme colours are #RRGGBB). */}
          <View style={[styles.pill, { backgroundColor: item.valueColor ? `${item.valueColor}22` : colors.background }]}>
            <Text style={[styles.value, { color: item.valueColor ?? colors.textPrimary }]}>{item.value}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radii.xl,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  pill: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderRadius: radii.round,
    paddingVertical: 2,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  label: {
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: typography.stat.fontSize,
    fontFamily: typography.stat.fontFamily,
    fontVariant: ['tabular-nums'],
  },
});
