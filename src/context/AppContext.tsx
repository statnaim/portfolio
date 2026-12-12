import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import {
  checkIsAdminUser,
  fetchPublicProfile,
  fetchSiteSettings,
} from '../services/portfolioService';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  Language,
  PortfolioProfile,
  SiteSettings,
  ThemeMode,
} from '../types/portfolio';
import { TRANSLATIONS } from '../i18n/translations';
import { AnalyticsConsent, getAnalyticsConsent, setAnalyticsConsent } from '../services/analyticsService';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  lang: Language;
  toggleLang: () => void;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  profile: PortfolioProfile;
  settings: SiteSettings;
  refreshCoreData: () => Promise<void>;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  analyticsConsent: AnalyticsConsent;
  updateAnalyticsConsent: (choice: 'accepted' | 'declined') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('naim_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore
    }
    return 'dark';
  });

  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('naim_lang');
      if (saved === 'en' || saved === 'bn') return saved;
    } catch {
      // Ignore
    }
    return 'en';
  });

  const [profile, setProfile] = useState<PortfolioProfile>(DEFAULT_PROFILE);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [analyticsConsent, setConsentState] = useState<AnalyticsConsent>(() => getAnalyticsConsent());

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem('naim_theme', mode);
    } catch {
      // Ignore
    }
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem('naim_lang', nextLang);
    } catch {
      // Ignore
    }
    document.documentElement.lang = nextLang;
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'bn' : 'en');
  }, [lang, setLang]);

  const t = useCallback(
    (key: string) => {
      const overrideKey = `${key}_${lang}`;
      const overrideVal = settings.contentOverrides?.[overrideKey];
      if (typeof overrideVal === 'string' && overrideVal.trim() !== '') {
        return overrideVal;
      }
      return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
    },
    [lang, settings.contentOverrides],
  );

  const refreshCoreData = useCallback(async () => {
    try {
      const [loadedProfile, loadedSettings] = await Promise.all([
        fetchPublicProfile(),
        fetchSiteSettings(),
      ]);
      setProfile(loadedProfile);
      setSettings(loadedSettings);

      // Respect configured defaults if visitor has no saved local preference
      try {
        if (!localStorage.getItem('naim_theme') && loadedSettings.defaultTheme) {
          setThemeState(loadedSettings.defaultTheme);
        }
        if (!localStorage.getItem('naim_lang') && loadedSettings.defaultLanguage) {
          setLangState(loadedSettings.defaultLanguage);
        }
      } catch {
        // Ignore storage errors
      }

      // Update dynamic SEO tags
      if (loadedSettings.seoTitle) {
        document.title = loadedSettings.seoTitle;
      }
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && loadedSettings.seoDescription) {
        metaDesc.setAttribute('content', loadedSettings.seoDescription);
      }
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute(
        'href',
        loadedSettings.canonicalUrl || `${window.location.origin}${window.location.pathname}`,
      );
    } catch {
      // Keep safe defaults
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Apply Visual Customizer design tokens globally onto documentElement
  useEffect(() => {
    const root = document.documentElement;
    const d = settings.design;
    if (!d) return;
    const isHex = (val: string) => /^#[0-9a-fA-F]{6}$/.test(val);
    root.style.setProperty('--color-primary', isHex(d.primaryColor) ? d.primaryColor : '#14B8A6');
    root.style.setProperty('--color-secondary', isHex(d.secondaryColor) ? d.secondaryColor : '#3B82F6');
    root.style.setProperty('--color-accent', isHex(d.accentColor) ? d.accentColor : '#0D9488');
    const safeFont = /^[a-zA-Z0-9\s-]+$/.test(d.fontFamily) ? d.fontFamily : 'Bricolage Grotesque';
    root.style.setProperty(
      '--font-display',
      `'${safeFont}', 'Noto Sans Bengali', system-ui, sans-serif`,
    );
    root.setAttribute('data-font-size', d.fontSize || 'md');
    root.setAttribute('data-radius', d.borderRadius || 'rounded');
    root.setAttribute('data-card-style', d.cardAppearance || 'bordered');
    root.setAttribute('data-btn-style', d.buttonStyle || 'solid');
    root.setAttribute('data-spacing', d.sectionSpacing || 'comfortable');
  }, [settings.design]);

  useEffect(() => {
    void refreshCoreData();
  }, [refreshCoreData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      setAdminCheckLoading(true);
      try {
        const authorized = await checkIsAdminUser(
          firebaseUser.uid,
          firebaseUser.email,
          firebaseUser.emailVerified,
        );
        setIsAdmin(authorized);
      } catch {
        setIsAdmin(false);
      } finally {
        setAdminCheckLoading(false);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      showToast(msg, 'error');
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    showToast(lang === 'bn' ? 'সফলভাবে সাইন আউট হয়েছে।' : 'Signed out successfully.', 'info');
  }, [lang, showToast]);

  const updateAnalyticsConsent = useCallback((choice: 'accepted' | 'declined') => {
    setAnalyticsConsent(choice);
    setConsentState(choice);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        lang,
        toggleLang,
        setLang,
        t,
        profile,
        settings,
        refreshCoreData,
        user,
        authReady,
        isAdmin,
        adminCheckLoading,
        signInWithGoogle,
        logout,
        toasts,
        showToast,
        dismissToast,
        analyticsConsent,
        updateAnalyticsConsent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
