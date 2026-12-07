import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, Volume2 } from 'lucide-react';
import type { LanguageCode } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { requestTtsAudio } from '../services/api';

interface AudioAnswerPlayerProps {
  text: string;
  language: LanguageCode;
  autoPlay?: boolean;
}

const SPEED_OPTIONS = [0.85, 1, 1.25] as const;

export function AudioAnswerPlayer({
  text,
  language,
  autoPlay = false,
}: AudioAnswerPlayerProps) {
  const t = UI_TRANSLATIONS[language];
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState<number>(0);
  const [usingBrowserFallback, setUsingBrowserFallback] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const hasAutoPlayedRef = useRef(false);

  const stopBrowserSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      stopBrowserSpeech();
    };
  }, [stopBrowserSpeech]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const playWithBrowserSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatus('idle');
      return;
    }
    stopBrowserSpeech();
    setUsingBrowserFallback(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = t.speechLocale;
    utterance.rate = speed;
    utterance.onstart = () => setStatus('playing');
    utterance.onend = () => {
      setStatus('idle');
      setProgress(100);
    };
    utterance.onerror = () => setStatus('idle');
    window.speechSynthesis.speak(utterance);
  }, [speed, stopBrowserSpeech, t.speechLocale, text]);

  const handlePlayPause = useCallback(async () => {
    // Pause if currently playing
    if (status === 'playing') {
      if (usingBrowserFallback) {
        stopBrowserSpeech();
        setStatus('idle');
      } else if (audioRef.current) {
        audioRef.current.pause();
        setStatus('paused');
      }
      return;
    }

    // Resume cached audio if paused
    if (status === 'paused' && audioRef.current) {
      audioRef.current.playbackRate = speed;
      await audioRef.current.play().catch(() => playWithBrowserSpeech());
      setStatus('playing');
      return;
    }

    // Play cached audio URL from start
    if (audioRef.current && audioUrlRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = speed;
      await audioRef.current.play().catch(() => playWithBrowserSpeech());
      setStatus('playing');
      return;
    }

    // Fetch Gemini 3.8 Flash Lite TTS WAV audio
    setStatus('loading');
    setUsingBrowserFallback(false);
    try {
      const result = await requestTtsAudio({ text, language });
      const binaryStr = atob(result.audioBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: result.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;

      const audio = new Audio(url);
      audio.playbackRate = speed;
      audio.ontimeupdate = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setProgress(Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)));
        }
      };
      audio.onended = () => {
        setStatus('idle');
        setProgress(100);
      };
      audio.onerror = () => {
        playWithBrowserSpeech();
      };
      audioRef.current = audio;

      await audio.play();
      setStatus('playing');
    } catch {
      // Seamless Web Speech fallback so citizen always hears the answer
      playWithBrowserSpeech();
    }
  }, [language, playWithBrowserSpeech, speed, status, stopBrowserSpeech, text, usingBrowserFallback]);

  useEffect(() => {
    if (autoPlay && !hasAutoPlayedRef.current) {
      hasAutoPlayedRef.current = true;
      void handlePlayPause();
    }
  }, [autoPlay, handlePlayPause]);

  return (
    <div className="mt-3 pt-3 border-t border-[#E6EAF2] flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-3 flex-1 min-w-[200px]">
        <button
          type="button"
          onClick={() => void handlePlayPause()}
          disabled={status === 'loading'}
          className="min-h-[44px] px-4 rounded-xl bg-[#132043] hover:bg-[#1E3266] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t.loadingVoice}</span>
            </>
          ) : status === 'playing' ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>{t.pauseAudio}</span>
            </>
          ) : (
            <>
              {status === 'paused' ? (
                <Play className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{t.listenAnswer}</span>
            </>
          )}
        </button>

        {/* Clean minimal progress bar */}
        <div
          aria-hidden="true"
          className="hidden sm:block flex-1 h-1.5 bg-[#E6EAF2] rounded-full overflow-hidden max-w-[160px]"
        >
          <div
            className="h-full bg-[#C2410C] transition-all duration-150"
            style={{ width: `${status === 'playing' ? Math.max(8, progress) : progress}%` }}
          />
        </div>
      </div>

      {/* Speed Controls */}
      <div
        role="group"
        aria-label={t.speedLabel}
        className="flex items-center gap-1 bg-[#F1F3F8] p-1 rounded-xl shrink-0"
      >
        {SPEED_OPTIONS.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setSpeed(opt)}
            aria-pressed={speed === opt}
            className={`min-h-[36px] min-w-[40px] px-2 text-xs font-mono-tabular font-semibold rounded-lg transition-colors cursor-pointer ${
              speed === opt
                ? 'bg-white text-[#132043] shadow-xs'
                : 'text-[#475569] hover:text-[#132043]'
            }`}
          >
            {opt}x
          </button>
        ))}
      </div>
    </div>
  );
}
