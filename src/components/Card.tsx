import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors, scheme } = useTheme();
  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: colors.surface,
          shadowOpacity: scheme === 'dark' ? 0 : 0.06,
          borderWidth: scheme === 'dark' ? 1 : 0,
          borderColor: colors.separator,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 20,
    ...Platform.select({ android: { elevation: 1 } }),
  },
});
