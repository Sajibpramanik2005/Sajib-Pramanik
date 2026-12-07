import {
  AlertTriangle,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  HelpCircle,
  PhoneCall,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ChatMessage, EligibilityStatus, LanguageCode } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { AudioAnswerPlayer } from './AudioAnswerPlayer';

interface SchemeResponseCardProps {
  message: ChatMessage;
  language: LanguageCode;
  autoPlayAudio?: boolean;
  onTriggerScanId: () => void;
  onOpenChecklist: () => void;
  onOpenForm: () => void;
}

function getEligibilityMeta(status: EligibilityStatus, lang: LanguageCode) {
  const t = UI_TRANSLATIONS[lang];
  if (status === 'Eligible') {
    return {
      label: t.statusEligible,
      textClass: 'text-[#065F46]',
      Icon: CheckCircle2,
    };
  }
  if (status === 'Not Eligible') {
    return {
      label: t.statusNotEligible,
      textClass: 'text-[#991B1B]',
      Icon: XCircle,
    };
  }
  return {
    label: t.statusNeedsInfo,
    textClass: 'text-[#9A3412]',
    Icon: HelpCircle,
  };
}

export function SchemeResponseCard({
  message,
  language,
  autoPlayAudio = false,
  onTriggerScanId,
  onOpenChecklist,
  onOpenForm,
}: SchemeResponseCardProps) {
  const t = UI_TRANSLATIONS[language];
  const scheme = message.schemeMatch;
  const helplines = message.urgentHelplines ?? [];
  const eligibilityMeta = scheme
    ? getEligibilityMeta(scheme.eligibility_status, language)
    : null;

  return (
    <article className="bg-white border border-[#DCE1EB] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
      {/* Urgent Legal Aid Escalation Block */}
      {message.urgentLegalDistress && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm sm:text-base font-display font-bold text-[#991B1B]">
                {t.urgentHelpTitle}
              </h3>
              <p className="text-sm text-[#7F1D1D] mt-0.5 leading-relaxed">
                {t.urgentHelpSubtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(helplines.length > 0
              ? helplines
              : [
                  {
                    name: 'NALSA / DLSA Free Legal Aid',
                    number: '15100',
                    note: '24x7 Toll-Free Free Lawyer',
                  },
                  {
                    name: 'Emergency Assistance',
                    number: '112',
                    note: 'Police & Immediate Safety',
                  },
                ]
            ).map((h) => (
              <a
                key={`${h.name}-${h.number}`}
                href={`tel:${h.number.replace(/[^0-9+]/g, '')}`}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-red-100 truncate">
                    {h.name}
                  </div>
                  <div className="text-base font-mono-tabular font-bold">
                    {h.number}
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  {t.callNow}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Conversational Voice-First Spoken Reply */}
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-2">
          <span className="font-semibold text-[#132043]">HaqDar</span>
          <span className="font-mono-tabular">{message.timestamp}</span>
        </div>

        <p className="text-base sm:text-[17px] text-[#132043] leading-[1.7] whitespace-pre-line">
          {message.text}
        </p>

        <AudioAnswerPlayer
          text={message.text}
          language={language}
          autoPlay={autoPlayAudio}
        />
      </div>

      {/* Structured RAG Scheme Breakdown */}
      {scheme && eligibilityMeta && (
        <div className="pt-4 border-t border-[#E6EAF2] space-y-4">
          <div>
            <h3 className="text-lg font-display font-bold text-[#132043] leading-snug">
              {scheme.scheme_name}
            </h3>

            {/* Unboxed Clean Metadata Line (Zero-Pill Discipline) */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#475569]">
              <span
                className={`inline-flex items-center gap-1 font-bold ${eligibilityMeta.textClass}`}
              >
                <eligibilityMeta.Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {eligibilityMeta.label}
              </span>
              <span aria-hidden="true">·</span>
              <span>{scheme.department}</span>
              {scheme.document_date && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {t.documentDateLabel}: {scheme.document_date}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* 3-Part Actionable Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#FAF9F6] border border-[#E6EAF2] rounded-xl p-4">
              <div className="text-xs font-bold text-[#475569] mb-1">
                {t.whatYouGet}
              </div>
              <p className="text-sm text-[#132043] leading-relaxed">
                {scheme.benefit_summary}
              </p>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E6EAF2] rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#475569] mb-1">
                <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.whereToGo}</span>
              </div>
              <p className="text-sm text-[#132043] leading-relaxed">
                {scheme.where_to_go}
              </p>
            </div>
          </div>

          {/* Required Documents */}
          {scheme.required_documents.length > 0 && (
            <div>
              <div className="text-xs font-bold text-[#475569] mb-2">
                {t.documentsNeeded}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {scheme.required_documents.map((docItem) => (
                  <li
                    key={docItem}
                    className="flex items-start gap-2 text-sm text-[#1E293B] bg-[#FAF9F6] border border-[#E6EAF2] rounded-xl px-3 py-2.5"
                  >
                    <FileCheck2
                      className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Grounded Official Citation */}
          <p className="text-xs text-[#64748B] leading-relaxed">
            <span className="font-semibold text-[#334155]">
              {t.officialSourceLabel}:
            </span>{' '}
            {scheme.official_source_citation}
          </p>

          {/* Direct Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onTriggerScanId}
              className="min-h-[48px] px-4 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.scanIdLabel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenForm}
              className="min-h-[48px] px-4 rounded-xl bg-[#F1F3F8] hover:bg-[#E2E7F0] text-[#132043] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.navForm}</span>
            </button>

            <button
              type="button"
              onClick={onOpenChecklist}
              className="min-h-[48px] px-4 rounded-xl bg-[#F1F3F8] hover:bg-[#E2E7F0] text-[#132043] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.navChecklist}</span>
            </button>
          </div>
        </div>
      )}

      {/* Anti-Bribe & Privacy Guardrail Note */}
      <div className="flex items-start gap-2 pt-3 border-t border-[#F1F3F8] text-xs text-[#065F46]">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          {message.antiBribeReminder || t.antiBribeDefault}
        </p>
      </div>
    </article>
  );
}
