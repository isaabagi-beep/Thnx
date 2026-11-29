import { useRef } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Drives the app's "collapse to a point, then expand from it" transition:
 * current content shrinks to nothing behind a blur veil, then whatever
 * replaces it grows back out. Shared by onboarding's step changes and the
 * home screen's entry/complete switch.
 */
export function useMorphTransition() {
  const morph = useRef(new Animated.Value(0)).current;

  function run(onCollapsed: () => void) {
    Animated.timing(morph, {
      toValue: 1,
      duration: 280,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onCollapsed();
      morph.setValue(1);
      Animated.spring(morph, {
        toValue: 0,
        useNativeDriver: true,
        friction: 9,
        tension: 70,
      }).start();
    });
  }

  const stageStyle = {
    opacity: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [{ scale: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.05] }) }],
  };

  return { morph, run, stageStyle };
}
