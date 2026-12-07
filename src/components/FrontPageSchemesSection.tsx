import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  PhoneCall,
} from 'lucide-react';
import type { LanguageCode, SchemeDocument } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface FrontPageSchemesSectionProps {
  language: LanguageCode;
  schemes: SchemeDocument[];
  loading: boolean;
  onAskAboutScheme: (scheme: SchemeDocument) => void;
  onSelectForChecklist: (scheme: SchemeDocument) => void;
  onViewAllSchemes: () => void;
}

type FrontCategory = 'all' | 'crop' | 'medical' | 'pension' | 'housing' | 'legal';

export function FrontPageSchemesSection({
  language,
  schemes,
  loading,
  onAskAboutScheme,
  onSelectForChecklist,
  onViewAllSchemes,
}: FrontPageSchemesSectionProps) {
  const t = UI_TRANSLATIONS[language];
  const [category, setCategory] = useState<FrontCategory>('all');

  const filters: Array<{ id: FrontCategory; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'crop', label: t.filterCrop },
    { id: 'medical', label: t.filterMedical },
    { id: 'pension', label: t.filterPension },
    { id: 'housing', label: t.filterHousing },
    { id: 'legal', label: t.filterLegal },
  ];

  const filtered = useMemo(() => {
    return schemes.filter((s) => {
      if (category === 'all') return true;
      if (category === 'pension') return s.category === 'pension' || s.category === 'women';
      if (category === 'housing') return s.category === 'housing' || s.category === 'education';
      return s.category === category;
    });
  }, [category, schemes]);

  return (
    <section aria-labelledby="front-schemes-heading" className="w-full space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2
            id="front-schemes-heading"
            className="text-xl sm:text-2xl font-display font-bold text-[#132043]"
          >
            {t.frontSchemesTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            {t.frontSchemesSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAllSchemes}
          className="self-start sm:self-auto min-h-[44px] px-3 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <span>{t.viewAllSchemes}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Interactive Category Filter Buttons */}
      <div
        role="group"
        aria-label="Filter front page schemes"
        className="flex flex-wrap items-center gap-1.5 bg-[#EDEFF5] p-1 rounded-xl w-fit max-w-full"
      >
        {filters.map((f) => {
          const active = category === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategory(f.id)}
              aria-pressed={active}
              className={`min-h-[42px] px-3.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[#132043] text-white shadow-xs'
                  : 'text-[#334155] hover:bg-white/75'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-56 bg-white border border-[#DCE1EB] rounded-2xl p-5 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((scheme) => (
            <article
              key={scheme.id}
              className="bg-white border border-[#DCE1EB] hover:border-[#132043] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2.5">
                <div>
                  <h3 className="text-base sm:text-lg font-display font-bold text-[#132043] leading-snug">
                    {scheme.short_title[language] || scheme.scheme_name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    {scheme.jurisdiction} ·{' '}
                    <span className="font-mono-tabular">{scheme.document_date}</span>
                  </p>
                </div>

                <p className="text-sm text-[#334155] leading-relaxed line-clamp-3">
                  {scheme.benefit_summary}
                </p>

                <div className="pt-1 space-y-1 text-xs text-[#475569]">
                  <div className="flex items-start gap-1.5">
                    <Building2
                      className="w-3.5 h-3.5 text-[#132043] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="line-clamp-1">{scheme.nearest_office_hint}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <PhoneCall
                      className="w-3.5 h-3.5 text-[#047857] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-mono-tabular font-semibold text-[#132043] line-clamp-1">
                      {scheme.helpline}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6EAF2] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAskAboutScheme(scheme)}
                  className="flex-1 min-h-[46px] px-3.5 rounded-xl bg-[#132043] hover:bg-[#1E3266] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <span>{t.askAboutScheme}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectForChecklist(scheme)}
                  aria-label={`${t.openChecklist} — ${scheme.scheme_name}`}
                  className="min-h-[46px] px-3.5 rounded-xl bg-[#F1F3F8] hover:bg-[#E2E7F0] text-[#132043] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.navChecklist}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
