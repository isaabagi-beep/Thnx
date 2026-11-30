import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

const SUCCESS_GREEN = '#34C759';

export function VoiceRecorder({
  isRecording,
  readyToStop,
  liveText,
  onStart,
  onStop,
}: {
  isRecording: boolean;
  readyToStop: boolean;
  liveText: string;
  onStart: () => void;
  onStop: () => void;
}) {
  const { colors, typography } = useTheme();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isRecording) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isRecording, pulse]);

  function handlePress() {
    if (!isRecording) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onStart();
      return;
    }
    if (readyToStop) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onStop();
    }
  }

  const circleColor = isRecording && readyToStop ? SUCCESS_GREEN : colors.accent;
  const disabled = isRecording && !readyToStop;

  return (
    <View style={styles.wrap}>
      <Pressable onPress={handlePress} disabled={disabled} hitSlop={20}>
        <Animated.View style={[styles.circle, { backgroundColor: circleColor, transform: [{ scale: pulse }] }]}>
          <Ionicons name={isRecording ? 'mic' : 'mic-outline'} size={48} color="#FFFFFF" />
        </Animated.View>
      </Pressable>

      <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: spacing.xl, textAlign: 'center' }]}>
        {!isRecording ? 'Tap and speak' : readyToStop ? 'Tap to finish' : 'Keep going...'}
      </Text>

      {!!liveText && (
        <Text
          numberOfLines={4}
          style={[
            typography.footnote,
            { color: colors.textTertiary, marginTop: spacing.lg, textAlign: 'center', paddingHorizontal: spacing.xl },
          ]}
        >
          {liveText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  circle: {
    width: 128,
    height: 128,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
