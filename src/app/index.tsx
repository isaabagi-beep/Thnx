import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { GratitudeField } from '@/components/GratitudeField';
import { ProgressHeatmap } from '@/components/ProgressHeatmap';
import { QuoteScreen } from '@/components/QuoteScreen';
import { ThnxSplash } from '@/components/ThnxSplash';
import { useMorphTransition } from '@/hooks/useMorphTransition';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { dateKey } from '@/lib/date';
import { armTodaysReminders, cancelTodaysReminders } from '@/lib/notifications';
import { hasPlayedLaunchRitual, markLaunchRitualPlayed } from '@/lib/session';
import { AppSettings, getEntry, getFilledDates, getSettings, getStreak, saveEntry, updateSettings } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

type ScreenView = 'entry' | 'complete';
type LaunchStage = 'splash' | 'quote' | 'app';

export default function Home() {
  const { colors, scheme } = useTheme();
  const router = useRouter();
  const [launchStage, setLaunchStage] = useState<LaunchStage>(() => (hasPlayedLaunchRitual() ? 'app' : 'splash'));
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [items, setItems] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [filledDates, setFilledDates] = useState<Set<string>>(new Set());
  const [view, setView] = useState<ScreenView>('entry');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebratedRef = useRef(false);
  const today = dateKey();

  const { morph, run, stageStyle } = useMorphTransition();

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        const s = await getSettings();
        if (!s.onboarded) {
          router.replace('/onboarding');
          return;
        }
        const entry = await getEntry(today);
        const streakCount = await getStreak();
        const dates = await getFilledDates();
        if (cancelled) return;
        const complete = Boolean(entry && entry.items.length >= s.itemCount);
        setSettings(s);
        setItems(entry?.items.length ? pad(entry.items, s.itemCount) : Array(s.itemCount).fill(''));
        setStreak(streakCount);
        setFilledDates(dates);
        celebratedRef.current = complete;
        setView(complete ? 'complete' : 'entry');
        setReady(true);

        // Re-arm today's reminder nudges once per day, the first time the
        // app is opened that day (there's no server to do this for us).
        if (s.lastReminderArmDate !== today) {
          await armTodaysReminders(s.reminderHour, s.reminderMinute, complete);
          await updateSettings({ lastReminderArmDate: today });
        }
      })();
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  function pad(arr: string[], len: number): string[] {
    const copy = [...arr];
    while (copy.length < len) copy.push('');
    return copy.slice(0, len);
  }

  function onChangeItem(index: number, text: string) {
    const next = [...items];
    next[index] = text;
    setItems(next);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await saveEntry(today, next);
      const s = await getStreak();
      setStreak(s);
      if (next.every((v) => v.trim().length > 0)) {
        setFilledDates((prev) => new Set(prev).add(today));
      }
    }, 500);
  }

  const { recordingIndex, toggleRecording, voiceInputAvailable } = useVoiceInput(onChangeItem);
  const graduated = streak >= 7;
  const allFilled = items.length > 0 && items.every((v) => v.trim().length > 0);

  function markDone() {
    if (!celebratedRef.current) {
      celebratedRef.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      cancelTodaysReminders();
    }
    run(() => setView('complete'));
  }

  function editAgain() {
    run(() => setView('entry'));
  }

  if (launchStage === 'splash') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ThnxSplash onContinue={() => setLaunchStage('quote')} />
      </SafeAreaView>
    );
  }

  if (launchStage === 'quote') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <QuoteScreen
          onDismiss={() => {
            markLaunchRitualPlayed();
            setLaunchStage('app');
          }}
        />
      </SafeAreaView>
    );
  }

  if (!ready || !settings) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.headerIcons}>
        <Pressable onPress={() => router.push('/history')} style={styles.iconButton} hitSlop={8}>
          <Ionicons name="time-outline" size={22} color={colors.textSecondary} />
        </Pressable>
        <Pressable onPress={() => router.push('/settings')} style={styles.iconButton} hitSlop={8}>
          <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
        </Pressable>
      </View>

      <Animated.View style={[{ flex: 1 }, stageStyle]}>
        {view === 'entry' ? (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {items.map((value, index) => (
                <GratitudeField
                  key={index}
                  index={index}
                  value={value}
                  onChangeText={(t) => onChangeItem(index, t)}
                  isRecording={recordingIndex === index}
                  recordDisabled={recordingIndex !== null && recordingIndex !== index}
                  onToggleRecord={() => toggleRecording(index)}
                  voiceInputAvailable={voiceInputAvailable}
                  minimal={graduated}
                />
              ))}
            </ScrollView>
          </KeyboardAvoidingView>
        ) : (
          <View style={styles.completeWrap}>
            <ProgressHeatmap filledDates={filledDates} todayCompleted={view === 'complete'} streak={streak} large />
            <Pressable onPress={editAgain} hitSlop={8} style={{ marginTop: spacing.xxl }}>
              <Text style={[{ color: colors.textTertiary }]}>Edit today's entries</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: morph }]}>
        <BlurView tint={scheme === 'dark' ? 'dark' : 'light'} intensity={60} style={StyleSheet.absoluteFill} />
      </Animated.View>

      {view === 'entry' && allFilled && (
        <View style={styles.footer}>
          <Button title="Done" variant="success" onPress={markDone} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerIcons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  iconButton: { padding: 4 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  completeWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: 120,
  },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
});
