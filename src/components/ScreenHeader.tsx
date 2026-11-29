import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing, useTheme } from '@/theme';

export function ScreenHeader({ title }: { title: string }) {
  const { colors, typography } = useTheme();
  const router = useRouter();
  return (
    <View style={styles.row}>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={8}>
        <Ionicons name="chevron-back" size={28} color={colors.accent} />
      </Pressable>
      <Text style={[typography.headline, { color: colors.textPrimary }]}>{title}</Text>
      <View style={styles.back} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  back: { width: 40, alignItems: 'flex-start', justifyContent: 'center' },
});
