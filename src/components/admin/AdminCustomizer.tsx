import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Languages,
  LayoutTemplate,
  Palette,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TRANSLATIONS } from '../../i18n/translations';
import { resetSiteSettingsToDefaults, saveSiteSettings } from '../../services/portfolioService';
import {
  DEFAULT_DESIGN,
  DEFAULT_LAYOUT,
  DEFAULT_SECTION_ORDER,
  DEFAULT_SETTINGS,
  DesignCustomization,
  LayoutCustomization,
  PortfolioSectionKey,
  SiteSettings,
} from '../../types/portfolio';
import { ConfirmDialog } from '../common/ConfirmDialog';

type CustomizerSubTab = 'design' | 'content' | 'layout';

const FONT_OPTIONS = [
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'DM Sans',
  'Manrope',
  'Outfit',
];

const COLOR_PRESETS: { name: string; primary: string; secondary: string; accent: string }[] = [
  { name: 'Teal & Cobalt (Default)', primary: '#14B8A6', secondary: '#3B82F6', accent: '#0D9488' },
  { name: 'Emerald & Sky', primary: '#10B981', secondary: '#0EA5E9', accent: '#059669' },
  { name: 'Indigo & Cyan', primary: '#6366F1', secondary: '#06B6D4', accent: '#4F46E5' },
  { name: 'Amber & Slate', primary: '#F59E0B', secondary: '#3B82F6', accent: '#D97706' },
];

const OVERRIDE_FIELDS: {
  key: string;
  labelEn: string;
  labelBn: string;
  placeholderEn: string;
  placeholderBn: string;
  multiline?: boolean;
}[] = [
  {
    key: 'hero.heading',
    labelEn: 'Hero Heading Override',
    labelBn: 'হিরো শিরোনাম (ঐচ্ছিক)',
    placeholderEn: 'Leave blank to use Profile Name',
    placeholderBn: 'ফাঁকা রাখলে প্রোফাইল নাম দেখাবে',
  },
  {
    key: 'hero.subtitle',
    labelEn: 'Hero Subtitle Override',
    labelBn: 'হিরো উপশিরোনাম (ঐচ্ছিক)',
    placeholderEn: 'Leave blank to use Profile Title',
    placeholderBn: 'ফাঁকা রাখলে প্রোফাইল পদবি দেখাবে',
  },
  {
    key: 'hero.exploreProjects',
    labelEn: 'Hero Explore Button Label',
    labelBn: 'প্রজেক্ট বাটন টেক্সট',
    placeholderEn: TRANSLATIONS.en['hero.exploreProjects'],
    placeholderBn: TRANSLATIONS.bn['hero.exploreProjects'],
  },
  {
    key: 'hero.downloadCv',
    labelEn: 'Hero Download CV Button Label',
    labelBn: 'সিভি ডাউনলোড বাটন টেক্সট',
    placeholderEn: TRANSLATIONS.en['hero.downloadCv'],
    placeholderBn: TRANSLATIONS.bn['hero.downloadCv'],
  },
  {
    key: 'hero.contactMe',
    labelEn: 'Hero Contact Button Label',
    labelBn: 'যোগাযোগ বাটন টেক্সট',
    placeholderEn: TRANSLATIONS.en['hero.contactMe'],
    placeholderBn: TRANSLATIONS.bn['hero.contactMe'],
  },
  {
    key: 'about.heading',
    labelEn: 'About Section Title',
    labelBn: 'পরিচিতি সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['about.heading'],
    placeholderBn: TRANSLATIONS.bn['about.heading'],
  },
  {
    key: 'about.subheading',
    labelEn: 'About Section Subtitle',
    labelBn: 'পরিচিতি উপশিরোনাম',
    placeholderEn: TRANSLATIONS.en['about.subheading'],
    placeholderBn: TRANSLATIONS.bn['about.subheading'],
    multiline: true,
  },
  {
    key: 'skills.heading',
    labelEn: 'Skills Section Title',
    labelBn: 'দক্ষতা সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['skills.heading'],
    placeholderBn: TRANSLATIONS.bn['skills.heading'],
  },
  {
    key: 'projects.heading',
    labelEn: 'Projects Section Title',
    labelBn: 'প্রজেক্ট সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['projects.heading'],
    placeholderBn: TRANSLATIONS.bn['projects.heading'],
  },
  {
    key: 'research.heading',
    labelEn: 'Research Section Title',
    labelBn: 'গবেষণা সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['research.heading'],
    placeholderBn: TRANSLATIONS.bn['research.heading'],
  },
  {
    key: 'education.heading',
    labelEn: 'Education Section Title',
    labelBn: 'শিক্ষা সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['education.heading'],
    placeholderBn: TRANSLATIONS.bn['education.heading'],
  },
  {
    key: 'blog.heading',
    labelEn: 'Blog Section Title',
    labelBn: 'ব্লগ সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['blog.heading'],
    placeholderBn: TRANSLATIONS.bn['blog.heading'],
  },
  {
    key: 'contact.heading',
    labelEn: 'Contact Section Title',
    labelBn: 'যোগাযোগ সেকশন শিরোনাম',
    placeholderEn: TRANSLATIONS.en['contact.heading'],
    placeholderBn: TRANSLATIONS.bn['contact.heading'],
  },
  {
    key: 'contact.subheading',
    labelEn: 'Contact Section Subtitle',
    labelBn: 'যোগাযোগ উপশিরোনাম',
    placeholderEn: TRANSLATIONS.en['contact.subheading'],
    placeholderBn: TRANSLATIONS.bn['contact.subheading'],
    multiline: true,
  },
  {
    key: 'footer.description',
    labelEn: 'Footer Description Text',
    labelBn: 'ফুটার বিবরণ টেক্সট',
    placeholderEn: TRANSLATIONS.en['footer.description'],
    placeholderBn: TRANSLATIONS.bn['footer.description'],
    multiline: true,
  },
];

