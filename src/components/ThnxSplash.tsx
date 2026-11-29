import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export function ThnxSplash({ onContinue }: { onContinue: () => void }) {
  const { colors, typography } = useTheme();
  const titleAnim = useRef(new Animated.Value(0)).current;
  const hintAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(titleAnim, { toValue: 1, useNativeDriver: true, friction: 7, tension: 50 }).start(() => {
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

  return (
    <Pressable style={styles.wrap} onPress={onContinue}>
      <Animated.View
        style={{
          alignItems: 'center',
          opacity: titleAnim,
          transform: [{ scale: titleAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }],
        }}
      >
        <Animated.Text style={[styles.wordmark, { color: colors.textPrimary }]}>Thnx</Animated.Text>
      </Animated.View>
      <Animated.Text style={[typography.footnote, { color: colors.textTertiary, opacity: hintAnim, marginTop: 60 }]}>
        Tap to continue
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wordmark: {
    fontSize: 128,
    fontWeight: '800',
    letterSpacing: -2,
    transform: [{ scaleY: 2.15 }],
  },
});
