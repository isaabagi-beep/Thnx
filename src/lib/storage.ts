import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, dateKey } from './date';

export interface GratitudeEntry {
  date: string;
  items: string[];
  updatedAt: number;
}

export interface AppSettings {
  onboarded: boolean;
  reminderHour: number;
  reminderMinute: number;
  itemCount: 1 | 3 | 5;
  lastReminderArmDate: string | null;
}

const KEYS = {
  SETTINGS: '@gratitude/settings',
  ENTRIES: '@gratitude/entries',
};

export const DEFAULT_SETTINGS: AppSettings = {
  onboarded: false,
  reminderHour: 21,
  reminderMinute: 0,
  itemCount: 3,
  lastReminderArmDate: null,
};

export async function getSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
  if (!raw) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(next));
  return next;
}

async function getEntriesMap(): Promise<Record<string, GratitudeEntry>> {
  const raw = await AsyncStorage.getItem(KEYS.ENTRIES);
  return raw ? JSON.parse(raw) : {};
}

export async function getEntry(date: string): Promise<GratitudeEntry | undefined> {
  const map = await getEntriesMap();
  return map[date];
}

export async function saveEntry(date: string, items: string[]): Promise<void> {
  const map = await getEntriesMap();
  const cleaned = items.map((i) => i.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    delete map[date];
  } else {
    map[date] = { date, items: cleaned, updatedAt: Date.now() };
  }
  await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(map));
}

export async function getEntriesSorted(): Promise<GratitudeEntry[]> {
  const map = await getEntriesMap();
  return Object.values(map).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getFilledDates(): Promise<Set<string>> {
  const map = await getEntriesMap();
  return new Set(Object.keys(map));
}

export async function isTodayComplete(itemCount: number): Promise<boolean> {
  const entry = await getEntry(dateKey());
  return Boolean(entry && entry.items.length >= itemCount);
}

export async function getStreak(): Promise<number> {
  const map = await getEntriesMap();
  const today = dateKey();
  let cursor = map[today] ? today : addDays(today, -1);
  if (!map[cursor]) return 0;
  let streak = 0;
  while (map[cursor]) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
