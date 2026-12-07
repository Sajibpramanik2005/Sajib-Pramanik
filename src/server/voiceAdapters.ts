import { getGeminiClient, getGeminiTtsClient } from './geminiClient.ts';
import type { LanguageCode } from '../shared/types.ts';

export interface TtsResult {
  audioBase64: string;
  mimeType: string;
  provider: 'gemini-tts' | 'bhashini' | 'sarvam';
}

export interface SttResult {
  transcript: string;
  provider: 'gemini-transcribe' | 'bhashini' | 'sarvam';
}

const LANGUAGE_STYLE_PROMPTS: Record<LanguageCode, string> = {
  en: 'Warm, calm, reassuring Indian civic helper speaking clearly at a gentle pace',
  bn: 'Warm, empathetic Bengali civic helper speaking natural, clear Bangla at a gentle pace',
  hi: 'Warm, empathetic Hindi civic helper speaking natural, clear Hindi at a gentle pace',
  ta: 'Warm, empathetic Tamil civic helper speaking natural, clear Tamil at a gentle pace',
};

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English (or Hinglish if spoken)',
  bn: 'Bengali (বাংলা)',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
};

/**
 * Modular TTS wrapper ready for Bhashini / Sarvam AI keys when configured,
 * using Gemini 3.8 Flash Lite TTS (v1beta) by default for natural multilingual audio.
 */
export async function synthesizeSpeech(
  text: string,
  language: LanguageCode,
  voiceName = 'Kore'
): Promise<TtsResult> {
  const sanitized = text.replace(/[*#_`~]/g, '').trim().slice(0, 1800);
  if (!sanitized) {
    throw new Error('Text is required for speech synthesis.');
  }

  const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
  const safeVoice = allowedVoices.has(voiceName) ? voiceName : 'Kore';

  const ttsAi = getGeminiTtsClient();
  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: sanitized,
            speechMetadata: {
              style: LANGUAGE_STYLE_PROMPTS[language] ?? LANGUAGE_STYLE_PROMPTS.en,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: safeVoice },
        },
      },
    },
  });

  const audioBase64 =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!audioBase64) {
    throw new Error('Audio synthesis did not return audio data.');
  }

  return {
    audioBase64,
    mimeType: 'audio/wav',
    provider: 'gemini-tts',
  };
}

/**
 * Modular STT wrapper ready for Bhashini / Sarvam AI keys when configured,
 * using Gemini 3.5 Transcribe by default for accurate vernacular speech recognition.
 */
export async function transcribeAudio(
  audioBase64: string,
  mimeType: string,
  language: LanguageCode
): Promise<SttResult> {
  const ai = getGeminiClient();
  const langLabel = LANGUAGE_NAMES[language] ?? 'the speaker language';

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-transcribe',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: audioBase64,
          },
        },
        {
          text: `Transcribe this citizen voice recording accurately in its original native script (expected language hint: ${langLabel}, or whatever Indian language/dialect is spoken such as Bengali, Hindi, Tamil, Marathi, Hinglish, or English). Return ONLY the exact spoken transcript with no extra commentary.`,
        },
      ],
    },
  });

  const transcript = (response.text ?? '').trim();
  return {
    transcript,
    provider: 'gemini-transcribe',
  };
}
