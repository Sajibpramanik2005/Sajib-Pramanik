import { Scale } from 'lucide-react';
import type { LanguageCode } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';

export type ActiveTab = 'talk' | 'form' | 'checklist' | 'schemes';

interface HeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  hasActiveForm: boolean;
}

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்' },
];

export function Header({
  language,
  onLanguageChange,
  activeTab,
  onTabChange,
  hasActiveForm,
}: HeaderProps) {
  const t = UI_TRANSLATIONS[language];

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'talk', label: t.navTalk },
    { id: 'form', label: t.navForm },
    { id: 'checklist', label: t.navChecklist },
    { id: 'schemes', label: t.navSchemes },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#DCE1EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('talk')}
          className="flex items-center gap-2.5 text-[#132043] font-display text-xl font-bold tracking-tight whitespace-nowrap shrink-0 min-h-[44px] px-1 rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
          aria-label="HaqDar Home"
        >
          <span className="w-8 h-8 rounded-lg bg-[#132043] text-[#FAF9F6] flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span>HaqDar</span>
        </button>

        {/* Zone 2: Clean single-line text nav links (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-semibold text-[#334155]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative min-h-[44px] px-1 flex items-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#132043]'
                    : 'text-[#475569] hover:text-[#132043]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'form' && hasActiveForm && (
                  <span className="ml-1.5 text-xs font-mono-tabular text-[#047857]">
                    (1)
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C2410C] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Prominent Language Selector */}
        <div
          role="group"
          aria-label="Select Language"
          className="flex items-center gap-0.5 p-1 bg-[#EDEFF5] rounded-xl shrink-0"
        >
          {LANG_OPTIONS.map((opt) => {
            const selected = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                aria-pressed={selected}
                className={`min-h-[40px] min-w-[40px] px-2.5 sm:px-3 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  selected
                    ? 'bg-[#132043] text-white shadow-sm'
                    : 'text-[#1E293B] hover:bg-white/70'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
