import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { trackPublicEvent } from '../services/analyticsService';
import { fetchPublicProjects } from '../services/portfolioService';
import { ProjectItem } from '../types/portfolio';
import { navigateTo } from '../utils/router';
import { isSafeUrl } from '../utils/validation';
import { SafeImage } from '../components/common/SafeImage';

export function ProjectDetailPage({ slug }: { slug?: string }) {
  const { lang, t, isAdmin } = useApp();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const list = await fetchPublicProjects();
        if (!active) return;
        const found =
          list.find((p) => p.slug === slug || p.id === slug) || (slug ? null : list[0] || null);
        setProject(found);
        if (found) {
          void trackPublicEvent({
            eventType: 'page_view',
            page: `/project/${found.slug || found.id}`,
            contentId: found.id,
            contentTitle: found.title,
            isAdminContext: isAdmin,
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug, isAdmin]);

  return (
    <main className="py-14 lg:py-20 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('common.backHome')}
        </button>

        {loading ? (
          <div className="h-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] animate-pulse" />
        ) : !project ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-10 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {t('common.noResults')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t('projects.emptyBody')}
            </p>
          </div>
        ) : (
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden">
            {project.imageUrl && (
              <div className="aspect-[16/9] border-b border-slate-200 dark:border-slate-800">
                <SafeImage
                  src={project.imageUrl}
                  alt={project.title}
                  fallbackTitle={project.title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-7 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                {project.featured && (
                  <>
                    <span className="font-semibold text-[#14B8A6]">{t('projects.featured')}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{project.category}</span>
                {project.projectDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.projectDate}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance">
                {lang === 'bn' && project.titleBn ? project.titleBn : project.title}
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'bn' && project.descriptionBn
                  ? project.descriptionBn
                  : project.description}
              </p>

              {(project.problem || project.problemBn) && (
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.problem')}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {lang === 'bn' && project.problemBn ? project.problemBn : project.problem}
                  </p>
                </div>
              )}

              {(project.solution || project.solutionBn) && (
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.solution')}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {lang === 'bn' && project.solutionBn ? project.solutionBn : project.solution}
                  </p>
                </div>
              )}

              {(project.results || project.resultsBn) && (
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.results')}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {lang === 'bn' && project.resultsBn ? project.resultsBn : project.results}
                  </p>
                </div>
              )}

              {project.tools.length > 0 && (
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.tools')}
                  </h2>
                  <p className="text-sm font-mono text-slate-600 dark:text-slate-300">
                    {project.tools.join(' · ')}
                  </p>
                </div>
              )}

              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                {isSafeUrl(project.demoUrl) && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-btn-primary inline-flex items-center gap-2 px-5 py-2.5 font-semibold text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t('projects.liveDemo')}
                  </a>
                )}
                {isSafeUrl(project.sourceUrl) && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm hover:border-[#14B8A6]"
                  >
                    <Github className="w-4 h-4" />
                    {t('projects.sourceCode')}
                  </a>
                )}
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
