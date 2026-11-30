import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'gratitude-reminder';
const NUDGE_INTERVAL_MIN = 15;
const MAX_NUDGES = 6; // covers 1h15m of gentle nudging past the chosen time

const NUDGES = [
  { title: 'What are you grateful for today?', body: 'Take 30 seconds before bed to say it out loud.' },
  { title: 'Still there?', body: "Today's gratitude is waiting for you, whenever you're ready." },
  { title: 'A quick moment of gratitude', body: 'Just say it. What made today good?' },
  { title: 'Before you sleep...', body: "Speak up about what you're grateful for today." },
  { title: 'Gentle reminder', body: "You haven't said today's gratitude out loud yet." },
  { title: 'Last nudge for today', body: "No pressure — just 30 seconds, whenever you're free." },
];

export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Evening reminder',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  await ensureAndroidChannel();
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Arms today's reminder nudges: one at the chosen time, then a few more
 * every 15 minutes if it's still not done. There's no server, so this has
 * to be (re-)armed by the app itself — it's called on app open and
 * whenever the reminder time changes, and cleared the moment "Done" is
 * pressed. Already-passed times for today are skipped.
 */
export async function armTodaysReminders(hour: number, minute: number, alreadyDoneToday: boolean): Promise<void> {
  await ensureAndroidChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (alreadyDoneToday) return;

  const now = Date.now();
  for (let i = 0; i < MAX_NUDGES; i++) {
    const fireAt = new Date();
    fireAt.setHours(hour, minute + i * NUDGE_INTERVAL_MIN, 0, 0);
    if (fireAt.getTime() <= now) continue;

    const { title, body } = NUDGES[i % NUDGES.length];
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireAt,
        channelId: CHANNEL_ID,
      },
    });
  }
}

export async function cancelTodaysReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
