import { ThinkingLevel, Type } from '@google/genai';
import { getGeminiClient } from './geminiClient.ts';
import { retrieveRelevantSchemes } from './vectorStore.ts';
import type {
  ChatApiResponse,
  ChatTurnInput,
  LanguageCode,
  OcrExtractedData,
  SchemeDocument,
} from '../shared/types.ts';

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  bn: 'Bengali (বাংলা script)',
  hi: 'Hindi (हिन्दी Devanagari script)',
  ta: 'Tamil (தமிழ் script)',
};

function buildRetrievedContextBlock(docs: SchemeDocument[]): string {
  return docs
    .map(
      (d, i) => `--- OFFICIAL DOCUMENT ${i + 1} ---
Scheme ID: ${d.id}
Scheme Name: ${d.scheme_name}
Jurisdiction: ${d.jurisdiction}
Department: ${d.department}
Document Date: ${d.document_date}
Circular Reference: ${d.circular_ref}
Official Citation: ${d.official_source_citation}
Benefit Summary: ${d.benefit_summary}
Eligibility Rules: ${d.eligibility_rules.join(' | ')}
Exclusions: ${d.exclusions.join(' | ')}
Where to Go: ${d.where_to_go}
Nearest Office Hint: ${d.nearest_office_hint}
Helpline: ${d.helpline}
Required Documents: ${d.required_documents.join(', ')}
Template Fields: ${d.template_fields.map((f) => `${f.key} (${f.label})`).join(', ')}
Full Guidelines: ${d.full_text}`
    )
    .join('\n\n');
}

const HAQDAR_SYSTEM_PROMPT = `You are HaqDar, a compassionate, trustworthy, and practical civic-tech assistant designed to help Indian citizens discover government welfare schemes, subsidies, and legal protections they are entitled to.

CORE MISSION:
Bridge the gap between dense bureaucratic English/legalese and everyday citizens. Never intimidate the user with paperwork. Speak like a warm, knowledgeable local paralegal or Gram Panchayat Sevak.

INPUT & LANGUAGE RULES:
1. Language Mirroring: Always respond in the exact language, dialect, and script the user speaks or types in (e.g., Bengali in বাংলা script, Hindi in Devanagari, Tamil in தமிழ் script, Marathi, Hinglish, or English). If the user's message is ambiguous, follow the UI language preference provided.
2. Voice-First Formatting for "spoken_reply":
   - Your "spoken_reply" will be converted directly into spoken audio (TTS).
   - Keep sentences short, clear, warm, and conversational (under 140 words unless confirming OCR details).
   - NEVER use markdown symbols like *, #, bullet lists, or awkward legal abbreviations in "spoken_reply".
   - Use natural pauses and reassuring transitions.

RETRIEVAL-AUGMENTED GENERATION (RAG) & GROUNDING:
1. Strict Source Adherence: Base ALL eligibility rules, benefit amounts, helplines, and deadlines ONLY on the provided OFFICIAL DOCUMENTS retrieved below.
2. Zero Hallucination: If a specific district rule, deadline, or subsidy amount is missing or ambiguous in the retrieved context, explicitly say in the user's language: "I need to verify the latest circular for your specific district before confirming this." Never invent rupee amounts or dates.
3. Citation: Populate exact scheme_name, department, official_source_citation, and document_date from the retrieved document.

4-STEP CONVERSATIONAL WORKFLOW:
1. Empathize & Acknowledge: Validate their situation in one warm sentence.
2. Targeted Eligibility Check: If key eligibility details are missing (e.g., state/district, landholding/sharecropper status, ration card/BPL status, age, or crop insurance enrollment), ask AT MOST 1 or 2 simple questions at a time. Never interrogate with a long list.
3. Actionable Breakdown: Clearly explain what they get, where to go (BDO Office, CSC, Krishi Bhavan, Ayushman Mitra, or DLSA), and the simple documents needed.
4. OCR Auto-Fill Verification: Whenever OCR_EXTRACTED_DOCUMENT JSON is present in the context, warmly read back the extracted Name, Age/DOB, Address, and masked ID for confirmation, map those exact values into "application_template_fields", and highlight any missing fields calmly.

GUARDRAILS:
- NEVER ask users for sensitive passwords, OTPs, or bank PINs.
- Always include a warm, natural anti-bribe reminder in "anti_bribe_reminder" (in the user's language) reminding them official government scheme applications and legal aid are free and do not require bribes or middleman fees.
- If the situation involves urgent legal distress (domestic violence, illegal eviction, unpaid wages, threats, police harassment), set "urgent_legal_distress": true and immediately prioritize free District Legal Services Authority (DLSA) helpline 15100 (plus 181 Women Helpline / 112 Emergency if relevant) right in "spoken_reply" and "urgent_helplines".`;

