import { useCallback, useEffect, useRef, useState } from 'react';

export const VOICE_LANGUAGES = [
  { code: 'en-IN', label: 'English (IN)', shortLabel: 'EN-IN' },
  { code: 'en-US', label: 'English (US)', shortLabel: 'EN-US' },
  { code: 'te-IN', label: 'తెలుగు', shortLabel: 'TE' },
  { code: 'hi-IN', label: 'हिन्दी', shortLabel: 'HI' }
];

const STT_FALLBACK_ENDPOINT = import.meta.env.VITE_STT_ENDPOINT?.trim() || '';

export function getDefaultVoiceLang(appLanguage) {
  return appLanguage === 'te' ? 'te-IN' : 'en-IN';
}

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mapRecognitionError(code, uiLang) {
  const isTe = uiLang === 'te';
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return isTe
        ? 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి బ్రౌజర్ సెట్టింగ్స్‌లో మైక్రోఫోన్ అనుమతిని ఆన్ చేసి మళ్ళీ ప్రయత్నించండి.'
        : 'Microphone permission denied. Please allow microphone access in your browser site settings and retry.';
    case 'audio-capture':
      return isTe
        ? 'మైక్రోఫోన్ కనుగొనబడలేదు లేదా వేరే యాప్‌లో ఉపయోగించబడుతోంది.'
        : 'No working microphone was detected, or it is in use by another application.';
    case 'no-speech':
      return isTe
        ? 'స్పష్టమైన మాటలు వినిపించలేదు. మైక్రోఫోన్‌కు దగ్గరగా మాట్లాడి మళ్ళీ ప్రయత్నించండి.'
        : 'No clear speech detected. Please speak closer to the microphone and retry.';
    case 'network':
      return isTe
        ? 'వాయిస్ గుర్తింపు సేవకు నెట్‌వర్క్ కనెక్షన్ అవసరం. ఇంటర్నెట్ తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.'
        : 'Network error while contacting speech recognition service. Check your connection and retry.';
    case 'language-not-supported':
      return isTe
        ? 'ఎంచుకున్న భాష ఈ బ్రౌజర్‌లో అందుబాటులో లేదు. English (IN) లేదా వేరే భాష ప్రయత్నించండి.'
        : 'Selected voice language is not supported by this browser. Try English (IN) or another language.';
    default:
      return isTe
        ? 'వాయిస్ గుర్తింపు విఫలమైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
        : 'Speech recognition could not complete. Please retry.';
  }
}

function mapMediaPermissionError(err, uiLang) {
  const isTe = uiLang === 'te';
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return mapRecognitionError('not-allowed', uiLang);
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return isTe
      ? 'మీ పరికరంలో మైక్రోఫోన్ కనుగొనబడలేదు.'
      : 'No microphone hardware found on this device.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return mapRecognitionError('audio-capture', uiLang);
  }
  return isTe
    ? 'మైక్రోఫోన్ యాక్సెస్ చేయలేకపోయాము. దయచేసి బ్రౌజర్ అనుమతులు తనిఖీ చేయండి.'
    : 'Unable to access microphone. Please check browser permissions.';
}

/**
 * Reusable Web Speech API + consented MediaRecorder fallback hook.
 * Never auto-starts on mount and immediately releases microphone tracks on stop/unmount.
 */
