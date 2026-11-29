import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, useTheme } from '@/theme';

export type MoodKey = 'low' | 'mixed' | 'good' | 'great';

export const MOOD_OPTIONS: { key: MoodKey; emoji: string; label: string; recommended: 1 | 3 | 5 }[] = [
  { key: 'low', emoji: '😔', label: 'Тяжело', recommended: 1 },
  { key: 'mixed', emoji: '😐', label: 'По-разному', recommended: 3 },
  { key: 'good', emoji: '🙂', label: 'В целом хорошо', recommended: 3 },
  { key: 'great', emoji: '😄', label: 'Прекрасно', recommended: 5 },
];

export function MoodCheck({ value, onChange }: { value: MoodKey | null; onChange: (m: MoodKey) => void }) {
  const { colors, typography } = useTheme();
  return (
    <View>
      {MOOD_OPTIONS.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(opt.key);
            }}
            style={[
              styles.row,
              {
                backgroundColor: active ? colors.accentSoft : colors.surface,
                borderColor: active ? colors.accent : colors.separator,
              },
            ]}
          >
            <Text style={styles.emoji}>{opt.emoji}</Text>
            <Text style={[typography.headline, { color: colors.textPrimary }]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  emoji: { fontSize: 22, marginRight: spacing.md },
});
