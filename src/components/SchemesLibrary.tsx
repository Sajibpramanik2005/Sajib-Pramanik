import { useMemo, useState } from 'react';
import { ArrowRight, Building2, ClipboardCheck, PhoneCall, Search } from 'lucide-react';
import type { LanguageCode, SchemeDocument } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';

interface SchemesLibraryProps {
  language: LanguageCode;
  schemes: SchemeDocument[];
  loading: boolean;
  onAskAboutScheme: (scheme: SchemeDocument) => void;
  onSelectForChecklist: (scheme: SchemeDocument) => void;
}

type CategoryFilter = 'all' | 'crop' | 'medical' | 'pension' | 'housing' | 'legal';

export function SchemesLibrary({
  language,
  schemes,
  loading,
  onAskAboutScheme,
  onSelectForChecklist,
}: SchemesLibraryProps) {
  const t = UI_TRANSLATIONS[language];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      const catMatch =
        category === 'all'
          ? true
          : category === 'pension'
            ? s.category === 'pension' || s.category === 'women'
            : category === 'housing'
              ? s.category === 'housing' || s.category === 'education'
              : s.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        s.scheme_name.toLowerCase().includes(q) ||
        s.short_title[language].toLowerCase().includes(q) ||
        s.benefit_summary.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.jurisdiction.toLowerCase().includes(q)
      );
    });
  }, [category, language, query, schemes]);

  const filters: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'crop', label: t.filterCrop },
    { id: 'medical', label: t.filterMedical },
    { id: 'pension', label: t.filterPension },
    { id: 'housing', label: t.filterHousing },
    { id: 'legal', label: t.filterLegal },
  ];

  return (
    <section aria-labelledby="library-heading" className="space-y-6">
      <div>
        <h1
          id="library-heading"
          className="text-2xl sm:text-3xl font-display font-bold text-[#132043]"
        >
          {t.schemesLibraryTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#475569] mt-1">
          {t.schemesLibrarySubtitle}
        </p>
      </div>

      {/* Search + Category Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-5 h-5 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchSchemesPlaceholder}
            className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-[#CBD5E1] bg-white text-sm sm:text-base text-[#132043] placeholder:text-[#64748B]"
          />
        </div>

        <div
          role="group"
          aria-label="Filter schemes by category"
          className="flex flex-wrap items-center gap-1.5 bg-[#EDEFF5] p-1 rounded-xl"
        >
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCategory(f.id)}
              aria-pressed={category === f.id}
              className={`min-h-[40px] px-3.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                category === f.id
                  ? 'bg-[#132043] text-white'
                  : 'text-[#334155] hover:bg-white/70'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 bg-white border border-[#DCE1EB] rounded-2xl p-6 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((scheme) => (
            <article
              key={scheme.id}
              className="bg-white border border-[#DCE1EB] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div>
                  <h2 className="text-lg font-display font-bold text-[#132043] leading-snug">
                    {scheme.short_title[language] || scheme.scheme_name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-1">
                    {scheme.jurisdiction} · {scheme.department} ·{' '}
                    <span className="font-mono-tabular">{scheme.document_date}</span>
                  </p>
                </div>

                <p className="text-sm text-[#1E293B] leading-relaxed">
                  {scheme.benefit_summary}
                </p>

                <div className="text-xs sm:text-sm text-[#475569] space-y-1.5 pt-1">
                  <div className="flex items-start gap-2">
                    <Building2 className="w-4 h-4 text-[#132043] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{scheme.nearest_office_hint}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <PhoneCall className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="font-mono-tabular font-medium text-[#132043]">
                      {scheme.helpline}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6EAF2] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onAskAboutScheme(scheme)}
                  className="min-h-[48px] px-4 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{t.askAboutScheme}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectForChecklist(scheme)}
                  className="min-h-[48px] px-4 rounded-xl bg-[#F1F3F8] hover:bg-[#E2E7F0] text-[#132043] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t.openChecklist}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
