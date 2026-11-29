import { StyleSheet, Text, View } from 'react-native';
import { dateKey, daysInMonth, MONTHS_EN } from '@/lib/date';
import { spacing, useTheme } from '@/theme';

const SUCCESS_GREEN = '#34C759';

export function ProgressHeatmap({
  filledDates,
  todayCompleted,
  streak,
  large,
}: {
  filledDates: Set<string>;
  todayCompleted: boolean;
  streak: number;
  large?: boolean;
}) {
  const { colors, typography } = useTheme();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const total = daysInMonth(year, month);
  const today = dateKey();
  const cellSize = large ? 30 : 16;
  const gap = large ? 10 : 5;

  return (
    <View style={styles.wrapper}>
      <Text style={[large ? typography.title2 : typography.headline, { color: colors.textPrimary }]}>
        {MONTHS_EN[month]}
      </Text>
      <Text
        style={[
          large ? typography.headline : typography.footnote,
          { color: colors.textSecondary, marginTop: 2, marginBottom: large ? spacing.xl : spacing.md },
        ]}
      >
        {streak > 0 ? `${streak} day streak` : 'Your streak starts today'}
      </Text>
      <View style={[styles.grid, { width: 7 * (cellSize + gap) - gap }]}>
        {Array.from({ length: total }, (_, i) => i + 1).map((day) => {
          const d = dateKey(new Date(year, month, day));
          const lastInRow = day % 7 === 0;

          let backgroundColor = 'transparent';
          let borderColor = colors.separator;
          if (d === today) {
            backgroundColor = todayCompleted ? SUCCESS_GREEN : colors.accent;
            borderColor = backgroundColor;
          } else if (d < today) {
            backgroundColor = filledDates.has(d) ? SUCCESS_GREEN : colors.danger;
            borderColor = backgroundColor;
          }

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
                  backgroundColor,
                  borderWidth: 1,
                  borderColor,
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