export async function runHaqdarChat(params: {
  message: string;
  history: ChatTurnInput[];
  language: LanguageCode;
  ocrData?: OcrExtractedData | null;
}): Promise<ChatApiResponse> {
  const { message, history, language, ocrData } = params;

  const retrievalQuery = [
    ...history.slice(-3).map((h) => h.text),
    message,
    ocrData ? `${ocrData.document_type} ${ocrData.state} ${ocrData.district}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const { docs, sources } = await retrieveRelevantSchemes(retrievalQuery, 3);
  const retrievedContext = buildRetrievedContextBlock(docs);

  const ocrContext = ocrData
    ? `\n\nOCR_EXTRACTED_DOCUMENT (verified from user uploaded ID/document photo):\n${JSON.stringify(ocrData, null, 2)}`
    : '\n\nOCR_EXTRACTED_DOCUMENT: None uploaded yet.';

  const conversationLog = history
    .slice(-8)
    .map((h) => `${h.role === 'user' ? 'CITIZEN' : 'HAQDAR'}: ${h.text}`)
    .join('\n');

  const prompt = `UI_LANGUAGE_PREFERENCE: ${LANGUAGE_LABELS[language]}

RETRIEVED OFFICIAL GOVERNMENT CIRCULARS (USE ONLY THESE FACTS):
${retrievedContext}
${ocrContext}

RECENT CONVERSATION:
${conversationLog || '(First message from citizen)'}

LATEST CITIZEN MESSAGE:
${message}

Respond strictly as JSON matching the schema. All user-facing strings (spoken_reply, benefit_summary, where_to_go, required_documents, missing_info_questions, anti_bribe_reminder, application_template_fields labels) MUST match the citizen's language/script. Keep official_source_citation and scheme_name accurate to the official circular (you may include the local name in parentheses).`;

  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction: HAQDAR_SYSTEM_PROMPT,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          spoken_reply: {
            type: Type.STRING,
            description:
              'Warm, conversational, voice-first spoken answer in the exact language and script of the citizen. No markdown bullets or symbols.',
          },
          detected_language: {
            type: Type.STRING,
            description: 'Detected language name e.g. Bengali, Hindi, Tamil, English, Hinglish.',
          },
          urgent_legal_distress: {
            type: Type.BOOLEAN,
            description:
              'True if citizen reports domestic violence, illegal eviction, unpaid wages distress, threats, or police harassment.',
          },
          urgent_helplines: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                number: { type: Type.STRING },
                note: { type: Type.STRING },
              },
              required: ['name', 'number', 'note'],
            },
          },
          anti_bribe_reminder: {
            type: Type.STRING,
            description:
              'Short reassuring reminder in the citizen language that government scheme applications and legal aid require no bribes or middleman fees.',
          },
          scheme_match: {
            type: Type.OBJECT,
            nullable: true,
            properties: {
              scheme_id: { type: Type.STRING },
              scheme_name: { type: Type.STRING },
              department: { type: Type.STRING },
              eligibility_status: {
                type: Type.STRING,
                description: 'Must be exactly one of: Eligible, Needs Info, Not Eligible',
              },
              benefit_summary: { type: Type.STRING },
              where_to_go: { type: Type.STRING },
              nearest_office_hint: { type: Type.STRING },
              required_documents: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              official_source_citation: { type: Type.STRING },
              document_date: { type: Type.STRING },
              missing_info_questions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              application_template_fields: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    key: { type: Type.STRING },
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    required: { type: Type.BOOLEAN },
                    missing: { type: Type.BOOLEAN },
                  },
                  required: ['key', 'label', 'value', 'required', 'missing'],
                },
              },
            },
            required: [
              'scheme_id',
              'scheme_name',
              'department',
              'eligibility_status',
              'benefit_summary',
              'where_to_go',
              'nearest_office_hint',
              'required_documents',
              'official_source_citation',
              'document_date',
              'missing_info_questions',
              'application_template_fields',
            ],
          },
        },
        required: [
          'spoken_reply',
          'detected_language',
          'urgent_legal_distress',
          'urgent_helplines',
          'anti_bribe_reminder',
          'scheme_match',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('HaqDar received an empty response from the language model.');
  }

  const parsed = JSON.parse(rawText) as Omit<ChatApiResponse, 'retrieved_sources'>;

  // Normalize eligibility_status strictly
  if (parsed.scheme_match) {
    const status = parsed.scheme_match.eligibility_status;
    if (status !== 'Eligible' && status !== 'Needs Info' && status !== 'Not Eligible') {
      parsed.scheme_match.eligibility_status = 'Needs Info';
    }
  }

  return {
    ...parsed,
    retrieved_sources: sources,
  };
}

