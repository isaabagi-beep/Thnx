import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { dateKey, formatHuman } from '@/lib/date';
import { AppSettings, getEntry, getSettings, getStreak, saveEntry } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

export default function Home() {
  const { colors, typography } = useTheme();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [items, setItems] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [savedPulse, setSavedPulse] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
        if (cancelled) return;
        setSettings(s);
        setItems(entry?.items.length ? pad(entry.items, s.itemCount) : Array(s.itemCount).fill(''));
        setStreak(streakCount);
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
      setSavedPulse(true);
      setTimeout(() => setSavedPulse(false), 1200);
    }, 500);
  }

  const { recordingIndex, toggleRecording, voiceInputAvailable } = useVoiceInput(onChangeItem);
  const graduated = streak >= 7;

  if (!ready || !settings) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={styles.header}>
          <View>
            <Text style={[typography.largeTitle, { color: colors.textPrimary }]}>{formatHuman(today)}</Text>
            {streak > 0 && (
              <View style={styles.streakRow}>
                <Ionicons name="flame" size={16} color={colors.accent} />
                <Text style={[typography.subhead, { color: colors.textSecondary, marginLeft: 4 }]}>
                  {streak} {streak === 1 ? 'день подряд' : 'дней подряд'}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.headerIcons}>
            <Pressable onPress={() => router.push('/history')} style={styles.iconButton} hitSlop={8}>
              <Ionicons name="time-outline" size={24} color={colors.textPrimary} />
            </Pressable>
            <Pressable onPress={() => router.push('/settings')} style={styles.iconButton} hitSlop={8}>
              <Ionicons name="settings-outline" size={24} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[typography.headline, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
            {graduated ? 'Благодарность' : 'За что ты сегодня благодарен?'}
          </Text>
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
          <Text style={[typography.footnote, { color: savedPulse ? colors.accent : 'transparent' }]}>
            Сохранено
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  headerIcons: { flexDirection: 'row', gap: spacing.md },
  iconButton: { padding: 4 },
  streakRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  scrollContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
});
