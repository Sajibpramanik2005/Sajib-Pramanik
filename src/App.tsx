import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Loader2,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ApplicationField,
  ChatMessage,
  LanguageCode,
  OcrExtractedData,
  SchemeDocument,
  SchemeMatch,
} from './shared/types';
import { UI_TRANSLATIONS } from './i18n/translations';
import {
  fetchSchemeCatalog,
  scanDocumentOcr,
  sendChatMessage,
} from './services/api';
import { Header, type ActiveTab } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { VoiceRecorderButton } from './components/VoiceRecorderButton';
import { ScenarioGrid } from './components/ScenarioGrid';
import { FrontPageSchemesSection } from './components/FrontPageSchemesSection';
import { SchemeResponseCard } from './components/SchemeResponseCard';
import { ApplicationPreviewCard } from './components/ApplicationPreviewCard';
import { OfflineChecklistPanel } from './components/OfflineChecklistPanel';
import { SchemesLibrary } from './components/SchemesLibrary';

const STORAGE_CHECKLIST_KEY = 'haqdar_offline_checklist_v1';
const STORAGE_DISTRICT_KEY = 'haqdar_district_note_v1';

const DEFAULT_FORM_FIELDS: ApplicationField[] = [
  { key: 'full_name', label: 'Applicant Full Name', value: '', required: true, missing: true },
  { key: 'guardian_name', label: 'Father / Husband Name', value: '', required: true, missing: true },
  { key: 'dob_or_age', label: 'Date of Birth / Age', value: '', required: true, missing: true },
  { key: 'gender', label: 'Gender', value: '', required: true, missing: true },
  { key: 'id_number', label: 'Aadhaar / Voter ID Number', value: '', required: true, missing: true },
  { key: 'address', label: 'Village / Block Address', value: '', required: true, missing: true },
  { key: 'district', label: 'District & State', value: '', required: true, missing: true },
];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function fileToBase64(file: File): Promise<{ base64: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      resolve({ base64, dataUrl });
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

function mergeOcrIntoFields(
  baseFields: ApplicationField[],
  ocr: OcrExtractedData | null
): ApplicationField[] {
  if (!ocr) return baseFields;
  const districtCombined = [ocr.district, ocr.state].filter(Boolean).join(', ');
  const valueMap: Record<string, string> = {
    full_name: ocr.full_name || '',
    guardian_name: ocr.guardian_name || '',
    dob_or_age: ocr.dob_or_age || '',
    gender: ocr.gender || '',
    id_number: ocr.id_number || ocr.id_number_masked || '',
    address: ocr.address || '',
    district: districtCombined,
    land_khatian_or_plot: ocr.land_khatian_or_plot || '',
    ration_category: ocr.ration_category || '',
  };

  return baseFields.map((field) => {
    const nextVal = field.value.trim() || valueMap[field.key] || '';
    return {
      ...field,
      value: nextVal,
      missing: field.required && !nextVal.trim(),
    };
  });
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('talk');
  const [desktopSidePanel, setDesktopSidePanel] = useState<'form' | 'checklist'>('form');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isScanningDoc, setIsScanningDoc] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [autoReadAnswers, setAutoReadAnswers] = useState(false);

  const [activeScheme, setActiveScheme] = useState<SchemeMatch | null>(null);
  const [ocrData, setOcrData] = useState<OcrExtractedData | null>(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);
  const [formFields, setFormFields] = useState<ApplicationField[]>(DEFAULT_FORM_FIELDS);

  const [schemesCatalog, setSchemesCatalog] = useState<SchemeDocument[]>([]);
  const [schemesLoading, setSchemesLoading] = useState(true);

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CHECKLIST_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [districtNote, setDistrictNote] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_DISTRICT_KEY) || '';
    } catch {
      return '';
    }
  });

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const quickScanInputRef = useRef<HTMLInputElement | null>(null);
  const t = UI_TRANSLATIONS[language];

  useEffect(() => {
    let active = true;
    fetchSchemeCatalog()
      .then((res) => {
        if (active) setSchemesCatalog(res.schemes);
      })
      .catch(() => {
        // Silent; chat RAG still works independently
      })
      .finally(() => {
        if (active) setSchemesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(checkedDocs));
    } catch {
      // ignore storage quota errors
    }
  }, [checkedDocs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DISTRICT_KEY, districtNote);
    } catch {
      // ignore
    }
  }, [districtNote]);

  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isThinking]);

  const handleSendQuery = useCallback(
    async (rawText: string, overrideOcr?: OcrExtractedData | null, previewImg?: string | null) => {
      const trimmed = rawText.trim();
      if (!trimmed || isThinking) return;

      setErrorBanner('');
      setActiveTab('talk');

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: formatTimeNow(),
        language,
        attachedDocPreview: previewImg ?? null,
      };

      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      setMessages((prev) => [...prev, userMsg]);
      setInputText('');
      setLiveTranscript('');
      setIsThinking(true);

      try {
        const effectiveOcr = overrideOcr !== undefined ? overrideOcr : ocrData;
        const result = await sendChatMessage({
          message: trimmed,
          history: historyPayload,
          language,
          ocrData: effectiveOcr,
        });

        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: result.spoken_reply,
          timestamp: formatTimeNow(),
          language,
          schemeMatch: result.scheme_match,
          urgentLegalDistress: result.urgent_legal_distress,
          urgentHelplines: result.urgent_helplines,
          retrievedSources: result.retrieved_sources,
          antiBribeReminder: result.anti_bribe_reminder,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        if (result.scheme_match) {
          setActiveScheme(result.scheme_match);
          if (result.scheme_match.application_template_fields?.length) {
            setFormFields((prevFields) => {
              const prevValueMap = new Map(prevFields.map((f) => [f.key, f.value]));
              const nextBase = result.scheme_match!.application_template_fields.map((f) => {
                const kept = f.value?.trim() || prevValueMap.get(f.key) || '';
                return {
                  ...f,
                  value: kept,
                  missing: f.required && !kept.trim(),
                };
              });
              return mergeOcrIntoFields(nextBase, effectiveOcr);
            });
          }
        }
      } catch (err) {
        setErrorBanner(
          err instanceof Error
            ? err.message
            : 'Unable to reach HaqDar right now. Please try again.'
        );
      } finally {
        setIsThinking(false);
      }
    },
    [isThinking, language, messages, ocrData]
  );

  const handleDocumentUpload = useCallback(
    async (file: File) => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setErrorBanner('Please upload a JPG, PNG, or WebP photo of your ID or land record.');
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        setErrorBanner('Photo is larger than 8 MB. Please choose a smaller image.');
        return;
      }

      setErrorBanner('');
      setIsScanningDoc(true);
      try {
        const { base64, dataUrl } = await fileToBase64(file);
        setDocPreviewUrl(dataUrl);

        const { extracted } = await scanDocumentOcr({
          imageBase64: base64,
          mimeType: file.type,
          language,
        });

        setOcrData(extracted);
        setFormFields((prev) => mergeOcrIntoFields(prev, extracted));
        setDesktopSidePanel('form');

        const confirmPromptByLang: Record<LanguageCode, string> = {
          en: `I just uploaded my ${extracted.document_type}. Please read back the extracted details for confirmation and map them to my application form.`,
          bn: `আমি আমার ${extracted.document_type} আপলোড করেছি। অনুগ্রহ করে তথ্যগুলো পড়ে যাচাই করুন এবং আবেদন ফর্মে বসিয়ে দিন।`,
          hi: `मैंने अपना ${extracted.document_type} अपलोड किया है। कृपया निकाली गई जानकारी पढ़कर सत्यापित करें और आवेदन फॉर्म में भर दें।`,
          ta: `என் ${extracted.document_type} ஆவணத்தைப் பதிவேற்றியுள்ளேன். எடுக்கப்பட்ட விவரங்களைப் படித்து சரிபார்த்து விண்ணப்பப் படிவத்தில் நிரப்பவும்.`,
        };

        await handleSendQuery(confirmPromptByLang[language], extracted, dataUrl);
      } catch (err) {
        setErrorBanner(
          err instanceof Error
            ? err.message
            : 'Could not scan the uploaded document. Please try a clearer photo.'
        );
      } finally {
        setIsScanningDoc(false);
      }
    },
    [handleSendQuery, language]
  );

  const handleQuickFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleDocumentUpload(file);
    }
    e.target.value = '';
  };

  const handleFieldChange = (key: string, value: string) => {
    setFormFields((prev) =>
      prev.map((f) =>
        f.key === key ? { ...f, value, missing: f.required && !value.trim() } : f
      )
    );
  };

  const handleToggleDoc = (docLabel: string) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [docLabel]: !prev[docLabel],
    }));
  };

  const handleResetConversation = () => {
    setMessages([]);
    setActiveScheme(null);
    setErrorBanner('');
    setLiveTranscript('');
    setInputText('');
  };

  const handleAskAboutSchemeFromLibrary = (scheme: SchemeDocument) => {
    const prompts: Record<LanguageCode, string> = {
      en: `Tell me if I am eligible for ${scheme.scheme_name} and what documents I need.`,
      bn: `আমি কি ${scheme.short_title.bn} প্রকল্পের জন্য যোগ্য? কী কী নথি লাগবে জানাবেন?`,
      hi: `क्या मैं ${scheme.short_title.hi} के लिए पात्र हूँ और मुझे कौन से दस्तावेज़ चाहिए?`,
      ta: `${scheme.short_title.ta} திட்டத்திற்கு நான் தகுதியானவனா? என்ன ஆவணங்கள் தேவை?`,
    };
    setActiveTab('talk');
    void handleSendQuery(prompts[language]);
  };

  const handleSelectSchemeForChecklist = (scheme: SchemeDocument) => {
    const match: SchemeMatch = {
      scheme_id: scheme.id,
      scheme_name: scheme.scheme_name,
      department: scheme.department,
      eligibility_status: 'Needs Info',
      benefit_summary: scheme.benefit_summary,
      where_to_go: scheme.where_to_go,
      nearest_office_hint: scheme.nearest_office_hint,
      required_documents: scheme.required_documents,
      official_source_citation: scheme.official_source_citation,
      document_date: scheme.document_date,
      missing_info_questions: [],
      application_template_fields: scheme.template_fields.map((f) => ({
        ...f,
        value: '',
        missing: f.required,
      })),
    };
    setActiveScheme(match);
    setFormFields((prev) =>
      mergeOcrIntoFields(
        match.application_template_fields.map((f) => {
          const existing = prev.find((p) => p.key === f.key)?.value || '';
          return { ...f, value: existing, missing: f.required && !existing.trim() };
        }),
        ocrData
      )
    );
    setActiveTab('checklist');
  };

  const isConversationStarted = messages.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#132043]">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasActiveForm={Boolean(ocrData || activeScheme)}
      />

      {/* Hidden quick document upload input shared across chat buttons */}
      <input
        ref={quickScanInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleQuickFileChange}
        className="sr-only"
        aria-label={t.scanIdLabel}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 lg:pb-12">
        {/* Global Error Banner */}
        {errorBanner && (
          <div
            role="alert"
            className="mb-5 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-xl px-4 py-3.5 flex items-start justify-between gap-3 text-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed font-medium">{errorBanner}</p>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="text-xs font-bold underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: VOICE ASSISTANT (HOME SCREEN -> CONVERSATION WORKSPACE) */}
        {activeTab === 'talk' && (
          <>
            {!isConversationStarted ? (
              <div className="space-y-10 sm:space-y-12">
                {/* Hero Focal Anchor: Voice-First Mic + Clean Text/Scan Entry */}
                <section className="bg-white border border-[#DCE1EB] rounded-3xl px-5 py-8 sm:px-10 sm:py-11 shadow-xs">
                  <div className="max-w-2xl mx-auto text-center space-y-6">
                    <div className="space-y-3">
                      <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-display font-bold text-[#132043] tracking-tight leading-[1.15]">
                        {t.heroTitle}
                      </h1>
                      <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl mx-auto">
                        {t.heroSubtitle}
                      </p>
                    </div>

                    {/* Dominant Visual Anchor: Pulsing Microphone CTA */}
                    <div className="pt-2">
                      <VoiceRecorderButton
                        language={language}
                        variant="hero"
                        disabled={isThinking || isScanningDoc}
                        onTranscriptReady={(text) => void handleSendQuery(text)}
                        onLiveTranscriptChange={setLiveTranscript}
                        onVoiceError={setErrorBanner}
                      />
                    </div>

                    {/* Secondary Text + Scan ID Bar for silent / noisy environments */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleSendQuery(inputText);
                      }}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 max-w-xl mx-auto"
                    >
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={t.typePlaceholder}
                        disabled={isThinking || isScanningDoc}
                        className="flex-1 min-h-[50px] px-4 rounded-2xl border border-[#CBD5E1] bg-[#FAF9F6] text-base text-[#132043] placeholder:text-[#64748B]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isThinking || isScanningDoc}
                          onClick={() => quickScanInputRef.current?.click()}
                          className="flex-1 sm:flex-none min-h-[50px] px-4 rounded-2xl border border-[#CBD5E1] bg-white hover:border-[#132043] text-[#132043] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                        >
                          {isScanningDoc ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Camera className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                          )}
                          <span>{t.scanIdLabel}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={!inputText.trim() || isThinking}
                          aria-label={t.sendLabel}
                          className="min-h-[50px] min-w-[52px] px-4 rounded-2xl bg-[#132043] hover:bg-[#1E3266] text-white font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </form>

                    {/* Grounded Civic Trust Line (Zero-Pill Unboxed Metadata) */}
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#475569]">
                      <span className="inline-flex items-center gap-1.5 text-[#065F46] font-medium">
                        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {t.privacyNote}
                      </span>
                      <span aria-hidden="true" className="hidden sm:inline">
                        ·
                      </span>
                      <a
                        href="tel:15100"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#132043] hover:text-[#C2410C] transition-colors"
                      >
                        <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>NALSA Free Legal Aid:</span>
                        <span className="font-mono-tabular font-bold">15100</span>
                      </a>
                    </div>
                  </div>
                </section>

                {/* 4 Visual Scenario Cards */}
                <ScenarioGrid
                  language={language}
                  disabled={isThinking || isScanningDoc}
                  onSelectScenario={(prompt) => void handleSendQuery(prompt)}
                />

                {/* All 12 Popular Government Schemes & Legal Rights directly on the Front Page */}
                <FrontPageSchemesSection
                  language={language}
                  schemes={schemesCatalog}
                  loading={schemesLoading}
                  onAskAboutScheme={handleAskAboutSchemeFromLibrary}
                  onSelectForChecklist={handleSelectSchemeForChecklist}
                  onViewAllSchemes={() => setActiveTab('schemes')}
                />
              </div>
            ) : (
              /* Active 2-Column Responsive Workspace on Desktop, Focused Thread on Mobile */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Voice Conversation Thread + Input Dock */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  {/* Compact Conversation Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetConversation}
                        className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#DCE1EB] hover:border-[#132043] text-xs sm:text-sm font-semibold text-[#132043] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>{t.newConversation}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAutoReadAnswers((v) => !v)}
                        aria-pressed={autoReadAnswers}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                          autoReadAnswers
                            ? 'bg-[#132043] border-[#132043] text-white'
                            : 'bg-white border-[#DCE1EB] text-[#334155] hover:border-[#132043]'
                        }`}
                      >
                        {autoReadAnswers ? (
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <VolumeX className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{t.autoReadLabel}</span>
                      </button>
                    </div>

                    <a
                      href="tel:15100"
                      className="min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] flex items-center gap-1.5 transition-colors"
                    >
                      <PhoneCall className="w-4 h-4" aria-hidden="true" />
                      <span>DLSA</span>
                      <span className="font-mono-tabular font-bold">15100</span>
                    </a>
                  </div>

                  {/* Messages Feed */}
                  <div className="space-y-4">
                    {messages.map((msg, idx) => {
                      const isLatestAssistant =
                        msg.role === 'assistant' && idx === messages.length - 1;

                      if (msg.role === 'user') {
                        return (
                          <div key={msg.id} className="flex justify-end">
                            <div className="max-w-[88%] bg-[#132043] text-white rounded-2xl rounded-tr-sm px-4 py-3.5 space-y-2.5">
                              {msg.attachedDocPreview && (
                                <img
                                  src={msg.attachedDocPreview}
                                  alt="Uploaded citizen document"
                                  className="w-36 h-24 object-cover rounded-lg border border-white/20"
                                />
                              )}
                              <p className="text-base leading-relaxed">{msg.text}</p>
                              <div className="text-[11px] font-mono-tabular text-slate-300 text-right">
                                {msg.timestamp}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <SchemeResponseCard
                          key={msg.id}
                          message={msg}
                          language={language}
                          autoPlayAudio={autoReadAnswers && isLatestAssistant}
                          onTriggerScanId={() => quickScanInputRef.current?.click()}
                          onOpenChecklist={() => {
                            setDesktopSidePanel('checklist');
                            if (window.innerWidth < 1024) setActiveTab('checklist');
                          }}
                          onOpenForm={() => {
                            setDesktopSidePanel('form');
                            if (window.innerWidth < 1024) setActiveTab('form');
                          }}
                        />
                      );
                    })}

                    {(isThinking || isScanningDoc) && (
                      <div className="bg-white border border-[#DCE1EB] rounded-2xl p-5 flex items-center gap-3 text-sm font-semibold text-[#132043]">
                        <Loader2 className="w-5 h-5 animate-spin text-[#C2410C]" aria-hidden="true" />
                        <span>
                          {isScanningDoc ? t.scanningDocLabel : t.transcribingAudio}
                        </span>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* Live Native-Script Transcript Preview while speaking in Chat */}
                  {liveTranscript && (
                    <div className="bg-[#FFF7ED] border border-[#FDBA74] rounded-xl px-4 py-2.5 text-sm font-medium text-[#9A3412]">
                      “{liveTranscript}”
                    </div>
                  )}

                  {/* Sticky-Feeling Voice + Text + Scan ID Input Dock */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSendQuery(inputText);
                    }}
                    className="sticky bottom-16 lg:bottom-4 z-20 bg-white/95 backdrop-blur-md border border-[#CBD5E1] rounded-2xl p-2.5 shadow-md flex items-center gap-2"
                  >
                    <VoiceRecorderButton
                      language={language}
                      variant="compact"
                      disabled={isThinking || isScanningDoc}
                      onTranscriptReady={(text) => void handleSendQuery(text)}
                      onLiveTranscriptChange={setLiveTranscript}
                      onVoiceError={setErrorBanner}
                    />

                    <button
                      type="button"
                      disabled={isThinking || isScanningDoc}
                      onClick={() => quickScanInputRef.current?.click()}
                      aria-label={t.scanIdLabel}
                      title={t.scanIdLabel}
                      className="min-h-[48px] min-w-[48px] px-3 rounded-xl bg-[#F1F3F8] hover:bg-[#E2E7F0] text-[#132043] flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isScanningDoc ? (
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Camera className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>

                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={t.typePlaceholder}
                      disabled={isThinking || isScanningDoc}
                      className="flex-1 min-w-0 min-h-[48px] px-3 rounded-xl bg-[#FAF9F6] border border-[#E2E8F0] text-sm sm:text-base text-[#132043] placeholder:text-[#64748B]"
                    />

                    <button
                      type="submit"
                      disabled={!inputText.trim() || isThinking}
                      aria-label={t.sendLabel}
                      className="min-h-[48px] min-w-[48px] px-3.5 rounded-xl bg-[#132043] hover:bg-[#1E3266] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:opacity-40"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                </div>

                {/* Right Column (Desktop): Live OCR Application Preview + Offline Checklist */}
                <aside className="hidden lg:block lg:col-span-5 sticky top-20 space-y-4">
                  <div
                    role="tablist"
                    aria-label="Workspace Tools"
                    className="grid grid-cols-2 gap-1 p-1 bg-[#EDEFF5] rounded-xl"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={desktopSidePanel === 'form'}
                      onClick={() => setDesktopSidePanel('form')}
                      className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        desktopSidePanel === 'form'
                          ? 'bg-white text-[#132043] shadow-xs'
                          : 'text-[#475569] hover:text-[#132043]'
                      }`}
                    >
                      {t.ocrCardTitle}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={desktopSidePanel === 'checklist'}
                      onClick={() => setDesktopSidePanel('checklist')}
                      className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        desktopSidePanel === 'checklist'
                          ? 'bg-white text-[#132043] shadow-xs'
                          : 'text-[#475569] hover:text-[#132043]'
                      }`}
                    >
                      {t.navChecklist}
                    </button>
                  </div>

                  {desktopSidePanel === 'form' ? (
                    <ApplicationPreviewCard
                      language={language}
                      schemeMatch={activeScheme}
                      ocrData={ocrData}
                      docPreviewUrl={docPreviewUrl}
                      fields={formFields}
                      districtNote={districtNote}
                      isScanning={isScanningDoc}
                      onFieldChange={handleFieldChange}
                      onUploadFile={(file) => void handleDocumentUpload(file)}
                    />
                  ) : (
                    <OfflineChecklistPanel
                      language={language}
                      schemeMatch={activeScheme}
                      checkedDocs={checkedDocs}
                      districtNote={districtNote}
                      onToggleDoc={handleToggleDoc}
                      onDistrictNoteChange={setDistrictNote}
                      onBrowseSchemes={() => setActiveTab('schemes')}
                    />
                  )}
                </aside>
              </div>
            )}
          </>
        )}

        {/* TAB 2: DEDICATED OCR & APPLICATION PREVIEW VIEW */}
        {activeTab === 'form' && (
          <div className="max-w-3xl mx-auto">
            <ApplicationPreviewCard
              language={language}
              schemeMatch={activeScheme}
              ocrData={ocrData}
              docPreviewUrl={docPreviewUrl}
              fields={formFields}
              districtNote={districtNote}
              isScanning={isScanningDoc}
              onFieldChange={handleFieldChange}
              onUploadFile={(file) => void handleDocumentUpload(file)}
            />
          </div>
        )}

        {/* TAB 3: DEDICATED OFFLINE CHECKLIST VIEW */}
        {activeTab === 'checklist' && (
          <div className="max-w-3xl mx-auto">
            <OfflineChecklistPanel
              language={language}
              schemeMatch={activeScheme}
              checkedDocs={checkedDocs}
              districtNote={districtNote}
              onToggleDoc={handleToggleDoc}
              onDistrictNoteChange={setDistrictNote}
              onBrowseSchemes={() => setActiveTab('schemes')}
            />
          </div>
        )}

        {/* TAB 4: VERIFIED SCHEMES & LEGAL AID LIBRARY */}
        {activeTab === 'schemes' && (
          <SchemesLibrary
            language={language}
            schemes={schemesCatalog}
            loading={schemesLoading}
            onAskAboutScheme={handleAskAboutSchemeFromLibrary}
            onSelectForChecklist={handleSelectSchemeForChecklist}
          />
        )}
      </main>

      <MobileBottomNav
        language={language}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasActiveForm={Boolean(ocrData || activeScheme)}
      />
    </div>
  );
}
