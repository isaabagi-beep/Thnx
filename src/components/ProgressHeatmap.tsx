import { StyleSheet, Text, View } from 'react-native';
import { addDays, dateKey } from '@/lib/date';
import { spacing, useTheme } from '@/theme';

const WEEKS = 7;

export function ProgressHeatmap({
  filledDates,
  streak,
  large,
}: {
  filledDates: Set<string>;
  streak: number;
  large?: boolean;
}) {
  const { colors, typography } = useTheme();
  const today = dateKey();
  const days = WEEKS * 7;
  const cells = Array.from({ length: days }, (_, i) => addDays(today, -(days - 1 - i)));
  const cellSize = large ? 20 : 13;
  const gap = large ? 7 : 4;

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          large ? typography.headline : typography.footnote,
          { color: colors.textSecondary, marginBottom: large ? spacing.xl : spacing.md },
        ]}
      >
        {streak > 0 ? `${streak} day streak` : 'Your streak starts today'}
      </Text>
      <View style={[styles.grid, { width: WEEKS * (cellSize + gap) - gap }]}>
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
                  width: cellSize,
                  height: cellSize,
                  borderRadius: cellSize / 4,
                  marginRight: lastInRow ? 0 : gap,
                  marginBottom: gap,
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
  cell: {},
});
