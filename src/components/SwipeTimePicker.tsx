import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import { formatTime } from '@/lib/date';
import { spacing, useTheme } from '@/theme';

const STEP_MINUTES = 5;
const PX_PER_STEP = 18;

export function SwipeTimePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const { colors, typography } = useTheme();
  const valueRef = useRef(value);
  const gestureStartValue = useRef(value);
  const lastStep = useRef(0);
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: (_, gestureState) => Math.abs(gestureState.dy) > 2,
      onPanResponderGrant: () => {
        gestureStartValue.current = valueRef.current;
        lastStep.current = 0;
      },
      onPanResponderMove: (_, gestureState) => {
        const steps = Math.round(-gestureState.dy / PX_PER_STEP);
        if (steps === lastStep.current) return;
        lastStep.current = steps;
        Haptics.selectionAsync();
        const next = new Date(gestureStartValue.current);
        next.setMinutes(next.getMinutes() + steps * STEP_MINUTES);
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.06, duration: 60, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();
        onChange(next);
      },
    })
  ).current;

  return (
    <View style={styles.wrapper} {...panResponder.panHandlers}>
      <Animated.Text
        style={[styles.time, { color: colors.textPrimary, transform: [{ scale: pulse }] }]}
      >
        {formatTime(value.getHours(), value.getMinutes())}
      </Animated.Text>
      <Text style={[typography.footnote, { color: colors.textTertiary, marginTop: spacing.lg }]}>
        Swipe up or down to adjust
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  time: {
    fontSize: 92,
    fontWeight: '700',
    letterSpacing: -1.5,
  },
});
