import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { saveProfile, saveSiteSettings } from '../../services/portfolioService';
import {
  GENERATED_ASSETS,
  Language,
  PortfolioProfile,
  SiteSettings,
  ThemeMode,
} from '../../types/portfolio';
import { SafeImage } from '../common/SafeImage';
import { FileUploadInput } from './FileUploadInput';

export function AdminProfileSettings() {
  const { profile, settings, refreshCoreData, t, showToast } = useApp();
  const [form, setForm] = useState<PortfolioProfile>(profile);
  const [seoForm, setSeoForm] = useState<SiteSettings>(settings);
  const [editLang, setEditLang] = useState<Language>('en');
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    setSeoForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([saveProfile(form), saveSiteSettings(seoForm)]);
      await refreshCoreData();
      showToast(t('admin.saved'), 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const previewName = editLang === 'bn' && form.nameBn ? form.nameBn : form.name;
  const previewTitle = editLang === 'bn' && form.titleBn ? form.titleBn : form.title;
  const previewTagline = editLang === 'bn' && form.taglineBn ? form.taglineBn : form.tagline;
  const previewIntro = editLang === 'bn' && form.introBn ? form.introBn : form.intro;

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Top Toolbar: Bilingual Switch + Live Preview */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Editing Language:
          </span>
          {(['en', 'bn'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setEditLang(code)}
              className={`px-3.5 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold cursor-pointer ${
                editLang === code
                  ? 'bg-[#14B8A6] text-slate-950'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {code === 'en' ? 'English (EN)' : 'বাংলা (BN)'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] cursor-pointer"
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#14B8A6]" />}
          {showPreview ? 'Hide Profile Preview' : 'Preview Before Saving'}
        </button>
      </div>

      {/* Live Preview Panel */}
      {showPreview && (
        <section className="relative overflow-hidden rounded-2xl border border-[#14B8A6]/40 bg-[#0B1220] text-white p-6 md:p-8">
          {form.heroBgImage && (
            <img
              src={form.heroBgImage}
              alt="Hero background preview"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
            />
          )}
          <div className="relative flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-[#14B8A6] shrink-0 bg-slate-900">
              <SafeImage
                src={form.profileImage || GENERATED_ASSETS.DEFAULT_PORTRAIT}
                alt={previewName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
                Live Profile Preview ({editLang.toUpperCase()})
              </p>
              <h3 className="font-display text-2xl font-bold mt-1">{previewName}</h3>
              <p className="text-sm font-medium text-slate-200">{previewTitle}</p>
              <p className="text-xs text-[#2DD4BF] mt-1">{previewTagline}</p>
              <p className="text-xs text-slate-300 mt-2 max-w-xl leading-relaxed">{previewIntro}</p>
            </div>
          </div>
        </section>
      )}

      {/* Identity & Hero */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Profile &amp; Hero Settings ({editLang.toUpperCase()})
        </h2>

        {editLang === 'en' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Display Name (EN) *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Professional Title (EN) *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Tagline (EN) *</label>
              <input
                type="text"
                required
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Hero Introduction (EN)</label>
              <textarea
                rows={2}
                value={form.intro}
                onChange={(e) => setForm({ ...form, intro: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Display Name (বাংলা)</label>
                <input
                  type="text"
                  value={form.nameBn || ''}
                  onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Professional Title (বাংলা)</label>
                <input
                  type="text"
                  value={form.titleBn || ''}
                  onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Tagline (বাংলা)</label>
              <input
                type="text"
                value={form.taglineBn || ''}
                onChange={(e) => setForm({ ...form, taglineBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Hero Introduction (বাংলা)</label>
              <textarea
                rows={2}
                value={form.introBn || ''}
                onChange={(e) => setForm({ ...form, introBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>
          </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2">
          <div className="md:col-span-2 flex justify-center">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#0B1220]">
              <SafeImage
                src={form.profileImage || GENERATED_ASSETS.DEFAULT_PORTRAIT}
                alt="Current profile portrait"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="md:col-span-10">
            <FileUploadInput
              label="Profile Photo (Upload, Crop 1:1, Pick from Library, or Remove)"
              value={form.profileImage}
              onChange={(url) => setForm({ ...form, profileImage: url })}
              folder="profile"
              accept="image/jpeg,image/png,image/webp"
              enableCrop
              cropAspect={1}
              presets={[{ label: 'Default Studio Portrait', url: GENERATED_ASSETS.DEFAULT_PORTRAIT }]}
            />
          </div>
        </div>

        <FileUploadInput
          label="Hero Background Image (Optional subtle backdrop)"
          value={form.heroBgImage || ''}
          onChange={(url) => setForm({ ...form, heroBgImage: url })}
          folder="hero"
          accept="image/jpeg,image/png,image/webp"
          enableCrop
          cropAspect={16 / 9}
        />

        <FileUploadInput
          label="CV / Resume PDF"
          value={form.cvUrl}
          onChange={(url) => setForm({ ...form, cvUrl: url })}
          folder="cv"
          accept="application/pdf"
        />
      </section>

      {/* About Me Editable Content */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          About Me Content ({editLang.toUpperCase()})
        </h2>

        {editLang === 'en' ? (
          <>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Biography (EN)</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Academic Background (EN)</label>
                <textarea
                  rows={3}
                  value={form.academicBackground}
                  onChange={(e) => setForm({ ...form, academicBackground: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Career Objectives (EN)</label>
                <textarea
                  rows={3}
                  value={form.careerObjectives}
                  onChange={(e) => setForm({ ...form, careerObjectives: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Research Interests (EN)</label>
                <textarea
                  rows={2}
                  value={form.researchInterests}
                  onChange={(e) => setForm({ ...form, researchInterests: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Professional Strengths (EN)</label>
                <textarea
                  rows={2}
                  value={form.strengths}
                  onChange={(e) => setForm({ ...form, strengths: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Biography (বাংলা)</label>
              <textarea
                rows={3}
                value={form.bioBn || ''}
                onChange={(e) => setForm({ ...form, bioBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Academic Background (বাংলা)</label>
                <textarea
                  rows={3}
                  value={form.academicBackgroundBn || ''}
                  onChange={(e) => setForm({ ...form, academicBackgroundBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Career Objectives (বাংলা)</label>
                <textarea
                  rows={3}
                  value={form.careerObjectivesBn || ''}
                  onChange={(e) => setForm({ ...form, careerObjectivesBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Research Interests (বাংলা)</label>
                <textarea
                  rows={2}
                  value={form.researchInterestsBn || ''}
                  onChange={(e) => setForm({ ...form, researchInterestsBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Professional Strengths (বাংলা)</label>
                <textarea
                  rows={2}
                  value={form.strengthsBn || ''}
                  onChange={(e) => setForm({ ...form, strengthsBn: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
                />
              </div>
            </div>
          </>
        )}
      </section>

      {/* Contact & Social */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Contact &amp; Social Links
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="email"
            placeholder="Public Contact Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
          <input
            type="text"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
          <input
            type="text"
            placeholder="WhatsApp Number (+880...)"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="url"
            placeholder="LinkedIn Profile URL"
            value={form.linkedinUrl}
            onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
          <input
            type="url"
            placeholder="GitHub Profile URL"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
        </div>
      </section>

      {/* SEO & Site Defaults */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          SEO &amp; Site Defaults
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">SEO Page Title</label>
            <input
              type="text"
              required
              value={seoForm.seoTitle}
              onChange={(e) => setSeoForm({ ...seoForm, seoTitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Canonical URL (GitHub Pages / Custom Domain)</label>
            <input
              type="url"
              placeholder="https://username.github.io/naim-portfolio/"
              value={seoForm.canonicalUrl}
              onChange={(e) => setSeoForm({ ...seoForm, canonicalUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">SEO Meta Description</label>
          <textarea
            rows={2}
            required
            value={seoForm.seoDescription}
            onChange={(e) => setSeoForm({ ...seoForm, seoDescription: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Custom Domain (e.g., naimstats.com)"
            value={seoForm.customDomain}
            onChange={(e) => setSeoForm({ ...seoForm, customDomain: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          />
          <select
            value={seoForm.defaultTheme}
            onChange={(e) => setSeoForm({ ...seoForm, defaultTheme: e.target.value as ThemeMode })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          >
            <option value="dark">Default Theme: Dark</option>
            <option value="light">Default Theme: Light</option>
          </select>
          <select
            value={seoForm.defaultLanguage}
            onChange={(e) => setSeoForm({ ...seoForm, defaultLanguage: e.target.value as Language })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm"
          >
            <option value="en">Default Language: English</option>
            <option value="bn">Default Language: বাংলা</option>
          </select>
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 min-h-[44px] rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-sm hover:bg-[#0D9488] cursor-pointer"
      >
        {saving ? 'Saving...' : 'Save Profile & SEO Settings'}
      </button>
    </form>
  );
}
