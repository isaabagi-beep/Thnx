import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { formatHuman } from '@/lib/date';
import { GratitudeEntry, getEntriesSorted } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

export default function History() {
  const { colors, typography } = useTheme();
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      getEntriesSorted().then(setEntries);
    }, [])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <ScreenHeader title="История" />
      </View>
      {entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            Пока нет записей.{'\n'}Заполни сегодняшнюю благодарность — она появится здесь.
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(e) => e.date}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: spacing.md }}>
              <Text style={[typography.headline, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
                {formatHuman(item.date)}
              </Text>
              {item.items.map((text, i) => (
                <Text key={i} style={[typography.body, { color: colors.textSecondary, marginBottom: 4 }]}>
                  •  {text}
                </Text>
              ))}
            </Card>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxxl },
});
