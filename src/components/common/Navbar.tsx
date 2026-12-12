import { useEffect, useMemo, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_SECTION_ORDER, PortfolioSectionKey } from '../../types/portfolio';
import { navigateTo } from '../../utils/router';

interface NavbarProps {
  currentView: string;
}

export function Navbar({ currentView }: NavbarProps) {
  const { theme, toggleTheme, lang, toggleLang, t, profile, settings } = useApp();
  const [activeSection, setActiveSection] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleLinks = useMemo(() => {
    const order =
      settings.layout?.sectionOrder && settings.layout.sectionOrder.length > 0
        ? settings.layout.sectionOrder
        : DEFAULT_SECTION_ORDER;
    const vis = settings.layout?.visibleSections || ({} as Record<PortfolioSectionKey, boolean>);
    const ordered = order
      .filter((sec) => vis[sec] !== false)
      .map((sec) => ({ id: sec, key: `nav.${sec}` }));
    return [{ id: 'home', key: 'nav.home' }, ...ordered];
  }, [settings.layout]);

  useEffect(() => {
    if (currentView !== 'home') return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      for (let i = visibleLinks.length - 1; i >= 0; i--) {
        const el = document.getElementById(visibleLinks[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(visibleLinks[i].id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentView, visibleLinks]);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    if (currentView !== 'home') {
      navigateTo('/');
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        target?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(sectionId);
    }
  };

  const brandName = (lang === 'bn' && profile.nameBn ? 'NAIM' : profile.name) || 'NAIM';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/90 bg-[#F8FAFC]/90 dark:bg-[#0B1220]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] rounded"
        >
          {brandName}
        </a>

        {/* Zone 2: Primary Text Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {visibleLinks.map((item) => {
            const isActive =
              (currentView === 'home' && activeSection === item.id) ||
              (currentView === 'research' && item.id === 'research') ||
              ((currentView === 'blog' || currentView === 'blog-post') && item.id === 'blog') ||
              (currentView === 'project' && item.id === 'projects');
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] rounded ${
                  isActive
                    ? 'text-[#0F766E] dark:text-[#14B8A6]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t(item.key)}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#14B8A6] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Compact Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            className="px-3 py-1.5 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#14B8A6]/60 hover:text-[#0F766E] dark:hover:text-[#14B8A6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t('lang.switch')}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('theme.light') : t('theme.dark')}
            title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#14B8A6]/60 hover:text-[#0F766E] dark:hover:text-[#14B8A6] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#14B8A6]/60 transition-colors cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] px-4 py-4 space-y-1"
        >
          {visibleLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'home' && activeSection === item.id
                  ? 'bg-[#14B8A6]/10 text-[#0F766E] dark:text-[#14B8A6]'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {t(item.key)}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
