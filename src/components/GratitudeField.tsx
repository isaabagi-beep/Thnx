import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

export function GratitudeField({
  index,
  value,
  onChangeText,
  onSubmitEditing,
  autoFocus,
  isRecording,
  recordDisabled,
  onToggleRecord,
  voiceInputAvailable,
  minimal,
}: {
  index: number;
  value: string;
  onChangeText: (t: string) => void;
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
  isRecording: boolean;
  recordDisabled?: boolean;
  onToggleRecord: () => void;
  voiceInputAvailable: boolean;
  minimal?: boolean;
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
        Animated.timing(pulse, { toValue: 1.18, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isRecording, pulse]);

  return (
    <View style={styles.row}>
      {!minimal && (
        <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
          <Text style={[typography.footnote, { color: colors.accent, fontWeight: '700' }]}>{index + 1}</Text>
        </View>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        autoFocus={autoFocus}
        placeholder={
          isRecording
            ? 'Listening...'
            : voiceInputAvailable
              ? 'Say it or type it...'
              : minimal
                ? "I'm grateful..."
                : "I'm grateful for..."
        }
        placeholderTextColor={isRecording ? colors.accent : colors.textTertiary}
        multiline
        returnKeyType="next"
        blurOnSubmit={false}
        style={[
          typography.body,
          styles.input,
          { color: colors.textPrimary, borderBottomColor: isRecording ? colors.accent : colors.separator },
        ]}
      />
      {voiceInputAvailable && (
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onToggleRecord();
          }}
          disabled={recordDisabled}
          hitSlop={10}
          style={styles.micButton}
        >
          <Animated.View
            style={[
              styles.micCircle,
              {
                backgroundColor: isRecording ? colors.accent : colors.surface,
                borderColor: colors.separator,
                borderWidth: isRecording ? 0 : 1,
                opacity: recordDisabled ? 0.35 : 1,
                transform: [{ scale: pulse }],
              },
            ]}
          >
            <Ionicons name={isRecording ? 'stop' : 'mic'} size={16} color={isRecording ? '#FFFFFF' : colors.accent} />
          </Animated.View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  input: {
    flex: 1,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  micButton: {
    marginLeft: spacing.sm,
    marginTop: 2,
  },
  micCircle: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
