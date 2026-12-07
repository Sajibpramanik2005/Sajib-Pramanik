import type {
  ChatApiResponse,
  ChatTurnInput,
  LanguageCode,
  OcrExtractedData,
  SchemeDocument,
} from '../shared/types';

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function sendChatMessage(params: {
  message: string;
  history: ChatTurnInput[];
  language: LanguageCode;
  ocrData?: OcrExtractedData | null;
}): Promise<ChatApiResponse> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<ChatApiResponse>(response);
}

export async function scanDocumentOcr(params: {
  imageBase64: string;
  mimeType: string;
  language: LanguageCode;
}): Promise<{ extracted: OcrExtractedData }> {
  const response = await fetch('/api/ocr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<{ extracted: OcrExtractedData }>(response);
}

export async function requestTtsAudio(params: {
  text: string;
  language: LanguageCode;
  voiceName?: string;
}): Promise<{ audioBase64: string; mimeType: string; provider: string }> {
  const response = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<{ audioBase64: string; mimeType: string; provider: string }>(
    response
  );
}

export async function transcribeRecordedAudio(params: {
  audioBase64: string;
  mimeType: string;
  language: LanguageCode;
}): Promise<{ transcript: string; provider: string }> {
  const response = await fetch('/api/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow<{ transcript: string; provider: string }>(response);
}

export async function fetchSchemeCatalog(): Promise<{ schemes: SchemeDocument[] }> {
  const response = await fetch('/api/schemes');
  return parseJsonOrThrow<{ schemes: SchemeDocument[] }>(response);
}