export function useVoiceInput({
  lang = 'en-IN',
  uiLanguage = 'en',
  continuous = true,
  onTranscript
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'requesting' | 'listening' | 'processing' | 'success' | 'error'
  const [interimText, setInterimText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fallbackConsentGranted, setFallbackConsentGranted] = useState(false);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const onTranscriptRef = useRef(onTranscript);
  const statusRef = useRef(status);
  const receivedFinalRef = useRef(false);
  const userStoppedRef = useRef(false);

  onTranscriptRef.current = onTranscript;
  statusRef.current = status;

  const isWebSpeechSupported = Boolean(getSpeechRecognitionCtor());
  const isFallbackAvailable =
    Boolean(STT_FALLBACK_ENDPOINT) &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof window !== 'undefined' &&
    'MediaRecorder' in window;

  const releaseMediaStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const cleanupAll = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors on teardown
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors on teardown
      }
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    releaseMediaStream();
  }, [releaseMediaStream]);

  useEffect(() => {
    return () => {
      cleanupAll();
    };
  }, [cleanupAll]);

  const requestMicrophonePermission = useCallback(async () => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      throw new Error(
        uiLanguage === 'te'
          ? 'మైక్రోఫోన్ ఉపయోగించడానికి HTTPS (సురక్షిత కనెక్షన్) అవసరం.'
          : 'Microphone access requires a secure HTTPS connection (or localhost).'
      );
    }

    if (!navigator?.mediaDevices?.getUserMedia) {
      return null;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    return stream;
  }, [uiLanguage]);

  const startWebSpeech = useCallback(async () => {
    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition) return false;

    setStatus('requesting');
    setErrorMessage('');
    setInterimText('');
    receivedFinalRef.current = false;
    userStoppedRef.current = false;

    // Request explicit mic permission first, then release raw stream before SpeechRecognition binds
    let preflightStream = null;
    try {
      preflightStream = await requestMicrophonePermission();
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err?.message && !err?.name
          ? err.message
          : mapMediaPermissionError(err, uiLanguage)
      );
      return true;
    } finally {
      if (preflightStream) {
        preflightStream.getTracks().forEach((track) => track.stop());
      }
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang;
      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setStatus('listening');
      };

      recognition.onspeechend = () => {
        if (!continuous && statusRef.current === 'listening') {
          setStatus('processing');
        }
      };

      recognition.onresult = (event) => {
        let liveInterim = '';
        let finalBatch = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          const confidence = result[0]?.confidence;

          if (result.isFinal) {
            // Skip completely empty or zero-confidence noise artifacts when present
            if (text.trim() && (confidence === undefined || confidence === 0 || confidence >= 0.15)) {
              finalBatch += `${text.trim()} `;
            }
          } else {
            liveInterim += text;
          }
        }

        setInterimText(liveInterim.trim());

        if (finalBatch.trim()) {
          receivedFinalRef.current = true;
          onTranscriptRef.current?.(finalBatch.trim());
        }
      };

      recognition.onerror = (event) => {
        // 'aborted' during intentional user stop should not display an error
        if (event.error === 'aborted' && userStoppedRef.current) {
          return;
        }
        setInterimText('');
        setStatus('error');
        setErrorMessage(mapRecognitionError(event.error, uiLanguage));
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setInterimText('');
        if (statusRef.current === 'error') {
          return;
        }
        if (receivedFinalRef.current) {
          setStatus('success');
        } else if (userStoppedRef.current) {
          setStatus('idle');
        } else {
          setStatus('error');
          setErrorMessage(mapRecognitionError('no-speech', uiLanguage));
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      return true;
    } catch (err) {
      recognitionRef.current = null;
      setStatus('error');
      setErrorMessage(
        err?.message || mapRecognitionError('audio-capture', uiLanguage)
      );
      return true;
    }
  }, [continuous, lang, requestMicrophonePermission, uiLanguage]);

  const startMediaFallback = useCallback(async () => {
    if (!isFallbackAvailable) {
      setStatus('error');
      setErrorMessage(
        uiLanguage === 'te'
          ? 'ఈ బ్రౌజర్‌లో లైవ్ వాయిస్ టైపింగ్ అందుబాటులో లేదు. దయచేసి Chrome, Edge లేదా Safari ఉపయోగించండి.'
          : 'Live Speech-to-Text is not supported in this browser. Please use Chrome, Edge, or Safari, or type directly.'
      );
      return;
    }

    if (!fallbackConsentGranted) {
      setStatus('error');
      setErrorMessage(
        uiLanguage === 'te'
          ? 'బ్యాకప్ స్పీచ్ సర్వీస్‌కు ఆడియో పంపడానికి ముందు దయచేసి అనుమతి (Consent) ఇవ్వండి.'
          : 'Consent is required before sending short audio to the fallback Speech-to-Text service.'
      );
      return;
    }

    setStatus('requesting');
    setErrorMessage('');
    setInterimText('');
    userStoppedRef.current = false;

    try {
      const stream = await requestMicrophonePermission();
      if (!stream) {
        throw new Error('Microphone stream unavailable.');
      }
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      recorder.onstop = async () => {
        releaseMediaStream();
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        if (chunks.length === 0) {
          setStatus('idle');
          return;
        }

        setStatus('processing');
        try {
          const blob = new Blob(chunks, {
            type: recorder.mimeType || 'audio/webm'
          });
          const formData = new FormData();
          formData.append('audio', blob, 'speech.webm');
          formData.append('language', lang);

          const res = await fetch(STT_FALLBACK_ENDPOINT, {
            method: 'POST',
            body: formData
          });
          if (!res.ok) {
            throw new Error(`STT service returned ${res.status}`);
          }
          const payload = await res.json();
          const text = (payload?.text || payload?.transcript || '').trim();
          if (!text) {
            setStatus('error');
            setErrorMessage(mapRecognitionError('no-speech', uiLanguage));
            return;
          }
          onTranscriptRef.current?.(text);
          setStatus('success');
        } catch {
          setStatus('error');
          setErrorMessage(mapRecognitionError('network', uiLanguage));
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setStatus('listening');
    } catch (err) {
      releaseMediaStream();
      setStatus('error');
      setErrorMessage(mapMediaPermissionError(err, uiLanguage));
    }
  }, [
    fallbackConsentGranted,
    isFallbackAvailable,
    lang,
    releaseMediaStream,
    requestMicrophonePermission,
    uiLanguage
  ]);

  const startListening = useCallback(async () => {
    if (statusRef.current === 'listening' || statusRef.current === 'requesting') {
      return;
    }
    if (isWebSpeechSupported) {
      await startWebSpeech();
    } else {
      await startMediaFallback();
    }
  }, [isWebSpeechSupported, startMediaFallback, startWebSpeech]);

  const stopListening = useCallback(() => {
    userStoppedRef.current = true;
    if (recognitionRef.current) {
      setStatus('processing');
      try {
        recognitionRef.current.stop();
      } catch {
        setStatus('idle');
      }
      return;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      setStatus('processing');
      mediaRecorderRef.current.stop();
      return;
    }
    releaseMediaStream();
    setStatus('idle');
  }, [releaseMediaStream]);

  const toggleListening = useCallback(() => {
    if (statusRef.current === 'listening' || statusRef.current === 'requesting') {
      stopListening();
    } else {
      void startListening();
    }
  }, [startListening, stopListening]);

  const resetError = useCallback(() => {
    setErrorMessage('');
    if (statusRef.current === 'error' || statusRef.current === 'success') {
      setStatus('idle');
    }
  }, []);

  return {
    status,
    interimText,
    errorMessage,
    isSupported: isWebSpeechSupported || isFallbackAvailable,
    isWebSpeechSupported,
    isFallbackAvailable,
    fallbackConsentGranted,
    setFallbackConsentGranted,
    startListening,
    stopListening,
    toggleListening,
    retry: startListening,
    resetError
  };
}
