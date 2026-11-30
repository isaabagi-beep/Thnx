import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { randomPrompt } from '@/lib/prompts';
import { radius, spacing, useTheme } from '@/theme';

export function HintButton() {
  const { colors, typography } = useTheme();
  const [prompt, setPrompt] = useState<string | null>(null);

  function showHint() {
    Haptics.selectionAsync();
    setPrompt((current) => randomPrompt(current ?? undefined));
  }

  return (
    <Pressable onPress={showHint} style={styles.wrap} hitSlop={10}>
      <Text style={[typography.footnote, { color: colors.accent, fontWeight: '600' }]}>
        {prompt ? 'Try another hint' : 'Need a hint?'}
      </Text>
      {prompt && (
        <Text
          style={[
            typography.subhead,
            { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm, maxWidth: 280 },
          ]}
        >
          {prompt}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.lg },
});
