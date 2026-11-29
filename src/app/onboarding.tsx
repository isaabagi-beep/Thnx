import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { SegmentedControl } from '@/components/SegmentedControl';
import { formatTime } from '@/lib/date';
import { requestNotificationPermission, scheduleDailyReminder } from '@/lib/notifications';
import { updateSettings } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

export default function Onboarding() {
  const { colors, typography } = useTheme();
  const router = useRouter();
  const [count, setCount] = useState<3 | 5>(3);
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(21, 0, 0, 0);
    return d;
  });
  const [saving, setSaving] = useState(false);

  async function finish() {
    setSaving(true);
    const hour = time.getHours();
    const minute = time.getMinutes();
    await updateSettings({ onboarded: true, itemCount: count, reminderHour: hour, reminderMinute: minute });
    const granted = await requestNotificationPermission();
    if (granted) {
      await scheduleDailyReminder(hour, minute);
    }
    router.replace('/');
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>Благодарность{'\n'}каждый вечер</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>
          Каждый день в выбранное время мы напомним тебе записать несколько вещей, за которые ты благодарен. Это
          помогает замечать хорошее.
        </Text>

        <View style={{ marginTop: spacing.xxxl }}>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
            СКОЛЬКО ПУНКТОВ В ДЕНЬ
          </Text>
          <SegmentedControl
            options={[
              { label: '3 пункта', value: 3 },
              { label: '5 пунктов', value: 5 },
            ]}
            value={count}
            onChange={setCount}
          />
        </View>

        <View style={{ marginTop: spacing.xxl }}>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
            ВРЕМЯ НАПОМИНАНИЯ
          </Text>
          <View style={[styles.timeRow, { backgroundColor: colors.surface }]}>
            <Text style={[typography.title2, { color: colors.textPrimary }]}>{formatTime(time.getHours(), time.getMinutes())}</Text>
            <DateTimePicker
              value={time}
              mode="time"
              display={Platform.OS === 'ios' ? 'compact' : 'default'}
              onChange={(_, selected) => selected && setTime(selected)}
            />
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button title="Начать" onPress={finish} disabled={saving} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xxl },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
