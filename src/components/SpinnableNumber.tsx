import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';

const PX_PER_STEP = 20;

export function SpinnableNumber({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  const { colors } = useTheme();
  const pulse = useRef(new Animated.Value(1)).current;
  const valueRef = useRef(value);
  const startValueRef = useRef(value);
  const lastStep = useRef(0);
  const onChangeRef = useRef(onChange);
  valueRef.current = value;
  onChangeRef.current = onChange;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: (_, gestureState) => Math.abs(gestureState.dy) > 2,
      onPanResponderGrant: () => {
        startValueRef.current = valueRef.current;
        lastStep.current = 0;
      },
      onPanResponderMove: (_, gestureState) => {
        const steps = Math.round(-gestureState.dy / PX_PER_STEP);
        if (steps === lastStep.current) return;
        lastStep.current = steps;
        Haptics.selectionAsync();
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 60, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();

        const range = max - min + 1;
        let next = (startValueRef.current - min + steps) % range;
        if (next < 0) next += range;
        onChangeRef.current(min + next);
      },
    })
  ).current;

  return (
    <View {...panResponder.panHandlers}>
      <Animated.Text style={[styles.text, { color: colors.textPrimary, transform: [{ scale: pulse }] }]}>
        {String(value).padStart(2, '0')}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 92,
    fontWeight: '700',
    letterSpacing: -1.5,
  },
});
