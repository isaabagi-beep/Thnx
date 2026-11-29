import { useCallback, useEffect, useRef, useState } from 'react';
import { getSpeechModule, isVoiceInputAvailable } from '@/lib/speech';

export function useVoiceInput(onTranscript: (index: number, text: string) => void) {
  const [recordingIndex, setRecordingIndex] = useState<number | null>(null);
  const recordingIndexRef = useRef<number | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    const mod = getSpeechModule();
    if (!mod) return;
    const { ExpoSpeechRecognitionModule } = mod;

    const subscriptions = [
      ExpoSpeechRecognitionModule.addListener('result', (event) => {
        const index = recordingIndexRef.current;
        if (index === null) return;
        const transcript = event.results[0]?.transcript;
        if (typeof transcript === 'string') onTranscriptRef.current(index, transcript);
      }),
      ExpoSpeechRecognitionModule.addListener('end', () => {
        recordingIndexRef.current = null;
        setRecordingIndex(null);
      }),
      ExpoSpeechRecognitionModule.addListener('error', () => {
        recordingIndexRef.current = null;
        setRecordingIndex(null);
      }),
    ];

    return () => subscriptions.forEach((s) => s.remove());
  }, []);

  const toggleRecording = useCallback(async (index: number) => {
    const mod = getSpeechModule();
    if (!mod) return;
    const { ExpoSpeechRecognitionModule } = mod;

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

  return { recordingIndex, toggleRecording, voiceInputAvailable: isVoiceInputAvailable };
}
