import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { radius, useTheme } from '@/theme';

const SUCCESS_GREEN = '#34C759';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'plain' | 'success';
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ title, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  const { colors, typography } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start();

  const backgroundColor =
    variant === 'primary'
      ? colors.accent
      : variant === 'success'
        ? SUCCESS_GREEN
        : variant === 'secondary'
          ? colors.surfaceRaised
          : 'transparent';
  const textColor =
    variant === 'primary' || variant === 'success'
      ? '#FFFFFF'
      : variant === 'secondary'
        ? colors.textPrimary
        : colors.accent;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        disabled={disabled}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={[
          styles.base,
          { backgroundColor, opacity: disabled ? 0.4 : 1 },
          variant === 'plain' && styles.plain,
        ]}
      >
        <Text style={[typography.headline, { color: textColor }]}>{title}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  plain: {
    height: 'auto',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
});
