import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { MOOD_OPTIONS, MoodCheck, MoodKey } from '@/components/MoodCheck';
import { SegmentedControl } from '@/components/SegmentedControl';
import { formatTime } from '@/lib/date';
import { requestNotificationPermission, scheduleDailyReminder } from '@/lib/notifications';
import { updateSettings } from '@/lib/storage';
import { radius, spacing, useTheme } from '@/theme';

type Step = 0 | 1 | 2;

export default function Onboarding() {
  const { colors, typography, scheme } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [mood, setMood] = useState<MoodKey | null>(null);
  const [count, setCount] = useState<1 | 3 | 5>(3);
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(21, 0, 0, 0);
    return d;
  });
  const [saving, setSaving] = useState(false);

  // Drives the "collapse to a point, then expand from it" transition between steps.
  // 0 = settled/visible, 1 = fully collapsed (content swaps here, behind a blur veil).
  const morph = useRef(new Animated.Value(0)).current;

  const titleAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    titleAnim.setValue(0);
    contentAnim.setValue(0);
    Animated.stagger(180, [
      Animated.spring(titleAnim, { toValue: 1, useNativeDriver: true, friction: 7, tension: 50 }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function advance(next: Step) {
    Animated.timing(morph, {
      toValue: 1,
      duration: 260,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setStep(next);
      morph.setValue(1);
      Animated.spring(morph, {
        toValue: 0,
        useNativeDriver: true,
        friction: 9,
        tension: 70,
      }).start();
    });
  }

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

  const stageStyle = {
    opacity: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [{ scale: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.05] }) }],
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.content, stageStyle]}>
        {step === 0 && (
          <>
            <Animated.View
              style={{
                alignItems: 'center',
                opacity: titleAnim,
                transform: [{ scale: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }],
              }}
            >
              <Text style={[styles.wordmark, { color: colors.textPrimary }]}>Thnx</Text>
              <Text
                style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, textAlign: 'center' }]}
              >
                Благодарность каждый вечер
              </Text>
            </Animated.View>

            <Animated.View
              style={{
                opacity: contentAnim,
                transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
                marginTop: spacing.xxxl,
              }}
            >
              <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
                КАК ТЫ СЕЙЧАС, В ЦЕЛОМ?
              </Text>
              <MoodCheck value={mood} onChange={selectMood} />

              {mood === 'low' && (
                <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: spacing.sm }]}>
                  Окей. Начнём с малого — одного пункта в день. Этого достаточно, а увеличить можно будет в любой
                  момент.
                </Text>
              )}
            </Animated.View>
          </>
        )}

        {step === 1 && (
          <>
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
                <Text style={[typography.title2, { color: colors.textPrimary }]}>
                  {formatTime(time.getHours(), time.getMinutes())}
                </Text>
                <DateTimePicker
                  value={time}
                  mode="time"
                  display={Platform.OS === 'ios' ? 'compact' : 'default'}
                  onChange={(_, selected) => selected && setTime(selected)}
                />
              </View>
            </View>
          </>
        )}

        {step === 2 && (
          <View style={styles.summary}>
            <View style={[styles.bell, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name="notifications" size={34} color={colors.accent} />
            </View>
            <Text style={[typography.title1, { color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xl }]}>
              Готово
            </Text>
            <Text
              style={[
                typography.body,
                { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
              ]}
            >
              Каждый день в{' '}
              <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                {formatTime(time.getHours(), time.getMinutes())}
              </Text>{' '}
              мы напомним записать {count === 1 ? 'одну благодарность' : `${count} благодарности`}.
            </Text>
          </View>
        )}
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { opacity: morph }]}
      >
        <BlurView
          tint={scheme === 'dark' ? 'dark' : 'light'}
          intensity={60}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <View style={styles.footer}>
        {step === 0 && <Button title="Далее" onPress={() => advance(1)} disabled={!mood} />}
        {step === 1 && <Button title="Далее" onPress={() => advance(2)} />}
        {step === 2 && <Button title="Начать" onPress={finish} disabled={saving} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xxxl },
  wordmark: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
  },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  summary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bell: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