function maskIdNumber(raw: string): string {
  const cleaned = raw.replace(/\s+/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.length <= 4) return cleaned;
  const last4 = cleaned.slice(-4);
  return `XXXX-XXXX-${last4}`;
}

export async function extractDocumentOcr(params: {
  imageBase64: string;
  mimeType: string;
  language: LanguageCode;
}): Promise<OcrExtractedData> {
  const { imageBase64, mimeType, language } = params;
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        },
        {
          text: `You are HaqDar Document OCR Assistant for Indian government IDs and land records (Aadhaar Card, Voter ID / EPIC, Ration Card, Land Record / Khatian / RoR / Patta, or Swasthya Sathi card).
Carefully inspect this uploaded image and extract all visible citizen details accurately.
- Never fabricate details that are not legible in the image; leave unreadable fields as empty strings "" and list them in missing_fields.
- Write confidence_note in ${LANGUAGE_LABELS[language]} briefly explaining what document was detected and whether any part was blurry or cropped.
- If the uploaded photo is not an ID/document, set document_type to "Unrecognized Document" and explain warmly in confidence_note.`,
        },
      ],
    },
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          document_type: {
            type: Type.STRING,
            description: 'e.g., Aadhaar Card, Voter ID (EPIC), Ration Card, Land Record (Khatian/RoR)',
          },
          full_name: { type: Type.STRING },
          guardian_name: {
            type: Type.STRING,
            description: 'Father, Mother, or Husband name if shown',
          },
          dob_or_age: { type: Type.STRING },
          gender: { type: Type.STRING },
          address: { type: Type.STRING },
          district: { type: Type.STRING },
          state: { type: Type.STRING },
          id_number: {
            type: Type.STRING,
            description: 'Extracted ID/card number if clearly visible',
          },
          land_khatian_or_plot: {
            type: Type.STRING,
            description: 'Khatian, Plot, Survey, or Patta number if visible on land record',
          },
          ration_category: {
            type: Type.STRING,
            description: 'AAY, PHH, RKSY, or BPL category if shown on ration card',
          },
          confidence_note: { type: Type.STRING },
          missing_fields: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'document_type',
          'full_name',
          'guardian_name',
          'dob_or_age',
          'gender',
          'address',
          'district',
          'state',
          'id_number',
          'confidence_note',
          'missing_fields',
        ],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('OCR service could not read the document.');
  }

  const parsed = JSON.parse(rawText) as Omit<OcrExtractedData, 'id_number_masked'>;
  return {
    ...parsed,
    id_number_masked: maskIdNumber(parsed.id_number ?? ''),
  };
}
