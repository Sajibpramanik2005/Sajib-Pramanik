export type LanguageCode = 'en' | 'bn' | 'hi' | 'ta';

export type EligibilityStatus = 'Eligible' | 'Needs Info' | 'Not Eligible';

export interface ApplicationField {
  key: string;
  label: string;
  value: string;
  required: boolean;
  missing: boolean;
}

export interface UrgentHelpline {
  name: string;
  number: string;
  note: string;
}

export interface SchemeMatch {
  scheme_id: string;
  scheme_name: string;
  department: string;
  eligibility_status: EligibilityStatus;
  benefit_summary: string;
  where_to_go: string;
  nearest_office_hint: string;
  required_documents: string[];
  official_source_citation: string;
  document_date: string;
  missing_info_questions: string[];
  application_template_fields: ApplicationField[];
}

export interface RetrievedSource {
  id: string;
  scheme_name: string;
  department: string;
  document_date: string;
  circular_ref: string;
  score: number;
}

export interface OcrExtractedData {
  document_type: string;
  full_name: string;
  guardian_name: string;
  dob_or_age: string;
  gender: string;
  address: string;
  district: string;
  state: string;
  id_number: string;
  id_number_masked: string;
  land_khatian_or_plot?: string;
  ration_category?: string;
  confidence_note: string;
  missing_fields: string[];
}

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatApiResponse {
  spoken_reply: string;
  detected_language: string;
  urgent_legal_distress: boolean;
  urgent_helplines: UrgentHelpline[];
  scheme_match: SchemeMatch | null;
  retrieved_sources: RetrievedSource[];
  anti_bribe_reminder: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language: LanguageCode;
  schemeMatch?: SchemeMatch | null;
  urgentLegalDistress?: boolean;
  urgentHelplines?: UrgentHelpline[];
  retrievedSources?: RetrievedSource[];
  antiBribeReminder?: string;
  ocrSummary?: OcrExtractedData | null;
  attachedDocPreview?: string | null;
}

export interface SchemeDocument {
  id: string;
  scheme_name: string;
  short_title: Record<LanguageCode, string>;
  category: 'crop' | 'medical' | 'pension' | 'legal' | 'women' | 'housing' | 'education';
  jurisdiction: string;
  department: string;
  document_date: string;
  circular_ref: string;
  official_source_citation: string;
  benefit_summary: string;
  eligibility_rules: string[];
  exclusions: string[];
  where_to_go: string;
  nearest_office_hint: string;
  helpline: string;
  required_documents: string[];
  template_fields: Array<{ key: string; label: string; required: boolean }>;
  keywords: string[];
  full_text: string;
}
