import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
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
import { GratitudeField } from '@/components/GratitudeField';
import { ProgressHeatmap } from '@/components/ProgressHeatmap';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { dateKey } from '@/lib/date';
import { AppSettings, getEntry, getFilledDates, getSettings, getStreak, saveEntry } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

function CompletionReveal({ children }: { children: React.ReactNode }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8, tension: 50 }).start();
  }, [anim]);
  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        marginTop: spacing.xxxl,
      }}
    >
      {children}
    </Animated.View>
  );
}

export default function Home() {
  const { colors } = useTheme();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [items, setItems] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [filledDates, setFilledDates] = useState<Set<string>>(new Set());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebratedRef = useRef(false);
  const today = dateKey();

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
        setSettings(s);
        setItems(entry?.items.length ? pad(entry.items, s.itemCount) : Array(s.itemCount).fill(''));
        setStreak(streakCount);
        setFilledDates(dates);
        celebratedRef.current = Boolean(entry && entry.items.length >= s.itemCount);
        setReady(true);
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
      const nowFilled = next.every((v) => v.trim().length > 0);
      if (nowFilled) {
        setFilledDates((prev) => new Set(prev).add(today));
        if (!celebratedRef.current) {
          celebratedRef.current = true;
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }, 500);
  }

  const { recordingIndex, toggleRecording, voiceInputAvailable } = useVoiceInput(onChangeItem);
  const graduated = streak >= 7;
  const allFilled = items.length > 0 && items.every((v) => v.trim().length > 0);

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

          {allFilled && (
            <CompletionReveal>
              <ProgressHeatmap filledDates={filledDates} streak={streak} />
            </CompletionReveal>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
});
