import { useEffect, useRef } from 'react';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { trackPublicEvent } from '../../services/analyticsService';
import { GENERATED_ASSETS } from '../../types/portfolio';
import { isSafeUrl } from '../../utils/validation';
import { SafeImage } from '../common/SafeImage';

export function HeroSection() {
  const { profile, lang, t, isAdmin, showToast, settings } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let phase = 0;

    const points = Array.from({ length: 34 }, (_, i) => ({
      xNorm: (i + 0.5) / 34,
      jitter: Math.sin(i * 2.13) * 0.08,
      speed: 0.4 + (i % 5) * 0.15,
      radius: 2 + (i % 3),
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle coordinate grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Gaussian density curve 1 (Teal)
      const baseline = h * 0.78;
      const amp = h * 0.36;
      const mu = w * (0.55 + Math.sin(phase * 0.35) * 0.03);
      const sigma = w * 0.17;

      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const z = (x - mu) / sigma;
        const y = baseline - amp * Math.exp(-0.5 * z * z);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.24)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Secondary distribution curve (Cobalt Blue)
      const mu2 = w * (0.38 - Math.cos(phase * 0.28) * 0.03);
      const sigma2 = w * 0.21;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const z = (x - mu2) / sigma2;
        const y = baseline - amp * 0.68 * Math.exp(-0.5 * z * z);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Scatter observations along regression trend
      points.forEach((pt, idx) => {
        const px = pt.xNorm * w;
        const z = (px - mu) / sigma;
        const curveY = baseline - amp * Math.exp(-0.5 * z * z);
        const py = curveY + pt.jitter * h + Math.sin(phase * pt.speed + idx) * 5;
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(20, 184, 166, 0.28)' : 'rgba(59, 130, 246, 0.24)';
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        phase += 0.015;
        animationId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  const headingOverride = settings.contentOverrides?.[`hero.heading_${lang}`];
  const subtitleOverride = settings.contentOverrides?.[`hero.subtitle_${lang}`];
  const displayName =
    (headingOverride && headingOverride.trim()) ||
    (lang === 'bn' && profile.nameBn ? profile.nameBn : profile.name) ||
    'NAIM';
  const displayTitle =
    (subtitleOverride && subtitleOverride.trim()) ||
    (lang === 'bn' && profile.titleBn ? profile.titleBn : profile.title);
  const displayTagline = (lang === 'bn' && profile.taglineBn ? profile.taglineBn : profile.tagline);
  const displayIntro = (lang === 'bn' && profile.introBn ? profile.introBn : profile.intro);

  const heroLayout = settings.layout?.heroLayout || 'split';
  const hasHeroBg = isSafeUrl(profile.heroBgImage);
  const hasCv = isSafeUrl(profile.cvUrl);

  const handleCvClick = () => {
    if (!hasCv) {
      showToast(t('hero.cvUnavailable'), 'info');
      return;
    }
    void trackPublicEvent({
      eventType: 'cv_download',
      page: '/',
      contentId: 'cv',
      contentTitle: 'CV Download',
      isAdminContext: isAdmin,
    });
  };

  const renderActionsAndSocials = (centered = false) => (
    <>
      <div className={`flex flex-wrap items-center gap-3 mb-8 ${centered ? 'justify-center' : ''}`}>
        <a
          href="#projects"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="site-btn-primary inline-flex items-center gap-2 px-5 py-3 min-h-[44px] font-semibold text-sm transition-colors whitespace-nowrap"
        >
          {t('hero.exploreProjects')}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>

        {hasCv ? (
          <a
            href={profile.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCvClick}
            className="site-btn-outline inline-flex items-center gap-2 px-5 py-3 min-h-[44px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C2E] text-slate-900 dark:text-white font-semibold text-sm hover:border-[#14B8A6] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 site-accent-text" aria-hidden="true" />
            {t('hero.downloadCv')}
          </a>
        ) : (
          <button
            type="button"
            onClick={handleCvClick}
            className="site-btn-outline inline-flex items-center gap-2 px-5 py-3 min-h-[44px] border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-[#111C2E]/80 text-slate-600 dark:text-slate-300 font-medium text-sm hover:border-slate-400 dark:hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {t('hero.downloadCv')}
          </button>
        )}

        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="site-btn-outline inline-flex items-center gap-2 px-5 py-3 min-h-[44px] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:border-[#3B82F6] hover:text-[#3B82F6] transition-colors whitespace-nowrap"
        >
          {t('hero.contactMe')}
        </a>
      </div>

      <div className={`flex flex-wrap items-center gap-5 text-sm ${centered ? 'justify-center' : ''}`}>
        {isSafeUrl(profile.linkedinUrl) ? (
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] transition-colors"
          >
            <Linkedin className="w-4 h-4" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
        ) : (
          <span
            className="inline-flex items-center gap-2 text-slate-400 dark:text-slate-500"
            title={t('common.editableHint')}
          >
            <Linkedin className="w-4 h-4" aria-hidden="true" />
            <span>LinkedIn ({t('common.editableHint')})</span>
          </span>
        )}

        {isSafeUrl(profile.githubUrl) ? (
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] transition-colors"
          >
            <Github className="w-4 h-4" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        ) : (
          <span
            className="inline-flex items-center gap-2 text-slate-400 dark:text-slate-500"
            title={t('common.editableHint')}
          >
            <Github className="w-4 h-4" aria-hidden="true" />
            <span>GitHub ({t('common.editableHint')})</span>
          </span>
        )}

        {profile.email ? (
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{profile.email}</span>
          </a>
        ) : (
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{t('contact.emailLabel')}</span>
          </a>
        )}
      </div>
    </>
  );

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#0B1220]"
    >
      {/* Optional Uploaded Hero Background Image */}
      {hasHeroBg && (
        <img
          src={profile.heroBgImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15 dark:opacity-20 pointer-events-none"
        />
      )}

      {/* Subtle Animated Statistical Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
        {heroLayout === 'centered' ? (
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
            <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 border-[#14B8A6]/60 bg-white dark:bg-[#111C2E] overflow-hidden shadow-md mb-6">
              <SafeImage
                src={profile.profileImage || GENERATED_ASSETS.DEFAULT_PORTRAIT}
                alt={`${profile.name || 'NAIM'} — ${profile.title}`}
                fallbackTitle={profile.name || 'NAIM'}
                loading="eager"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <p className="text-xs sm:text-sm font-medium site-accent-text mb-3">
              {t('hero.affiliation')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white text-balance mb-3">
              {displayName}
            </h1>
            <p className="text-lg sm:text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4 text-balance">
              {displayTitle}
            </p>
            <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed max-w-2xl mb-4">
              {displayTagline}
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-8">
              {displayIntro}
            </p>
            {renderActionsAndSocials(true)}
          </div>
        ) : heroLayout === 'minimal' ? (
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium site-accent-text mb-3">
              {t('hero.affiliation')}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white text-balance mb-3">
              {displayName}
            </h1>
            <p className="text-lg sm:text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4 text-balance">
              {displayTitle}
            </p>
            <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed max-w-2xl mb-4">
              {displayTagline}
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-8">
              {displayIntro}
            </p>
            {renderActionsAndSocials(false)}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Typographic Anchor */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-medium site-accent-text mb-3">
                {t('hero.affiliation')}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white text-balance mb-3">
                {displayName}
              </h1>

              <p className="text-lg sm:text-xl font-semibold text-slate-700 dark:text-slate-200 mb-4 text-balance">
                {displayTitle}
              </p>

              <p className="text-base sm:text-lg font-medium text-slate-800 dark:text-slate-100 leading-relaxed max-w-2xl mb-4">
                {displayTagline}
              </p>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-8">
                {displayIntro}
              </p>

              {renderActionsAndSocials(false)}
            </div>

            {/* Right Portrait Card */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <div className="site-card w-full max-w-md lg:h-full min-h-[340px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden shadow-sm">
                <SafeImage
                  src={profile.profileImage || GENERATED_ASSETS.DEFAULT_PORTRAIT}
                  alt={`${profile.name || 'NAIM'} — ${profile.title}`}
                  fallbackTitle={profile.name || 'NAIM'}
                  loading="eager"
                  className="w-full h-full min-h-[340px] max-h-[460px] object-cover object-top"
                />
              </div>
            </div>
          </div>
        )}

        {/* Full-Width Focus Strip Below Hero Split */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'bn' ? 'একাডেমিক ক্ষেত্র' : 'Academic Focus'}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'পরিসংখ্যান বিভাগ' : 'Department of Statistics'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'bn' ? 'প্রতিষ্ঠান' : 'Institution'}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'খুলনা বিশ্ববিদ্যালয়' : 'Khulna University'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'bn' ? 'প্রাথমিক টুলস' : 'Core Computing'}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              R · Python · Excel · Web
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'bn' ? 'বিশ্লেষণ ক্ষেত্র' : 'Primary Interests'}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'গবেষণা ও ডেটা ভিজ্যুয়ালাইজেশন' : 'Research & Visualization'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
