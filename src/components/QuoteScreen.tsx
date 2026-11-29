import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing, useTheme } from '@/theme';

export function QuoteScreen({ onDismiss }: { onDismiss: () => void }) {
  const { colors } = useTheme();
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 900,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [fade]);

  function dismiss() {
    Animated.timing(fade, {
      toValue: 0,
      duration: 900,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => onDismiss());
  }

  return (
    <Animated.View style={[styles.page, { opacity: fade }]}>
      <Pressable style={styles.pressable} onPress={dismiss}>
        <View style={styles.center}>
          <MaterialCommunityIcons name="star-four-points" size={34} color="#FFFFFF" style={styles.sparkle} />
          <Text style={[styles.text, { color: colors.textPrimary, marginTop: spacing.lg }]}>
            Even your lows carry a hidden high.
          </Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>You just have to learn where to look.</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  pressable: { flex: 1, alignItems: 'center' },
  center: {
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
  text: {
    fontSize: 44,
    fontWeight: '700',
    lineHeight: 52,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  sub: {
    fontSize: 19,
    lineHeight: 26,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
