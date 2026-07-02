'use client';

import { useState, useCallback, useRef, useMemo, useEffect } from 'react';

interface SupportedCapabilities {
  readonly stt: boolean;
  readonly tts: boolean;
}

interface UseSpeechReturn {
  readonly isListening: boolean;
  readonly isSpeaking: boolean;
  readonly transcript: string;
  readonly startListening: () => void;
  readonly stopListening: () => void;
  readonly speak: (text: string) => void;
  readonly cancelSpeech: () => void;
  readonly supported: SupportedCapabilities;
}

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: any) => void) | null;
  onresult: ((event: any) => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

export function useSpeech(): UseSpeechReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const [supported, setSupported] = useState<SupportedCapabilities>({ stt: false, tts: false });

  useEffect(() => {
    setSupported({
      stt: typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window),
      tts: typeof window !== 'undefined' && 'speechSynthesis' in window,
    });
  }, []);

  const startListening = useCallback(() => {
    if (!supported.stt) return;

    const SpeechRecognitionAPI =
      ((window as typeof window & {
        webkitSpeechRecognition?: SpeechRecognitionConstructor;
        SpeechRecognition?: SpeechRecognitionConstructor;
      }).webkitSpeechRecognition ||
      (window as typeof window & {
        webkitSpeechRecognition?: SpeechRecognitionConstructor;
        SpeechRecognition?: SpeechRecognitionConstructor;
      }).SpeechRecognition) as SpeechRecognitionConstructor;

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setTranscript(currentTranscript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [supported.stt]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (!supported.tts) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = 'en-US';

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.name.includes('Google') && v.lang === 'en-US'
    ) || voices.find((v) => v.lang === 'en-US');
    
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [supported.tts]);

  const cancelSpeech = useCallback(() => {
    if (!supported.tts) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported.tts]);

  return useMemo(() => ({
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
    supported,
  }), [
    isListening, 
    isSpeaking, 
    transcript, 
    startListening, 
    stopListening, 
    speak, 
    cancelSpeech, 
    supported
  ]);
}
