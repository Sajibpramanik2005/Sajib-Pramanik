import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { SCHEME_KNOWLEDGE_BASE } from './src/server/knowledgeBase.ts';
import { extractDocumentOcr, runHaqdarChat } from './src/server/haqdarAgent.ts';
import { synthesizeSpeech, transcribeAudio } from './src/server/voiceAdapters.ts';
import type { ChatTurnInput, LanguageCode, OcrExtractedData } from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_LANGUAGES = new Set<LanguageCode>(['en', 'bn', 'hi', 'ta']);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/ogg;codecs=opus',
]);

function normalizeLanguage(input: unknown): LanguageCode {
  if (typeof input === 'string' && ALLOWED_LANGUAGES.has(input as LanguageCode)) {
    return input as LanguageCode;
  }
  return 'en';
}

function getFriendlyApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error.';
  if (msg.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'Service configuration error: Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'The service is momentarily busy (quota limit reached). Please try again shortly.',
    };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key was rejected. Please verify your key in Settings > Secrets.',
    };
  }
  return { status: 500, message: msg };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'haqdar-api',
      schemes_loaded: SCHEME_KNOWLEDGE_BASE.length,
    });
  });

  app.get('/api/schemes', (_req, res) => {
    res.json({
      schemes: SCHEME_KNOWLEDGE_BASE.map((s) => ({
        id: s.id,
        scheme_name: s.scheme_name,
        short_title: s.short_title,
        category: s.category,
        jurisdiction: s.jurisdiction,
        department: s.department,
        document_date: s.document_date,
        circular_ref: s.circular_ref,
        official_source_citation: s.official_source_citation,
        benefit_summary: s.benefit_summary,
        eligibility_rules: s.eligibility_rules,
        where_to_go: s.where_to_go,
        nearest_office_hint: s.nearest_office_hint,
        helpline: s.helpline,
        required_documents: s.required_documents,
        template_fields: s.template_fields,
      })),
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, language, ocrData } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim() || message.length > 2500) {
        res.status(400).json({ error: 'Please provide a valid message under 2500 characters.' });
        return;
      }

      const safeHistory: ChatTurnInput[] = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatTurnInput =>
                Boolean(item) &&
                (item.role === 'user' || item.role === 'assistant') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-10)
            .map((item) => ({ role: item.role, text: item.text.slice(0, 1500) }))
        : [];

      const safeOcr: OcrExtractedData | null =
        ocrData && typeof ocrData === 'object' ? (ocrData as OcrExtractedData) : null;

      const result = await runHaqdarChat({
        message: message.trim(),
        history: safeHistory,
        language: normalizeLanguage(language),
        ocrData: safeOcr,
      });

      res.json(result);
    } catch (err) {
      console.error('[HaqDar /api/chat] Error:', err);
      const { status, message } = getFriendlyApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ocr', async (req, res) => {
    try {
      const { imageBase64, mimeType, language } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
        res.status(400).json({ error: 'Document image data is required.' });
        return;
      }
      if (typeof mimeType !== 'string' || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
        res.status(400).json({ error: 'Please upload a JPG, PNG, or WebP photo of your document.' });
        return;
      }
      // ~8MB raw image corresponds to ~11MB base64
      if (imageBase64.length > 11_500_000) {
        res.status(413).json({ error: 'Image is too large. Please upload a photo under 8 MB.' });
        return;
      }

      const extracted = await extractDocumentOcr({
        imageBase64,
        mimeType,
        language: normalizeLanguage(language),
      });

      res.json({ extracted });
    } catch (err) {
      console.error('[HaqDar /api/ocr] Error:', err);
      const { status, message } = getFriendlyApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const { text, language, voiceName } = req.body ?? {};
      if (typeof text !== 'string' || !text.trim() || text.length > 2000) {
        res.status(400).json({ error: 'Valid text (up to 2000 characters) is required for speech.' });
        return;
      }

      const result = await synthesizeSpeech(
        text.trim(),
        normalizeLanguage(language),
        typeof voiceName === 'string' ? voiceName : 'Kore'
      );

      res.json(result);
    } catch (err) {
      console.error('[HaqDar /api/tts] Error:', err);
      const { status, message } = getFriendlyApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType, language } = req.body ?? {};
      if (typeof audioBase64 !== 'string' || !audioBase64.trim()) {
        res.status(400).json({ error: 'Recorded audio data is required.' });
        return;
      }
      const baseMime = typeof mimeType === 'string' ? mimeType.split(';')[0].trim().toLowerCase() : '';
      if (!mimeType || (!ALLOWED_AUDIO_MIMES.has(mimeType.toLowerCase()) && !ALLOWED_AUDIO_MIMES.has(baseMime))) {
        res.status(400).json({ error: 'Unsupported audio recording format.' });
        return;
      }
      if (audioBase64.length > 12_000_000) {
        res.status(413).json({ error: 'Audio recording is too long. Please keep it under 60 seconds.' });
        return;
      }

      const result = await transcribeAudio(
        audioBase64,
        baseMime || 'audio/webm',
        normalizeLanguage(language)
      );

      res.json(result);
    } catch (err) {
      console.error('[HaqDar /api/transcribe] Error:', err);
      const { status, message } = getFriendlyApiError(err);
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HaqDar server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HaqDar server:', err);
  process.exit(1);
});
