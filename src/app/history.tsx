import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { formatDuration, formatHuman, formatTotalDuration } from '@/lib/date';
import { GratitudeEntry, getEntriesSorted, getTotalSecondsSpoken } from '@/lib/storage';
import { spacing, useTheme } from '@/theme';

const SUCCESS_GREEN = '#34C759';

export default function History() {
  const { colors, typography } = useTheme();
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [totalSeconds, setTotalSeconds] = useState(0);

  useFocusEffect(
    useCallback(() => {
      getEntriesSorted().then(setEntries);
      getTotalSecondsSpoken().then(setTotalSeconds);
    }, [])
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <ScreenHeader title="History" />
      </View>
      {entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            No entries yet.{'\n'}Record today's gratitude — it'll show up here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(e) => e.date}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.totalCard}>
              <Text style={[styles.totalNumber, { color: colors.textPrimary }]}>
                {formatTotalDuration(totalSeconds)}
              </Text>
              <Text style={[typography.subhead, { color: colors.textSecondary, marginTop: 4 }]}>
                spent being grateful
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Card style={{ ...styles.row, marginBottom: spacing.md }}>
              <View style={[styles.check, { backgroundColor: colors.accentSoft }]}>
                <Ionicons name="checkmark" size={18} color={SUCCESS_GREEN} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.headline, { color: colors.textPrimary }]}>{formatHuman(item.date)}</Text>
                <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 2 }]}>
                  Spoke for {formatDuration(item.durationSec)}
                </Text>
              </View>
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
  totalCard: { alignItems: 'center', marginBottom: spacing.xxl, paddingVertical: spacing.lg },
  totalNumber: { fontSize: 44, fontWeight: '700', letterSpacing: -1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  check: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
});
