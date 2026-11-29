import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { MOOD_OPTIONS, MoodCheck, MoodKey } from '@/components/MoodCheck';
import { SegmentedControl } from '@/components/SegmentedControl';
import { formatTime } from '@/lib/date';
import { requestNotificationPermission, scheduleDailyReminder } from '@/lib/notifications';
import { updateSettings } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

export default function Onboarding() {
  const { colors, typography } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState<0 | 1>(0);
  const [mood, setMood] = useState<MoodKey | null>(null);
  const [count, setCount] = useState<1 | 3 | 5>(3);
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(21, 0, 0, 0);
    return d;
  });
  const [saving, setSaving] = useState(false);

  function selectMood(key: MoodKey) {
    setMood(key);
    const recommended = MOOD_OPTIONS.find((o) => o.key === key)?.recommended;
    if (recommended) setCount(recommended);
  }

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

  if (step === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.content}>
          <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>Благодарность{'\n'}каждый вечер</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>
            Каждый день в выбранное время мы напомним тебе записать несколько вещей, за которые ты благодарен. Это
            помогает замечать хорошее.
          </Text>

          <Text
            style={[typography.footnote, { color: colors.textSecondary, marginTop: spacing.xxxl, marginBottom: spacing.sm }]}
          >
            КАК ТЫ СЕЙЧАС, В ЦЕЛОМ?
          </Text>
          <MoodCheck value={mood} onChange={selectMood} />

          {mood === 'low' && (
            <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: spacing.sm }]}>
              Окей. Начнём с малого — одного пункта в день. Этого достаточно, а увеличить можно будет в любой момент.
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          <Button title="Далее" onPress={() => setStep(1)} disabled={!mood} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[typography.title1, { color: colors.textPrimary }]}>Настроим под тебя</Text>

        <View style={{ marginTop: spacing.xxl }}>
          <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
            СКОЛЬКО ПУНКТОВ В ДЕНЬ
          </Text>
          <SegmentedControl
            options={[
              { label: '1 пункт', value: 1 },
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
