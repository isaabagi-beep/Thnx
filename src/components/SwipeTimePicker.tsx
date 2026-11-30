import { StyleSheet, Text, View } from 'react-native';
import { SpinnableNumber } from './SpinnableNumber';
import { spacing, useTheme } from '@/theme';

export function SwipeTimePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const { colors, typography } = useTheme();

  function setHour(hour: number) {
    const next = new Date(value);
    next.setHours(hour);
    onChange(next);
  }

  function setMinute(minute: number) {
    const next = new Date(value);
    next.setMinutes(minute);
    onChange(next);
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <SpinnableNumber value={value.getHours()} min={0} max={23} onChange={setHour} />
        <Text style={[styles.colon, { color: colors.textPrimary }]}>:</Text>
        <SpinnableNumber value={value.getMinutes()} min={0} max={59} onChange={setMinute} />
      </View>
      <Text style={[typography.footnote, { color: colors.textTertiary, marginTop: spacing.lg }]}>
        Swipe the hour or minute to adjust
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colon: {
    fontSize: 92,
    fontWeight: '700',
    marginHorizontal: 2,
  },
});
