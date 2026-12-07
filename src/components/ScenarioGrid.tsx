import { useState } from 'react';
import { ArrowRight, HeartPulse, Scale, Sprout, Users } from 'lucide-react';
import type { LanguageCode } from '../shared/types';
import { UI_TRANSLATIONS, type ScenarioCardConfig } from '../i18n/translations';

interface ScenarioGridProps {
  language: LanguageCode;
  onSelectScenario: (prompt: string) => void;
  disabled?: boolean;
}

const FALLBACK_ICONS: Record<ScenarioCardConfig['id'], typeof Sprout> = {
  crop: Sprout,
  medical: HeartPulse,
  pension: Users,
  workplace: Scale,
};

export function ScenarioGrid({
  language,
  onSelectScenario,
  disabled = false,
}: ScenarioGridProps) {
  const t = UI_TRANSLATIONS[language];
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section aria-labelledby="scenario-heading" className="w-full">
      <h2
        id="scenario-heading"
        className="text-base sm:text-lg font-display font-bold text-[#132043] mb-4 text-center lg:text-left"
      >
        {t.orChooseSituation}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {t.scenarios.map((card) => {
          const FallbackIcon = FALLBACK_ICONS[card.id];
          const isFailed = failedImages[card.id];

          return (
            <button
              key={card.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectScenario(card.starterPrompt)}
              className="group text-left bg-white border border-[#DCE1EB] hover:border-[#132043] rounded-2xl overflow-hidden flex flex-col transition-all duration-150 hover:shadow-md active:scale-[0.99] cursor-pointer disabled:opacity-60"
            >
              <div className="relative aspect-[4/3] w-full bg-[#EEF1F7] overflow-hidden">
                {!isFailed ? (
                  <img
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#132043] to-[#243B73] text-white">
                    <FallbackIcon className="w-10 h-10" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-display font-bold text-[#132043] leading-snug">
                      {card.title}
                    </h3>
                    <ArrowRight
                      className="w-4 h-4 text-[#C2410C] shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-sm text-[#475569] leading-relaxed">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
