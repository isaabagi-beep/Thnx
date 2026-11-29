import { useCallback, useRef, useState } from 'react';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

export function useVoiceInput(onTranscript: (index: number, text: string) => void) {
  const [recordingIndex, setRecordingIndex] = useState<number | null>(null);
  const recordingIndexRef = useRef<number | null>(null);

  useSpeechRecognitionEvent('result', (event) => {
    const index = recordingIndexRef.current;
    if (index === null) return;
    const transcript = event.results[0]?.transcript;
    if (typeof transcript === 'string') onTranscript(index, transcript);
  });

  useSpeechRecognitionEvent('end', () => {
    recordingIndexRef.current = null;
    setRecordingIndex(null);
  });

  useSpeechRecognitionEvent('error', () => {
    recordingIndexRef.current = null;
    setRecordingIndex(null);
  });

  const toggleRecording = useCallback(async (index: number) => {
    if (recordingIndexRef.current === index) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    if (recordingIndexRef.current !== null) return;

    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) return;

    recordingIndexRef.current = index;
    setRecordingIndex(index);
    ExpoSpeechRecognitionModule.start({
      lang: 'ru-RU',
      interimResults: true,
      continuous: false,
    });
  }, []);

  return { recordingIndex, toggleRecording };
}
