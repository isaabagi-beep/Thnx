import { StyleSheet, Text, View } from 'react-native';
import { addDays, dateKey } from '@/lib/date';
import { radius, spacing, useTheme } from '@/theme';

const CELL = 13;
const GAP = 4;
const WEEKS = 7;

export function ProgressHeatmap({ filledDates, streak }: { filledDates: Set<string>; streak: number }) {
  const { colors, typography } = useTheme();
  const today = dateKey();
  const days = WEEKS * 7;
  const cells = Array.from({ length: days }, (_, i) => addDays(today, -(days - 1 - i)));

  return (
    <View style={styles.wrapper}>
      <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.md }]}>
        {streak > 0 ? `${streak} day streak` : 'Your streak starts today'}
      </Text>
      <View style={[styles.grid, { width: WEEKS * (CELL + GAP) - GAP }]}>
        {cells.map((d, i) => {
          const isFuture = d > today;
          const filled = filledDates.has(d);
          const lastInRow = i % 7 === 6;
          return (
            <View
              key={d}
              style={[
                styles.cell,
                {
                  marginRight: lastInRow ? 0 : GAP,
                  backgroundColor: isFuture ? 'transparent' : filled ? colors.accent : colors.separator,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radius.sm / 2,
    marginRight: GAP,
    marginBottom: GAP,
  },
});
