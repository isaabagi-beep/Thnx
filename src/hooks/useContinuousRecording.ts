import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSpeechModule, isVoiceInputAvailable } from '@/lib/speech';

const MIN_SECONDS = 30;

export function useContinuousRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [readyToStop, setReadyToStop] = useState(false);
  const [liveText, setLiveText] = useState('');

  const wantsRecordingRef = useRef(false);
  const readyToStopRef = useRef(false);
  const committedRef = useRef('');
  const interimRef = useRef('');
  const secondsRef = useRef(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshLiveText = useCallback(() => {
    setLiveText([committedRef.current, interimRef.current].filter(Boolean).join(' ').trim());
  }, []);

  const stopTicker = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
  }, []);

  const startSegment = useCallback(() => {
    const mod = getSpeechModule();
    if (!mod) return;
    mod.ExpoSpeechRecognitionModule.start({
      lang: 'en-US',
      interimResults: true,
      continuous: true,
    });
  }, []);

  useEffect(() => {
    const mod = getSpeechModule();
    if (!mod) return;
    const { ExpoSpeechRecognitionModule } = mod;

    const subscriptions = [
      ExpoSpeechRecognitionModule.addListener('result', (event) => {
        const transcript = event.results[0]?.transcript ?? '';
        if (event.isFinal) {
          if (transcript.trim()) {
            committedRef.current = [committedRef.current, transcript.trim()].filter(Boolean).join(' ');
          }
          interimRef.current = '';
        } else {
          interimRef.current = transcript;
        }
        refreshLiveText();
      }),
      ExpoSpeechRecognitionModule.addListener('end', () => {
        // The engine stops itself between segments/on silence — if the
        // person hasn't tapped stop, just keep the stream going.
        if (wantsRecordingRef.current) startSegment();
      }),
      ExpoSpeechRecognitionModule.addListener('error', () => {
        if (wantsRecordingRef.current) startSegment();
      }),
    ];

    return () => subscriptions.forEach((s) => s.remove());
  }, [refreshLiveText, startSegment]);

  const start = useCallback(async () => {
    const mod = getSpeechModule();
    if (mod) {
      const permission = await mod.ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) return;
    }
    // Without the native module (e.g. previewing in Expo Go), the timer and
    // circle still work — there's just no real transcription happening.

    committedRef.current = '';
    interimRef.current = '';
    secondsRef.current = 0;
    readyToStopRef.current = false;
    setLiveText('');
    setReadyToStop(false);
    wantsRecordingRef.current = true;
    setIsRecording(true);

    stopTicker();
    tickRef.current = setInterval(() => {
      secondsRef.current += 1;
      if (secondsRef.current >= MIN_SECONDS && !readyToStopRef.current) {
        readyToStopRef.current = true;
        setReadyToStop(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    }, 1000);

    if (mod) startSegment();
  }, [startSegment, stopTicker]);

  // The spoken words themselves are never stored — only that the person
  // did it, and for how long. There's nothing to analyze or show later.
  const stop = useCallback((): { seconds: number } => {
    wantsRecordingRef.current = false;
    stopTicker();
    setIsRecording(false);
    const mod = getSpeechModule();
    if (mod) mod.ExpoSpeechRecognitionModule.stop();
    return { seconds: secondsRef.current };
  }, [stopTicker]);

  useEffect(() => stopTicker, [stopTicker]);

  return { isRecording, readyToStop, liveText, start, stop, voiceAvailable: isVoiceInputAvailable };
}
