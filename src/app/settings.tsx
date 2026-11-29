import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedControl } from '@/components/SegmentedControl';
import { formatTime } from '@/lib/date';
import { armTodaysReminders, requestNotificationPermission } from '@/lib/notifications';
import { AppSettings, getSettings, isTodayComplete, updateSettings } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

export default function Settings() {
  const { colors, typography } = useTheme();
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useFocusEffect(
    useCallback(() => {
      getSettings().then(setSettings);
    }, [])
  );

  async function setCount(itemCount: 1 | 3 | 5) {
    const next = await updateSettings({ itemCount });
    setSettings(next);
  }

  async function setTime(date: Date) {
    const hour = date.getHours();
    const minute = date.getMinutes();
    const next = await updateSettings({ reminderHour: hour, reminderMinute: minute });
    setSettings(next);
    const granted = await requestNotificationPermission();
    if (granted) {
      const doneToday = await isTodayComplete(next.itemCount);
      await armTodaysReminders(hour, minute, doneToday);
    }
  }

  if (!settings) return null;

  const time = new Date();
  time.setHours(settings.reminderHour, settings.reminderMinute, 0, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <ScreenHeader title="Settings" />
      </View>

      <View style={styles.content}>
        <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
          ITEMS PER DAY
        </Text>
        <SegmentedControl
          options={[
            { label: '1', value: 1 },
            { label: '3', value: 3 },
            { label: '5', value: 5 },
          ]}
          value={settings.itemCount}
          onChange={setCount}
        />

        <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: spacing.xxl, marginBottom: spacing.sm }]}>
          REMINDER TIME
        </Text>
        <View style={[styles.timeRow, { backgroundColor: colors.surface }]}>
          <Text style={[typography.title2, { color: colors.textPrimary }]}>
            {formatTime(settings.reminderHour, settings.reminderMinute)}
          </Text>
          <DateTimePicker
            value={time}
            mode="time"
            display={Platform.OS === 'ios' ? 'compact' : 'default'}
            onChange={(_, selected) => selected && setTime(selected)}
          />
        </View>

        <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.lg }]}>
          All entries are stored only on this device.
        </Text>

        {__DEV__ && (
          <Button
            title="Reset onboarding (dev)"
            variant="plain"
            style={{ marginTop: spacing.xxl }}
            onPress={async () => {
              await updateSettings({ onboarded: false });
              router.replace('/onboarding');
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: spacing.xl },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
