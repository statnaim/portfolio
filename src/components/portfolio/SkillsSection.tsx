import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_SKILL_CATEGORIES, SkillItem } from '../../types/portfolio';

interface SkillsSectionProps {
  skills: SkillItem[];
  loading: boolean;
}

export function SkillsSection({ skills, loading }: SkillsSectionProps) {
  const { lang, t, settings } = useApp();

  const categories = useMemo(() => {
    const present = Array.from(new Set(skills.map((s) => s.category).filter(Boolean)));
    const ordered: string[] = [];
    for (const def of DEFAULT_SKILL_CATEGORIES) {
      if (present.includes(def) || skills.length === 0) {
        ordered.push(def);
      }
    }
    for (const cat of present) {
      if (!ordered.includes(cat)) {
        ordered.push(cat);
      }
    }
    return ordered.length > 0 ? ordered : DEFAULT_SKILL_CATEGORIES;
  }, [skills]);

  const cardPad = settings.layout?.cardLayout === 'compact' ? 'p-5' : 'p-7';

  return (
    <section id="skills" className="site-section border-b border-slate-200 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
            {t('skills.heading')}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('skills.subheading')}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="site-card h-52 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E]"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((category) => {
              const items = skills.filter((s) => s.category === category);
              const customBn = items.find((s) => s.categoryBn)?.categoryBn;
              const translatedCat = t(`skills.cat.${category}`);
              const categoryHeading =
                lang === 'bn' && customBn
                  ? customBn
                  : translatedCat !== `skills.cat.${category}`
                    ? translatedCat
                    : category;

              return (
                <div
                  key={category}
                  className={`site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] ${cardPad}`}
                >
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
                    {categoryHeading}
                  </h3>

                  {items.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {t('common.noResults')}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {items.map((skill) => {
                        const label = lang === 'bn' && skill.nameBn ? skill.nameBn : skill.name;
                        const hasProf =
                          skill.showProficiency &&
                          skill.proficiency !== null &&
                          skill.proficiency !== undefined;
                        return (
                          <div key={skill.id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="font-medium text-slate-800 dark:text-slate-100">
                                {label}
                              </span>
                              {hasProf && (
                                <span className="font-mono text-xs tabular-nums site-accent-text">
                                  {skill.proficiency}%
                                </span>
                              )}
                            </div>
                            {hasProf && (
                              <div
                                className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                                role="progressbar"
                                aria-valuenow={skill.proficiency ?? 0}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={`${label} ${t('skills.proficiency')}`}
                              >
                                <div
                                  className="h-full rounded-full bg-[#14B8A6]"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, skill.proficiency ?? 0))}%`,
                                    backgroundColor: 'var(--color-primary)',
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
