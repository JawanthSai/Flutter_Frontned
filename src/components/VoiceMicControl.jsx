import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mic,
  RotateCcw,
  Square
} from 'lucide-react';
import { VOICE_LANGUAGES, useVoiceInput } from '../hooks/useVoiceInput';
import { Button, Checkbox } from './ui';

/**
 * Reusable microphone voice input control.
 * - compact={true}: Renders a single icon button + inline status/error strip beside an input.
 * - compact={false}: Renders full language pills, Start/Stop button, live interim preview, and retryable errors.
 */
export const VoiceMicControl = ({
  voiceLang,
  onChangeVoiceLang,
  uiLanguage = 'en',
  onAppendTranscript,
  compact = false,
  continuous = true,
  buttonLabel
}) => {
  const {
    status,
    interimText,
    errorMessage,
    isWebSpeechSupported,
    isFallbackAvailable,
    fallbackConsentGranted,
    setFallbackConsentGranted,
    toggleListening,
    retry,
    resetError
  } = useVoiceInput({
    lang: voiceLang,
    uiLanguage,
    continuous,
    onTranscript: onAppendTranscript
  });

  const isListening = status === 'listening' || status === 'requesting';
  const isProcessing = status === 'processing';
  const activeLangMeta =
    VOICE_LANGUAGES.find((l) => l.code === voiceLang) ?? VOICE_LANGUAGES[0];

  if (compact) {
    return (
      <div className="flex flex-col items-end gap-1">
        <Button
          type="button"
          isIcon
          color={
            isListening
              ? 'error'
              : status === 'error'
                ? 'warning'
                : status === 'success'
                  ? 'success'
                  : 'secondary'
          }
          variant={isListening ? 'filled' : 'soft'}
          disabled={isProcessing}
          className={`size-9.5 shrink-0 ${isListening ? 'animate-pulse' : ''}`}
          title={
            isListening
              ? uiLanguage === 'te'
                ? 'వాయిస్ ఆపండి'
                : 'Stop listening'
              : uiLanguage === 'te'
                ? `మైక్రోఫోన్‌తో మాట్లాడండి (${activeLangMeta.label})`
                : `Voice input (${activeLangMeta.label})`
          }
          aria-label={
            isListening ? 'Stop voice input' : 'Start voice input'
          }
          onClick={toggleListening}
        >
          {isProcessing ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isListening ? (
            <Square className="size-3.5 fill-current" />
          ) : (
            <Mic className="size-4" />
          )}
        </Button>

        {(isListening || status === 'error' || (status === 'success' && !interimText)) && (
          <div className="max-w-[260px] text-right text-[11px]">
            {isListening && (
              <span className="text-error-lighter">
                {interimText
                  ? `“${interimText}”`
                  : status === 'requesting'
                    ? uiLanguage === 'te'
                      ? 'మైక్ అనుమతి కోరుతోంది...'
                      : 'Requesting mic...'
                    : uiLanguage === 'te'
                      ? 'వింటోంది...'
                      : 'Listening...'}
              </span>
            )}
            {status === 'error' && (
              <div className="flex items-center justify-end gap-1.5 text-warning-lighter">
                <span className="truncate" title={errorMessage}>
                  {errorMessage}
                </span>
                <button
                  type="button"
                  onClick={() => void retry()}
                  className="inline-flex shrink-0 items-center gap-0.5 font-semibold underline hover:text-white"
                >
                  <RotateCcw className="size-3" />
                  <span>{uiLanguage === 'te' ? 'మళ్ళీ' : 'Retry'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {VOICE_LANGUAGES.map((item) => (
            <Button
              key={item.code}
              type="button"
              variant={voiceLang === item.code ? 'soft' : 'outlined'}
              color={voiceLang === item.code ? 'info' : 'neutral'}
              disabled={isListening || isProcessing}
              className="px-2.5 py-1 text-xs"
              onClick={() => {
                resetError();
                onChangeVoiceLang?.(item.code);
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <Button
          type="button"
          color={isListening ? 'error' : 'secondary'}
          variant={isListening ? 'filled' : 'soft'}
          disabled={isProcessing}
          className={`px-3 py-1.5 text-xs ${isListening ? 'animate-pulse' : ''}`}
          onClick={toggleListening}
        >
          {isProcessing ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : isListening ? (
            <Square className="size-3.5 fill-current" />
          ) : (
            <Mic className="size-3.5" />
          )}
          <span>
            {isProcessing
              ? uiLanguage === 'te'
                ? 'ప్రాసెస్ అవుతోంది...'
                : 'Processing...'
              : status === 'requesting'
                ? uiLanguage === 'te'
                  ? 'మైక్ అనుమతి...'
                  : 'Allow Mic...'
                : isListening
                  ? uiLanguage === 'te'
                    ? 'ఆపండి'
                    : 'Stop Listening'
                  : buttonLabel ||
                    (uiLanguage === 'te' ? 'వాయిస్ ఇన్‌పుట్' : 'Start Voice Input')}
          </span>
        </Button>
      </div>

      {/* Consent checkbox only if browser lacks Web Speech API and a fallback endpoint exists */}
      {!isWebSpeechSupported && isFallbackAvailable && (
        <div className="rounded-lg border border-dark-500 bg-dark-900/70 p-2.5 text-xs text-dark-200">
          <Checkbox
            checked={fallbackConsentGranted}
            color="primary"
            onChange={(e) => setFallbackConsentGranted(e.target.checked)}
            label={
              uiLanguage === 'te'
                ? 'వాయిస్‌ను టెక్స్ట్‌గా మార్చడానికి బ్యాకప్ సర్వీస్‌కు ఆడియో పంపడానికి నా అంగీకారం ఉంది'
                : 'I consent to send short speech audio to the configured Speech-to-Text service (not stored)'
            }
          />
        </div>
      )}

      {/* Live status feedback */}
      {isListening && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-error/40 bg-error/10 px-3 py-2 text-xs text-dark-50">
          <div className="flex items-center gap-2">
            <span className="size-2 animate-ping rounded-full bg-error-light" />
            <span>
              {interimText ? (
                <span className="italic text-white">“{interimText}”</span>
              ) : status === 'requesting' ? (
                uiLanguage === 'te'
                  ? 'మైక్రోఫోన్ అనుమతి కోసం వేచి ఉంది...'
                  : 'Waiting for microphone permission...'
              ) : (
                uiLanguage === 'te'
                  ? `${activeLangMeta.label} లో వింటోంది — ఇప్పుడు మాట్లాడండి (పూర్తయిన తర్వాత ఆపండి నొక్కండి)`
                  : `Listening in ${activeLangMeta.label} — speak clearly, then click Stop Listening`
              )}
            </span>
          </div>
        </div>
      )}

      {status === 'success' && (
        <div className="flex items-center gap-1.5 rounded-lg border border-success/35 bg-success/10 px-3 py-1.5 text-xs text-success-lighter">
          <CheckCircle2 className="size-3.5 shrink-0" />
          <span>
            {uiLanguage === 'te'
              ? 'మాటలు టెక్స్ట్‌గా మార్చబడ్డాయి. అవసరమైతే సవరించి సమర్పించండి.'
              : 'Speech converted to text. You can edit the text below before submitting.'}
          </span>
        </div>
      )}

      {status === 'error' && errorMessage && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/40 bg-warning/15 px-3 py-2 text-xs text-warning-lighter">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <Button
            type="button"
            color="warning"
            variant="soft"
            className="px-2.5 py-1 text-xs"
            onClick={() => void retry()}
          >
            <RotateCcw className="size-3.5" />
            <span>{uiLanguage === 'te' ? 'మళ్ళీ ప్రయత్నించండి' : 'Retry'}</span>
          </Button>
        </div>
      )}
    </div>
  );
};
