import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { navigateTo } from '../utils/router';

export function NotFoundPage() {
  const { t } = useApp();

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-10 text-center">
        <p className="font-mono text-sm font-semibold text-[#14B8A6] mb-2">404</p>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
          The page you requested does not exist or has been moved.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-sm hover:bg-[#0D9488] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('common.backHome')}
        </button>
      </div>
    </main>
  );
}
