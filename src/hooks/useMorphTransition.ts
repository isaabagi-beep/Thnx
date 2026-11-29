import { useRef } from 'react';
import { Animated, Easing } from 'react-native';

export interface MorphOptions {
  collapseMs?: number;
  expandFriction?: number;
  expandTension?: number;
}

/**
 * Drives the app's "collapse to a point, then expand from it" transition:
 * current content shrinks to nothing behind a blur veil, then whatever
 * replaces it grows back out. Shared by onboarding's step changes and the
 * home screen's entry/complete switch. Pass options to slow a specific
 * transition down (e.g. a more lingering reveal/dismissal).
 */
export function useMorphTransition() {
  const morph = useRef(new Animated.Value(0)).current;

  function run(onCollapsed: () => void, opts?: MorphOptions) {
    Animated.timing(morph, {
      toValue: 1,
      duration: opts?.collapseMs ?? 280,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onCollapsed();
      morph.setValue(1);
      Animated.spring(morph, {
        toValue: 0,
        useNativeDriver: true,
        friction: opts?.expandFriction ?? 9,
        tension: opts?.expandTension ?? 70,
      }).start();
    });
  }

  const stageStyle = {
    opacity: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [{ scale: morph.interpolate({ inputRange: [0, 1], outputRange: [1, 0.05] }) }],
  };

  return { morph, run, stageStyle };
}
