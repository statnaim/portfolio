import { useApp } from '../../context/AppContext';

export function ConsentBanner() {
  const { analyticsConsent, updateAnalyticsConsent, t } = useApp();

  if (analyticsConsent !== null) return null;

  return (
    <aside
      aria-label="Analytics preference"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#111C2E]/95 backdrop-blur-md p-4 shadow-lg"
    >
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-3">
        {t('consent.message')}
      </p>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => updateAnalyticsConsent('accepted')}
          className="px-3.5 py-1.5 rounded-lg bg-[#14B8A6] text-slate-950 text-xs font-semibold hover:bg-[#0D9488] transition-colors cursor-pointer whitespace-nowrap"
        >
          {t('consent.accept')}
        </button>
        <button
          type="button"
          onClick={() => updateAnalyticsConsent('declined')}
          className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          {t('consent.decline')}
        </button>
      </div>
    </aside>
  );
}
