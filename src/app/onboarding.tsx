import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MoodCheck, MoodKey } from '@/components/MoodCheck';
import { SwipeTimePicker } from '@/components/SwipeTimePicker';
import { useMorphTransition } from '@/hooks/useMorphTransition';
import { formatTime } from '@/lib/date';
import { armTodaysReminders, requestNotificationPermission } from '@/lib/notifications';
import { markLaunchRitualPlayed } from '@/lib/session';
import { updateSettings } from '@/lib/storage';
import { radius, spacing, useTheme } from '@/theme';

type Step = 0 | 1 | 2 | 3;

const ITEM_COUNT = 5;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function NextLink({ title, onPress }: { title: string; onPress: () => void }) {
  const { colors, typography } = useTheme();
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      hitSlop={12}
      style={styles.nextLink}
    >
      <Text style={[typography.headline, { color: colors.accent, marginRight: 4 }]}>{title}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.accent} />
    </Pressable>
  );
}

export default function Onboarding() {
  const { colors, typography, scheme } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [mood, setMood] = useState<MoodKey | null>(null);
  const [time, setTime] = useState(() => {
    const d = new Date();
    d.setHours(21, 0, 0, 0);
    return d;
  });
  const [saving, setSaving] = useState(false);
  const [showMood, setShowMood] = useState(false);

  const { morph, run, stageStyle } = useMorphTransition();

  const titleAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;
  const hintAnim = useRef(new Animated.Value(0)).current;
  // The quote gets its own plain cross-fade, independent of the
  // collapse/expand "morph" used everywhere else.
  const quoteFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    titleAnim.setValue(0);
    Animated.spring(titleAnim, { toValue: 1, useNativeDriver: true, friction: 7, tension: 50 }).start(() => {
      // "Thnx" just sits there, frozen, until the person taps it.
      setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(hintAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
            Animated.timing(hintAnim, { toValue: 0.3, duration: 900, useNativeDriver: true }),
          ])
        ).start();
      }, 700);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function revealMood() {
    if (showMood) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    LayoutAnimation.configureNext(
      LayoutAnimation.create(500, LayoutAnimation.Types.easeInEaseOut, LayoutAnimation.Properties.opacity)
    );
    setShowMood(true);
    contentAnim.setValue(0);
    Animated.timing(contentAnim, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  function advance(next: Step) {
    run(() => setStep(next));
  }

  function goToQuote() {
    // No collapse/scale/blur here — the swap is instant, and the quote fades
    // in exactly like it fades out, so entrance and exit mirror each other.
    setStep(3);
    quoteFade.setValue(0);
    Animated.timing(quoteFade, {
      toValue: 1,
      duration: 900,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }

  function selectMood(key: MoodKey) {
    setMood(key);
    setTimeout(() => advance(1), key === 'low' ? 1100 : 450);
  }

  async function finish() {
    setSaving(true);
    const hour = time.getHours();
    const minute = time.getMinutes();
    await updateSettings({ onboarded: true, itemCount: ITEM_COUNT, reminderHour: hour, reminderMinute: minute });
    const granted = await requestNotificationPermission();
    if (granted) {
      await armTodaysReminders(hour, minute, false);
    }
    // The opening ritual (Thnx + quote) just played as part of onboarding —
    // skip it on this first landing on the home screen.
    markLaunchRitualPlayed();
    router.replace('/');
  }

  function finishWithTransition() {
    if (saving) return;
    setSaving(true);
    // Plain, slow fade to black (well, to nothing) — matches how the quote appeared.
    Animated.timing(quoteFade, {
      toValue: 0,
      duration: 900,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => finish());
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.content, stageStyle]}>
        {step === 0 && (
          <Pressable style={styles.centeredGroup} onPress={revealMood} disabled={showMood}>
            <Animated.View
              style={{
                alignItems: 'center',
                opacity: titleAnim,
                marginVertical: 60,
                transform: [{ scale: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }],
              }}
            >
              <Text style={[styles.wordmark, { color: colors.textPrimary }]}>Thnx</Text>
            </Animated.View>

            {!showMood && (
              <Animated.Text
                style={[typography.footnote, { color: colors.textTertiary, opacity: hintAnim }]}
              >
                Tap to continue
              </Animated.Text>
            )}

            {showMood && (
              <Animated.View
                style={{
                  opacity: contentAnim,
                  transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
                  marginTop: spacing.xxxl,
                  width: '100%',
                }}
              >
                <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
                  HOW ARE YOU FEELING OVERALL?
                </Text>
                <MoodCheck value={mood} onChange={selectMood} />

                {mood === 'low' && (
                  <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: spacing.sm }]}>
                    Okay. Take it one small step at a time — you can always pick up the pace later.
                  </Text>
                )}
              </Animated.View>
            )}
          </Pressable>
        )}

        {step === 1 && (
          <View style={styles.splitPage}>
            <View style={styles.splitTop}>
              <Text style={[typography.title1, { color: colors.textPrimary, textAlign: 'center' }]}>
                What time should we remind you?
              </Text>
              <SwipeTimePicker value={time} onChange={setTime} />
            </View>
            <View style={styles.splitBottom}>
              <NextLink title="Next" onPress={() => advance(2)} />
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.splitPage}>
            <View style={styles.splitTop}>
              <View style={[styles.bell, { backgroundColor: colors.accentSoft }]}>
                <Ionicons name="notifications" size={34} color={colors.accent} />
              </View>
              <Text
                style={[typography.title1, { color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xl }]}
              >
                All set
              </Text>
              <Text
                style={[
                  typography.body,
                  { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
                ]}
              >
                Every day at{' '}
                <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                  {formatTime(time.getHours(), time.getMinutes())}
                </Text>{' '}
                we'll remind you to write down {ITEM_COUNT} things you're grateful for.
              </Text>
            </View>
            <View style={styles.splitBottom}>
              <NextLink title="Continue" onPress={goToQuote} />
            </View>
          </View>
        )}

        {step === 3 && (
          <Animated.View style={[styles.quotePage, { opacity: quoteFade }]}>
            <Pressable style={styles.quotePressable} onPress={finishWithTransition}>
              <View style={styles.quoteCenter}>
                <MaterialCommunityIcons
                  name="star-four-points"
                  size={34}
                  color="#FFFFFF"
                  style={styles.sparkle}
                />
                <Text style={[styles.quoteText, { color: colors.textPrimary, marginTop: spacing.lg }]}>
                  Even your lows carry a hidden high.
                </Text>
                <Text style={[styles.quoteSub, { color: colors.textSecondary }]}>
                  You just have to learn where to look.
                </Text>
              </View>
            </Pressable>
          </Animated.View>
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

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.xxxl },
  centeredGroup: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  wordmark: {
    fontSize: 128,
    fontWeight: '800',
    letterSpacing: -2,
    transform: [{ scaleY: 2.15 }],
  },
  splitPage: { flex: 1 },
  splitTop: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  splitBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 56,
    alignItems: 'center',
  },
  nextLink: { flexDirection: 'row', alignItems: 'center' },
  quotePage: {
    flex: 1,
  },
  quotePressable: {
    flex: 1,
    alignItems: 'center',
  },
  quoteCenter: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: 140,
  },
  sparkle: {
    transform: [{ translateY: -6 }, { scaleY: 1.2 }],
  },
  quoteText: {
    fontSize: 44,
    fontWeight: '700',
    lineHeight: 52,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  quoteSub: {
    fontSize: 19,
    lineHeight: 26,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  bell: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
