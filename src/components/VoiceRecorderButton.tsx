import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';
import type { LanguageCode } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { transcribeRecordedAudio } from '../services/api';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface VoiceRecorderButtonProps {
  language: LanguageCode;
  variant: 'hero' | 'compact';
  disabled?: boolean;
  onTranscriptReady: (transcript: string) => void;
  onLiveTranscriptChange?: (interim: string) => void;
  onVoiceError?: (message: string) => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

export function VoiceRecorderButton({
  language,
  variant,
  disabled = false,
  onTranscriptReady,
  onLiveTranscriptChange,
  onVoiceError,
}: VoiceRecorderButtonProps) {
  const t = UI_TRANSLATIONS[language];
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveText, setLiveText] = useState('');

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const finalTranscriptRef = useRef('');
  const usedSpeechApiRef = useRef(false);

  const cleanupMedia = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      cleanupMedia();
    };
  }, [cleanupMedia]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        cleanupMedia();
      }
    }
  }, [cleanupMedia]);

  const startRecording = useCallback(async () => {
    if (disabled || isTranscribing) return;
    onVoiceError?.('');
    finalTranscriptRef.current = '';
    setLiveText('');
    onLiveTranscriptChange?.('');
    audioChunksRef.current = [];
    usedSpeechApiRef.current = false;

    const SpeechCtor = getSpeechRecognitionCtor();

    // Always try MediaRecorder fallback in parallel or standalone so audio transcription works across all browsers
    let recorderStarted = false;
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const mimeCandidate = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';

        const recorder = mimeCandidate
          ? new MediaRecorder(stream, { mimeType: mimeCandidate })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const collected = audioChunksRef.current;
          const recorderMime = recorder.mimeType || 'audio/webm';
          cleanupMedia();

          // If Web Speech API already produced a solid transcript, use it immediately
          const speechText = finalTranscriptRef.current.trim();
          if (speechText) {
            setLiveText('');
            onLiveTranscriptChange?.('');
            onTranscriptReady(speechText);
            return;
          }

          if (collected.length === 0) return;

          setIsTranscribing(true);
          try {
            const blob = new Blob(collected, { type: recorderMime });
            const base64 = await blobToBase64(blob);
            const result = await transcribeRecordedAudio({
              audioBase64: base64,
              mimeType: recorderMime,
              language,
            });
            const cleaned = result.transcript.trim();
            if (cleaned) {
              onTranscriptReady(cleaned);
            } else {
              onVoiceError?.('Could not hear speech clearly. Please try speaking closer to the mic.');
            }
          } catch (err) {
            onVoiceError?.(
              err instanceof Error
                ? err.message
                : 'Voice transcription failed. Please type your question or try again.'
            );
          } finally {
            setIsTranscribing(false);
            setLiveText('');
            onLiveTranscriptChange?.('');
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start(250);
        recorderStarted = true;
      } catch {
        // If microphone permission fails and Web Speech API isn't available, report cleanly
        if (!SpeechCtor) {
          onVoiceError?.(
            'Microphone access was blocked. Please allow microphone permission or type your question below.'
          );
          return;
        }
      }
    }

    if (SpeechCtor) {
      try {
        const recognition = new SpeechCtor();
        recognition.lang = t.speechLocale;
        recognition.continuous = true;
        recognition.interimResults = true;
        usedSpeechApiRef.current = true;

        recognition.onresult = (event) => {
          let finalized = '';
          let interim = '';
          for (let i = 0; i < event.results.length; i++) {
            const part = event.results[i][0]?.transcript ?? '';
            if (event.results[i].isFinal) {
              finalized += `${part} `;
            } else {
              interim += part;
            }
          }
          const combined = `${finalized}${interim}`.trim();
          finalTranscriptRef.current = combined;
          setLiveText(combined);
          onLiveTranscriptChange?.(combined);
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            onVoiceError?.(
              'Microphone permission is needed to listen. Please allow access or type below.'
            );
            setIsRecording(false);
            cleanupMedia();
          }
        };

        recognition.onend = () => {
          recognitionRef.current = null;
          // If MediaRecorder wasn't running, emit Web Speech transcript here
          if (!recorderStarted) {
            setIsRecording(false);
            const speechText = finalTranscriptRef.current.trim();
            if (speechText) {
              setLiveText('');
              onLiveTranscriptChange?.('');
              onTranscriptReady(speechText);
            }
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        // Rely on MediaRecorder + Gemini Transcribe fallback
      }
    }

    if (!recorderStarted && !usedSpeechApiRef.current) {
      onVoiceError?.(
        'Voice recording is not supported in this browser. Please type your question below.'
      );
      return;
    }

    setIsRecording(true);
  }, [
    cleanupMedia,
    disabled,
    isTranscribing,
    language,
    onLiveTranscriptChange,
    onTranscriptReady,
    onVoiceError,
    t.speechLocale,
  ]);

  const handleToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      void startRecording();
    }
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled || isTranscribing}
        aria-label={isRecording ? t.tapToStop : t.tapToSpeak}
        aria-pressed={isRecording}
        className={`relative min-h-[48px] min-w-[48px] px-3.5 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm transition-all cursor-pointer shrink-0 ${
          isRecording
            ? 'bg-[#B91C1C] text-white shadow-md'
            : 'bg-[#C2410C] hover:bg-[#9A3412] text-white shadow-sm'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isTranscribing ? (
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
        ) : isRecording ? (
          <>
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">{t.tapToStop}</span>
          </>
        ) : (
          <>
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">{t.tapToSpeak}</span>
          </>
        )}
      </button>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center">
        {/* Accessible pulsing ring strictly for the primary Microphone CTA */}
        {!disabled && !isTranscribing && (
          <span
            aria-hidden="true"
            className={`absolute inset-0 rounded-full pointer-events-none ${
              isRecording
                ? 'bg-[#B91C1C]/30 mic-pulse-ring-fast'
                : 'bg-[#C2410C]/25 mic-pulse-ring'
            }`}
          />
        )}

        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled || isTranscribing}
          aria-label={isRecording ? t.tapToStop : t.tapToSpeak}
          aria-pressed={isRecording}
          className={`relative z-10 w-32 h-32 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center text-white shadow-xl transition-transform active:scale-95 cursor-pointer ${
            isRecording
              ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
              : 'bg-[#132043] hover:bg-[#1B2E5E]'
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          {isTranscribing ? (
            <Loader2 className="w-11 h-11 animate-spin" aria-hidden="true" />
          ) : isRecording ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-1.5 h-8" aria-hidden="true">
                <span className="w-1.5 h-6 bg-white rounded-full voice-wave-bar" />
                <span
                  className="w-1.5 h-8 bg-white rounded-full voice-wave-bar"
                  style={{ animationDelay: '0.15s' }}
                />
                <span
                  className="w-1.5 h-5 bg-white rounded-full voice-wave-bar"
                  style={{ animationDelay: '0.3s' }}
                />
                <span
                  className="w-1.5 h-7 bg-white rounded-full voice-wave-bar"
                  style={{ animationDelay: '0.45s' }}
                />
              </div>
              <span className="text-xs font-semibold tracking-wide">{t.tapToStop}</span>
            </div>
          ) : (
            <>
              <span className="w-14 h-14 rounded-full bg-[#EA580C] flex items-center justify-center mb-1.5 shadow-inner">
                <Mic className="w-7 h-7 text-white" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="text-sm font-bold px-2 text-center leading-tight">
                {t.tapToSpeak}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Live Native-Script Transcript / Listening Status */}
      <div className="mt-4 min-h-[2.5rem] max-w-lg text-center px-3">
        {isTranscribing ? (
          <p className="text-sm font-semibold text-[#132043]">{t.transcribingAudio}</p>
        ) : isRecording ? (
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#B91C1C]">{t.listeningNow}</p>
            {liveText && (
              <p className="text-base font-medium text-[#132043] bg-white border border-[#DCE1EB] rounded-xl px-4 py-2">
                “{liveText}”
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-[#475569]">{t.speakPromptHint}</p>
        )}
      </div>
    </div>
  );
}
