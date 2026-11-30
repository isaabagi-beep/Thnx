import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HintButton } from '@/components/HintButton';
import { ProgressHeatmap } from '@/components/ProgressHeatmap';
import { QuoteScreen } from '@/components/QuoteScreen';
import { ThnxSplash } from '@/components/ThnxSplash';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { useContinuousRecording } from '@/hooks/useContinuousRecording';
import { useMorphTransition } from '@/hooks/useMorphTransition';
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
  const [streak, setStreak] = useState(0);
  const [filledDates, setFilledDates] = useState<Set<string>>(new Set());
  const [view, setView] = useState<ScreenView>('entry');
  const celebratedRef = useRef(false);
  const today = dateKey();

  const { morph, run, stageStyle } = useMorphTransition();
  const { isRecording, readyToStop, liveText, start, stop, voiceAvailable } = useContinuousRecording();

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
        const complete = Boolean(entry);
        setSettings(s);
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

  const graduated = streak >= 7;

  async function finishRecording() {
    // The circle is only tappable here once 30s have elapsed, so there's
    // nothing further to validate — just record that today happened.
    const { seconds } = stop();
    await saveEntry(today, seconds);
    const streakCount = await getStreak();
    setStreak(streakCount);
    setFilledDates((prev) => new Set(prev).add(today));
    if (!celebratedRef.current) {
      celebratedRef.current = true;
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
          <View style={styles.entryWrap}>
            {!voiceAvailable && (
              <Text
                style={[
                  { color: colors.textTertiary, textAlign: 'center', paddingHorizontal: spacing.xl, marginBottom: spacing.xl },
                ]}
              >
                Preview only — speech isn't transcribed here, the full build is needed for that.
              </Text>
            )}
            <VoiceRecorder
              isRecording={isRecording}
              readyToStop={readyToStop}
              liveText={liveText}
              onStart={start}
              onStop={finishRecording}
            />
            {!graduated && (
              <View style={{ marginTop: spacing.xxxl }}>
                <HintButton />
              </View>
            )}
          </View>
        ) : (
          <View style={styles.completeWrap}>
            <ProgressHeatmap filledDates={filledDates} todayCompleted={view === 'complete'} streak={streak} large />
            <Pressable onPress={editAgain} hitSlop={8} style={{ marginTop: spacing.xxl }}>
              <Text style={[{ color: colors.textTertiary }]}>Record again</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: morph }]}>
        <BlurView tint={scheme === 'dark' ? 'dark' : 'light'} intensity={60} style={StyleSheet.absoluteFill} />
      </Animated.View>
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
  entryWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  completeWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: 120,
  },
});
