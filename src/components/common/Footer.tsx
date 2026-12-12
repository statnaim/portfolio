import { ArrowUp, Github, Linkedin, Lock, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_SECTION_ORDER, PortfolioSectionKey } from '../../types/portfolio';
import { navigateTo } from '../../utils/router';
import { isSafeUrl } from '../../utils/validation';

export function Footer() {
  const { t, profile, lang, settings } = useApp();
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLink = (id: string) => {
    if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
      navigateTo('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const order =
    settings.layout?.sectionOrder && settings.layout.sectionOrder.length > 0
      ? settings.layout.sectionOrder
      : DEFAULT_SECTION_ORDER;
  const vis = settings.layout?.visibleSections || ({} as Record<PortfolioSectionKey, boolean>);
  const quickLinks = order.filter((sec) => vis[sec] !== false);

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1220]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-slate-200 dark:border-slate-800/80">
          {/* Brand Summary */}
          <div className="space-y-3">
            <div className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {profile.name || 'NAIM'}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              {t('footer.description')}
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
              {t('footer.quickLinks')}
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {quickLinks.map((sec) => (
                <li key={sec}>
                  <button
                    type="button"
                    onClick={() => handleLink(sec)}
                    className="text-slate-600 dark:text-slate-400 hover:text-[#14B8A6] transition-colors cursor-pointer"
                  >
                    {t(`nav.${sec}`)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Back to Top */}
          <div className="flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
                {t('footer.connect')}
              </h3>
              <div className="flex items-center gap-3">
                {isSafeUrl(profile.linkedinUrl) && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {isSafeUrl(profile.githubUrl) && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    aria-label="Email"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="ml-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  {t('common.backToTop')}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            &copy; <span className="tabular-nums">{currentYear}</span>{' '}
            {lang === 'bn' && profile.nameBn ? profile.nameBn : profile.name}. {t('footer.rights')}
          </p>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/admin');
            }}
            className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-[#14B8A6] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            {t('footer.adminPortal')}
          </a>
        </div>
      </div>
    </footer>
  );
}
