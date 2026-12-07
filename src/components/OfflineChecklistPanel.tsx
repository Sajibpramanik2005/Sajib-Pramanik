import { useState } from 'react';
import {
  Building2,
  Check,
  CheckSquare,
  Copy,
  Download,
  MessageCircle,
  Square,
} from 'lucide-react';
import type { LanguageCode, SchemeMatch } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  buildWhatsAppSummaryText,
  generateOfflineChecklistPdf,
} from '../utils/pdfGenerator';

interface OfflineChecklistPanelProps {
  language: LanguageCode;
  schemeMatch: SchemeMatch | null;
  checkedDocs: Record<string, boolean>;
  districtNote: string;
  onToggleDoc: (docLabel: string) => void;
  onDistrictNoteChange: (val: string) => void;
  onBrowseSchemes: () => void;
}

export function OfflineChecklistPanel({
  language,
  schemeMatch,
  checkedDocs,
  districtNote,
  onToggleDoc,
  onDistrictNoteChange,
  onBrowseSchemes,
}: OfflineChecklistPanelProps) {
  const t = UI_TRANSLATIONS[language];
  const [copied, setCopied] = useState(false);

  if (!schemeMatch) {
    return (
      <section className="bg-white border border-[#DCE1EB] rounded-2xl p-6 text-center space-y-4">
        <h2 className="text-lg font-display font-bold text-[#132043]">
          {t.checklistTitle}
        </h2>
        <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
          {t.checklistEmpty}
        </p>
        <button
          type="button"
          onClick={onBrowseSchemes}
          className="min-h-[48px] px-5 rounded-xl bg-[#132043] hover:bg-[#1E3266] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {t.navSchemes}
        </button>
      </section>
    );
  }

  const docs = schemeMatch.required_documents;
  const readyCount = docs.filter((d) => Boolean(checkedDocs[d])).length;

  const summaryText = buildWhatsAppSummaryText({
    schemeName: schemeMatch.scheme_name,
    benefitSummary: schemeMatch.benefit_summary,
    office: schemeMatch.where_to_go,
    districtNote,
    documents: docs,
    checkedMap: checkedDocs,
    citation: `${schemeMatch.official_source_citation} (${schemeMatch.document_date})`,
  });

  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadChecklistPdf = () => {
    generateOfflineChecklistPdf({
      schemeName: schemeMatch.scheme_name,
      office: schemeMatch.where_to_go,
      districtNote,
      documents: docs,
      checkedMap: checkedDocs,
      citation: `${schemeMatch.official_source_citation} (${schemeMatch.document_date})`,
    });
  };

  return (
    <section
      aria-labelledby="checklist-heading"
      className="bg-white border border-[#DCE1EB] rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="checklist-heading"
            className="text-lg font-display font-bold text-[#132043]"
          >
            {t.checklistTitle}
          </h2>
          <span className="text-sm font-mono-tabular font-semibold text-[#047857]">
            {readyCount}/{docs.length} {t.readyCountLabel}
          </span>
        </div>
        <p className="text-sm text-[#475569] mt-1">{schemeMatch.scheme_name}</p>
      </div>

      {/* Nearest Government Office Block */}
      <div className="bg-[#FAF9F6] border border-[#E6EAF2] rounded-xl p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <Building2
            className="w-5 h-5 text-[#132043] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <div className="text-xs font-bold text-[#475569]">
              {t.nearestOfficeLabel}
            </div>
            <p className="text-sm font-medium text-[#132043] mt-0.5 leading-relaxed">
              {schemeMatch.where_to_go}
            </p>
          </div>
        </div>

        <input
          type="text"
          value={districtNote}
          onChange={(e) => onDistrictNoteChange(e.target.value)}
          placeholder={t.districtPlaceholder}
          aria-label={t.districtPlaceholder}
          className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#132043] placeholder:text-[#64748B]"
        />
      </div>

      {/* Interactive Large-Hitbox Document Checkboxes */}
      <div className="space-y-2.5">
        {docs.map((docLabel) => {
          const checked = Boolean(checkedDocs[docLabel]);
          return (
            <button
              key={docLabel}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onToggleDoc(docLabel)}
              className={`w-full min-h-[52px] px-4 py-3 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                checked
                  ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]'
                  : 'bg-white border-[#DCE1EB] hover:border-[#132043] text-[#132043]'
              }`}
            >
              {checked ? (
                <CheckSquare
                  className="w-5 h-5 text-[#047857] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <Square
                  className="w-5 h-5 text-[#64748B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <span
                className={`text-sm sm:text-base leading-snug ${
                  checked ? 'line-through opacity-80' : 'font-medium'
                }`}
              >
                {docLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Offline Share & Download Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] px-4 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.shareWhatsApp}</span>
        </a>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="min-h-[48px] px-4 rounded-xl bg-[#F1F3F8] hover:bg-[#E2E7F0] text-[#132043] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
              <span>{t.copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.copySummary}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownloadChecklistPdf}
          className="min-h-[48px] px-4 rounded-xl bg-[#132043] hover:bg-[#1E3266] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.downloadChecklistPdf}</span>
        </button>
      </div>
    </section>
  );
}
