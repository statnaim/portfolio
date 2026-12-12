import { useApp } from '../../context/AppContext';

export function AboutSection() {
  const { profile, lang, t, settings } = useApp();
  const cardPad = settings.layout?.cardLayout === 'compact' ? 'p-5' : 'p-6 sm:p-7';

  const bio = (lang === 'bn' && profile.bioBn ? profile.bioBn : profile.bio) || '';
  const academic =
    (lang === 'bn' && profile.academicBackgroundBn
      ? profile.academicBackgroundBn
      : profile.academicBackground) || '';
  const objectives =
    (lang === 'bn' && profile.careerObjectivesBn
      ? profile.careerObjectivesBn
      : profile.careerObjectives) || '';
  const interests =
    (lang === 'bn' && profile.researchInterestsBn
      ? profile.researchInterestsBn
      : profile.researchInterests) || '';
  const strengths =
    (lang === 'bn' && profile.strengthsBn ? profile.strengthsBn : profile.strengths) || '';

  return (
    <section id="about" className="site-section border-b border-slate-200 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
            {t('about.heading')}
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('about.subheading')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Biography Primary Column */}
          <div className={`lg:col-span-5 site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] ${cardPad}`}>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">
              {t('about.bioTitle')}
            </h3>
            <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {bio}
            </p>
          </div>

          {/* Structured Academic & Career Quadrants */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className={`site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] ${cardPad}`}>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2.5">
                {t('about.academicTitle')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{academic}</p>
            </div>

            <div className={`site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] ${cardPad}`}>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2.5">
                {t('about.objectivesTitle')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {objectives}
              </p>
            </div>

            <div className={`site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] ${cardPad}`}>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2.5">
                {t('about.interestsTitle')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {interests}
              </p>
            </div>

            <div className={`site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] ${cardPad}`}>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-2.5">
                {t('about.strengthsTitle')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {strengths}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