const SECTION_LABELS: Record<PortfolioSectionKey, { en: string; bn: string }> = {
  about: { en: 'About Me', bn: 'আমার সম্পর্কে' },
  skills: { en: 'Skills & Expertise', bn: 'দক্ষতা ও অভিজ্ঞতা' },
  projects: { en: 'Projects Portfolio', bn: 'প্রজেক্ট পোর্টফোলিও' },
  research: { en: 'Research & Publications', bn: 'গবেষণা ও প্রকাশনা' },
  education: { en: 'Education & Certifications', bn: 'শিক্ষা ও সনদপত্র' },
  blog: { en: 'Blog & Articles', bn: 'ব্লগ ও প্রবন্ধ' },
  contact: { en: 'Contact', bn: 'যোগাযোগ' },
};

export function AdminCustomizer() {
  const { settings, profile, lang, t, refreshCoreData, showToast } = useApp();
  const [subTab, setSubTab] = useState<CustomizerSubTab>('design');
  const [previewLang, setPreviewLang] = useState<'en' | 'bn'>(lang);
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    if (!isDirty) {
      setDraft(settings);
    }
  }, [settings, isDirty]);

  const updateDesign = (patch: Partial<DesignCustomization>) => {
    setDraft((prev) => ({
      ...prev,
      design: { ...DEFAULT_DESIGN, ...prev.design, ...patch },
    }));
    setIsDirty(true);
  };

  const updateLayout = (patch: Partial<LayoutCustomization>) => {
    setDraft((prev) => ({
      ...prev,
      layout: { ...DEFAULT_LAYOUT, ...prev.layout, ...patch },
    }));
    setIsDirty(true);
  };

  const updateOverride = (overrideKey: string, value: string) => {
    setDraft((prev) => {
      const nextOverrides = { ...(prev.contentOverrides || {}) };
      if (value.trim() === '') {
        delete nextOverrides[overrideKey];
      } else {
        nextOverrides[overrideKey] = value;
      }
      return { ...prev, contentOverrides: nextOverrides };
    });
    setIsDirty(true);
  };

  const toggleSectionVisible = (sectionKey: PortfolioSectionKey) => {
    const current = draft.layout.visibleSections[sectionKey] !== false;
    updateLayout({
      visibleSections: {
        ...draft.layout.visibleSections,
        [sectionKey]: !current,
      },
    });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const order = [...(draft.layout.sectionOrder || DEFAULT_SECTION_ORDER)];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= order.length) return;
    const temp = order[index];
    order[index] = order[targetIndex];
    order[targetIndex] = temp;
    updateLayout({ sectionOrder: order });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSiteSettings(draft);
      await refreshCoreData();
      setIsDirty(false);
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save customization.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(settings);
    setIsDirty(false);
    showToast(
      lang === 'bn' ? 'অসংরক্ষিত পরিবর্তন বাতিল করা হয়েছে।' : 'Unsaved customization changes discarded.',
      'info',
    );
  };

  const handleConfirmReset = async () => {
    setConfirmResetOpen(false);
    setSaving(true);
    try {
      await resetSiteSettingsToDefaults();
      await refreshCoreData();
      setDraft({
        ...DEFAULT_SETTINGS,
        seoTitle: settings.seoTitle,
        seoDescription: settings.seoDescription,
      });
      setIsDirty(false);
      showToast(
        lang === 'bn' ? 'ডিফল্ট সেটিংস পুনরুদ্ধার করা হয়েছে।' : 'Default customization restored.',
        'success',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Restore failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const previewRadiusClass = useMemo(() => {
    if (draft.design.borderRadius === 'sharp') return 'rounded-md';
    if (draft.design.borderRadius === 'soft') return 'rounded-3xl';
    return 'rounded-2xl';
  }, [draft.design.borderRadius]);

  const previewCardClass = useMemo(() => {
    if (draft.design.cardAppearance === 'elevated') {
      return 'border border-slate-200/70 dark:border-slate-800 shadow-lg bg-white dark:bg-[#111C2E]';
    }
    if (draft.design.cardAppearance === 'minimal') {
      return 'border border-transparent bg-slate-100/70 dark:bg-slate-900/50';
    }
    return 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E]';
  }, [draft.design.cardAppearance]);

  const previewHeroHeading =
    draft.contentOverrides?.[`hero.heading_${previewLang}`] ||
    (previewLang === 'bn' && profile.nameBn ? profile.nameBn : profile.name) ||
    'NAIM';

  const previewHeroSubtitle =
    draft.contentOverrides?.[`hero.subtitle_${previewLang}`] ||
    (previewLang === 'bn' && profile.titleBn ? profile.titleBn : profile.title);

  const previewExploreLabel =
    draft.contentOverrides?.[`hero.exploreProjects_${previewLang}`] ||
    TRANSLATIONS[previewLang]['hero.exploreProjects'];

  const previewCvLabel =
    draft.contentOverrides?.[`hero.downloadCv_${previewLang}`] ||
    TRANSLATIONS[previewLang]['hero.downloadCv'];

  return (
    <div className="space-y-6">
      {/* Header & Global Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t('admin.customizer.title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t('admin.customizer.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDirty && (
            <span className="text-xs font-semibold text-amber-500 px-2.5 py-1 rounded-lg bg-amber-500/10">
              {lang === 'bn' ? 'অসংরক্ষিত পরিবর্তন' : 'Unsaved Changes'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-rose-500 hover:text-rose-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'ডিফল্ট রিস্টোর' : 'Restore Defaults'}
          </button>
          {isDirty && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {t('common.cancel')}
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#14B8A6] text-slate-950 text-xs font-semibold hover:bg-[#0D9488] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? t('common.loading') : lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            {
              id: 'design',
              label: lang === 'bn' ? 'ডিজাইন ও রঙ' : 'Design & Theme',
              icon: <Palette className="w-4 h-4" />,
            },
            {
              id: 'content',
              label: lang === 'bn' ? 'দ্বিভাষিক টেক্সট (EN/BN)' : 'Bilingual Content (EN/BN)',
              icon: <Languages className="w-4 h-4" />,
            },
            {
              id: 'layout',
              label: lang === 'bn' ? 'সেকশন ও লেআউট' : 'Layout & Sections',
              icon: <LayoutTemplate className="w-4 h-4" />,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#14B8A6] text-slate-950'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] text-slate-700 dark:text-slate-200 hover:border-[#14B8A6]'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Active Customizer Controls */}
        <div className="xl:col-span-7 space-y-6">
          {subTab === 'design' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-6">
              {/* Default Mode */}
              <div>
                <label className="block text-xs font-semibold mb-2">
                  {lang === 'bn' ? 'ডিফল্ট থিম মোড' : 'Default Site Theme'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['dark', 'light'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setDraft((prev) => ({ ...prev, defaultTheme: mode }));
                        setIsDirty(true);
                      }}
                      className={`py-2.5 px-4 rounded-xl border text-xs font-semibold cursor-pointer ${
                        draft.defaultTheme === mode
                          ? 'border-[#14B8A6] bg-[#14B8A6]/12 text-[#0F766E] dark:text-[#14B8A6]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {mode === 'dark' ? t('theme.dark') : t('theme.light')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Presets */}
              <div>
                <p className="text-xs font-semibold mb-2">
                  {lang === 'bn' ? 'দ্রুত রঙের প্রিসেট' : 'Quick Color Presets'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        updateDesign({
                          primaryColor: preset.primary,
                          secondaryColor: preset.secondary,
                          accentColor: preset.accent,
                        })
                      }
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] text-xs font-medium cursor-pointer text-left"
                    >
                      <span className="truncate">{preset.name}</span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: preset.primary }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: preset.secondary }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: preset.accent }}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Color Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'প্রাইমারি রঙ' : 'Primary Color'}
                  </label>
                  <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 bg-slate-50 dark:bg-[#0B1220]">
                    <input
                      type="color"
                      value={draft.design.primaryColor}
                      onChange={(e) => updateDesign({ primaryColor: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-xs uppercase">{draft.design.primaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'সেকেন্ডারি রঙ' : 'Secondary Color'}
                  </label>
                  <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 bg-slate-50 dark:bg-[#0B1220]">
                    <input
                      type="color"
                      value={draft.design.secondaryColor}
                      onChange={(e) => updateDesign({ secondaryColor: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-xs uppercase">
                      {draft.design.secondaryColor}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'অ্যাক্সেন্ট রঙ' : 'Accent Color'}
                  </label>
                  <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 bg-slate-50 dark:bg-[#0B1220]">
                    <input
                      type="color"
                      value={draft.design.accentColor}
                      onChange={(e) => updateDesign({ accentColor: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                    />
                    <span className="font-mono text-xs uppercase">{draft.design.accentColor}</span>
                  </div>
                </div>
              </div>

              {/* Typography & Sizing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'ফন্ট ফ্যামিলি' : 'Display Font Family'}
                  </label>
                  <select
                    value={draft.design.fontFamily}
                    onChange={(e) => updateDesign({ fontFamily: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'ফন্ট সাইজ স্কেল' : 'Typography Size Scale'}
                  </label>
                  <select
                    value={draft.design.fontSize}
                    onChange={(e) =>
                      updateDesign({ fontSize: e.target.value as DesignCustomization['fontSize'] })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                  >
                    <option value="sm">{lang === 'bn' ? 'ছোট (Compact)' : 'Small (15px base)'}</option>
                    <option value="md">{lang === 'bn' ? 'মাঝারি (Standard)' : 'Medium (16px base)'}</option>
                    <option value="lg">{lang === 'bn' ? 'বড় (Editorial)' : 'Large (17px base)'}</option>
                  </select>
                </div>
              </div>

              {/* Radius, Card, Button, Spacing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'বর্ডার রেডিয়াস' : 'Border Radius'}
                  </label>
                  <select
                    value={draft.design.borderRadius}
                    onChange={(e) =>
                      updateDesign({
                        borderRadius: e.target.value as DesignCustomization['borderRadius'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                  >
                    <option value="sharp">Sharp (6px)</option>
                    <option value="rounded">Rounded (16px)</option>
                    <option value="soft">Soft (24px)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'কার্ডের ধরন' : 'Card Appearance'}
                  </label>
                  <select
                    value={draft.design.cardAppearance}
                    onChange={(e) =>
                      updateDesign({
                        cardAppearance: e.target.value as DesignCustomization['cardAppearance'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                  >
                    <option value="bordered">Bordered Surface</option>
                    <option value="elevated">Elevated Shadow</option>
                    <option value="minimal">Minimal Flat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'বাটন স্টাইল' : 'Button Style'}
                  </label>
                  <select
                    value={draft.design.buttonStyle}
                    onChange={(e) =>
                      updateDesign({
                        buttonStyle: e.target.value as DesignCustomization['buttonStyle'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                  >
                    <option value="solid">Solid Filled</option>
                    <option value="outline">Crisp Outline</option>
                    <option value="soft">Soft Tinted</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'সেকশন স্পেসিং' : 'Section Spacing'}
                  </label>
                  <select
                    value={draft.design.sectionSpacing}
                    onChange={(e) =>
                      updateDesign({
                        sectionSpacing: e.target.value as DesignCustomization['sectionSpacing'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                  >
                    <option value="compact">Compact</option>
                    <option value="comfortable">Comfortable (Default)</option>
                    <option value="spacious">Spacious</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {subTab === 'content' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'ইংরেজি এবং বাংলা উভয় ভাষার শিরোনাম, বাটন ও ফুটার টেক্সট এখানে কাস্টমাইজ করুন। ফাঁকা রাখলে ডিফল্ট টেক্সট প্রদর্শিত হবে।'
                  : 'Override English and Bengali section titles, hero copy, button labels, and footer text. Leave any field blank to use its built-in default.'}
              </p>

              <div className="space-y-4">
                {OVERRIDE_FIELDS.map((field) => {
                  const enKey = `${field.key}_en`;
                  const bnKey = `${field.key}_bn`;
                  return (
                    <div
                      key={field.key}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1220]/70 space-y-3"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {lang === 'bn' ? field.labelBn : field.labelEn}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            English
                          </label>
                          {field.multiline ? (
                            <textarea
                              rows={2}
                              value={draft.contentOverrides?.[enKey] || ''}
                              onChange={(e) => updateOverride(enKey, e.target.value)}
                              placeholder={field.placeholderEn}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs"
                            />
                          ) : (
                            <input
                              type="text"
                              value={draft.contentOverrides?.[enKey] || ''}
                              onChange={(e) => updateOverride(enKey, e.target.value)}
                              placeholder={field.placeholderEn}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs"
                            />
                          )}
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            বাংলা (Bengali)
                          </label>
                          {field.multiline ? (
                            <textarea
                              rows={2}
                              value={draft.contentOverrides?.[bnKey] || ''}
                              onChange={(e) => updateOverride(bnKey, e.target.value)}
                              placeholder={field.placeholderBn}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs"
                            />
                          ) : (
                            <input
                              type="text"
                              value={draft.contentOverrides?.[bnKey] || ''}
                              onChange={(e) => updateOverride(bnKey, e.target.value)}
                              placeholder={field.placeholderBn}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-xs"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {subTab === 'layout' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-6">
              {/* Hero Layout, Project Grid, Card Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'হিরো লেআউট' : 'Hero Layout'}
                  </label>
                  <select
                    value={draft.layout.heroLayout}
                    onChange={(e) =>
                      updateLayout({
                        heroLayout: e.target.value as LayoutCustomization['heroLayout'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs"
                  >
                    <option value="split">Split (Text + Portrait)</option>
                    <option value="centered">Centered Editorial</option>
                    <option value="minimal">Minimal Typographic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'প্রজেক্ট গ্রিড কলাম' : 'Desktop Grid Columns'}
                  </label>
                  <select
                    value={draft.layout.projectGridCols}
                    onChange={(e) =>
                      updateLayout({
                        projectGridCols: Number(e.target.value) === 2 ? 2 : 3,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs"
                  >
                    <option value={3}>3 Columns (Desktop)</option>
                    <option value={2}>2 Columns (Desktop)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {lang === 'bn' ? 'কার্ড লেআউট' : 'Card Density'}
                  </label>
                  <select
                    value={draft.layout.cardLayout}
                    onChange={(e) =>
                      updateLayout({
                        cardLayout: e.target.value as LayoutCustomization['cardLayout'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-xs"
                  >
                    <option value="standard">Standard Spacing</option>
                    <option value="compact">Compact Padding</option>
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'মোবাইল ও ট্যাবলেট ডিভাইসে রেসপন্সিভ গ্রিড স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকবে।'
                  : 'Mobile and tablet screens automatically stay single- or two-column responsive regardless of desktop grid choices.'}
              </p>

              {/* Section Visibility & Order */}
              <div>
                <h3 className="text-xs font-semibold mb-3">
                  {lang === 'bn'
                    ? 'সেকশন দৃশ্যমানতা এবং ক্রম পরিবর্তন'
                    : 'Section Visibility & Reordering'}
                </h3>
                <div className="space-y-2">
                  {(draft.layout.sectionOrder || DEFAULT_SECTION_ORDER).map((secKey, idx, arr) => {
                    const visible = draft.layout.visibleSections[secKey] !== false;
                    const label = SECTION_LABELS[secKey]?.[lang] || secKey;
                    return (
                      <div
                        key={secKey}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1220]"
                      >
                        <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={visible}
                            onChange={() => toggleSectionVisible(secKey)}
                            className="w-4 h-4 accent-[#14B8A6]"
                          />
                          <span className={visible ? '' : 'line-through text-slate-400'}>
                            {label}
                          </span>
                        </label>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            aria-label={`Move ${label} up`}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-35 hover:border-[#14B8A6] cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === arr.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            aria-label={`Move ${label} down`}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-35 hover:border-[#14B8A6] cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Real-Time Live Preview Panel */}
        <div className="xl:col-span-5 sticky top-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <Eye className="w-4 h-4 text-[#14B8A6]" />
              {lang === 'bn' ? 'লাইভ প্রিভিউ' : 'Live Preview'}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPreviewLang('en')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  previewLang === 'en'
                    ? 'bg-[#14B8A6] text-slate-950'
                    : 'border border-slate-200 dark:border-slate-700'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang('bn')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  previewLang === 'bn'
                    ? 'bg-[#14B8A6] text-slate-950'
                    : 'border border-slate-200 dark:border-slate-700'
                }`}
              >
                BN
              </button>
            </div>
          </div>

          <div
            className={`p-5 border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1220] space-y-4 ${previewRadiusClass}`}
            style={{
              fontFamily: `'${draft.design.fontFamily}', 'Noto Sans Bengali', sans-serif`,
            }}
          >
            {/* Preview Hero Block */}
            <div
              className={
                draft.layout.heroLayout === 'centered' ? 'text-center space-y-2' : 'space-y-2'
              }
            >
              <span
                className="text-[11px] font-semibold"
                style={{ color: draft.design.primaryColor }}
              >
                Department of Statistics, Khulna University
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {previewHeroHeading}
              </h3>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {previewHeroSubtitle}
              </p>

              <div
                className={`flex flex-wrap gap-2 pt-2 ${
                  draft.layout.heroLayout === 'centered' ? 'justify-center' : ''
                }`}
              >
                <span
                  className={`px-3 py-1.5 text-[11px] font-semibold ${previewRadiusClass}`}
                  style={
                    draft.design.buttonStyle === 'outline'
                      ? {
                          border: `1.5px solid ${draft.design.primaryColor}`,
                          color: draft.design.primaryColor,
                        }
                      : draft.design.buttonStyle === 'soft'
                        ? {
                            backgroundColor: `${draft.design.primaryColor}22`,
                            color: draft.design.primaryColor,
                          }
                        : {
                            backgroundColor: draft.design.primaryColor,
                            color: '#0B1220',
                          }
                  }
                >
                  {previewExploreLabel}
                </span>
                <span
                  className={`px-3 py-1.5 text-[11px] font-semibold border border-slate-300 dark:border-slate-700 ${previewRadiusClass}`}
                  style={{ color: draft.design.secondaryColor }}
                >
                  {previewCvLabel}
                </span>
              </div>
            </div>

            {/* Preview Sample Card */}
            <div
              className={`${previewRadiusClass} ${previewCardClass} ${
                draft.layout.cardLayout === 'compact' ? 'p-3.5' : 'p-5'
              } space-y-1.5`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold" style={{ color: draft.design.accentColor }}>
                  {draft.contentOverrides?.[`projects.heading_${previewLang}`] ||
                    TRANSLATIONS[previewLang]['projects.heading']}
                </span>
                <span className="text-slate-400">
                  {draft.layout.projectGridCols} cols · {draft.design.sectionSpacing}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {draft.contentOverrides?.[`footer.description_${previewLang}`] ||
                  TRANSLATIONS[previewLang]['footer.description']}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title={lang === 'bn' ? 'ডিফল্ট সেটিংস রিস্টোর করবেন?' : 'Restore Default Settings?'}
        message={
          lang === 'bn'
            ? 'এটি সমস্ত কাস্টম রঙ, ফন্ট, টেক্সট ওভাররাইড এবং লেআউট পরিবর্তন ডিফল্ট অবস্থায় ফিরিয়ে দেবে।'
            : 'This will reset all design tokens, bilingual text overrides, and section layouts back to their built-in defaults.'
        }
        confirmLabel={lang === 'bn' ? 'রিস্টোর করুন' : 'Restore Defaults'}
        danger
        busy={saving}
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
