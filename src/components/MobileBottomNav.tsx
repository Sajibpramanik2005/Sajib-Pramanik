import { BookOpen, ClipboardCheck, FileText, Mic } from 'lucide-react';
import type { LanguageCode } from '../shared/types';
import { UI_TRANSLATIONS } from '../i18n/translations';
import type { ActiveTab } from './Header';

interface MobileBottomNavProps {
  language: LanguageCode;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  hasActiveForm: boolean;
}

export function MobileBottomNav({
  language,
  activeTab,
  onTabChange,
  hasActiveForm,
}: MobileBottomNavProps) {
  const t = UI_TRANSLATIONS[language];

  const items: Array<{ id: ActiveTab; label: string; icon: typeof Mic }> = [
    { id: 'talk', label: t.navTalk, icon: Mic },
    { id: 'form', label: t.navForm, icon: FileText },
    { id: 'checklist', label: t.navChecklist, icon: ClipboardCheck },
    { id: 'schemes', label: t.navSchemes, icon: BookOpen },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE1EB] pb-safe"
    >
      <div className="grid grid-cols-4 h-16 max-w-xl mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#C2410C]' : 'text-[#475569] hover:text-[#132043]'
              }`}
            >
              <span className="relative">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                {item.id === 'form' && hasActiveForm && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-2 text-[10px] font-bold text-[#047857]"
                  >
                    *
                  </span>
                )}
              </span>
              <span className="text-[11px] font-semibold mt-1 truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
