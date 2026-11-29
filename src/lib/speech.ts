import Constants, { ExecutionEnvironment } from 'expo-constants';

// expo-speech-recognition touches native code as soon as it's imported.
// That native module doesn't exist inside Expo Go, so importing it there
// throws immediately and would crash the whole app. We only ever load it
// lazily, and only outside Expo Go (i.e. inside a custom dev/standalone build).
export const isVoiceInputAvailable = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

type SpeechModule = typeof import('expo-speech-recognition');

let cached: SpeechModule | null | undefined;

export function getSpeechModule(): SpeechModule | null {
  if (!isVoiceInputAvailable) return null;
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    cached = require('expo-speech-recognition') as SpeechModule;
  } catch {
    cached = null;
  }
  return cached;
}
