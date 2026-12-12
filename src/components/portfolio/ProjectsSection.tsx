import { useMemo, useState } from 'react';
import { ExternalLink, FolderKanban, Github, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { trackPublicEvent } from '../../services/analyticsService';
import { PROJECT_CATEGORIES, ProjectItem } from '../../types/portfolio';
import { navigateTo } from '../../utils/router';
import { isSafeUrl } from '../../utils/validation';
import { SafeImage } from '../common/SafeImage';
import { CardGridSkeleton } from '../common/Skeletons';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  loading: boolean;
}

export function ProjectsSection({ projects, loading }: ProjectsSectionProps) {
  const { lang, t, isAdmin, settings } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const gridColsClass =
    settings.layout?.projectGridCols === 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
  const cardPad = settings.layout?.cardLayout === 'compact' ? 'p-4' : 'p-6';

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects
      .filter((p) => (selectedCategory === 'All' ? true : p.category === selectedCategory))
      .filter((p) => {
        if (!q) return true;
        const title = `${p.title} ${p.titleBn || ''}`.toLowerCase();
        const desc = `${p.description} ${p.descriptionBn || ''}`.toLowerCase();
        const tools = p.tools.join(' ').toLowerCase();
        return title.includes(q) || desc.includes(q) || tools.includes(q);
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [projects, selectedCategory, searchQuery]);

  const handleOpenProject = (project: ProjectItem) => {
    void trackPublicEvent({
      eventType: 'project_click',
      page: '/',
      contentId: project.id,
      contentTitle: project.title,
      isAdminContext: isAdmin,
    });
    setActiveProject(project);
  };

  return (
    <section id="projects" className="site-section border-b border-slate-200 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
              {t('projects.heading')}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('projects.subheading')}
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('projects.searchPlaceholder')}
              aria-label={t('projects.searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#14B8A6]"
            />
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Project categories"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 mb-10 w-fit max-w-full"
        >
          {['All', ...PROJECT_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#0B1220] text-[#0F766E] dark:text-[#14B8A6] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat === 'All' ? t('common.all') : cat}
              </button>
            );
          })}
        </div>

        {/* Grid / Empty / Loading */}
        {loading ? (
          <CardGridSkeleton count={3} />
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-10 text-center">
            <FolderKanban className="w-9 h-9 text-[#14B8A6] mx-auto mb-3 opacity-85" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
              {t('projects.emptyTitle')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              {t('projects.emptyBody')}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {t('common.noResults')}
          </div>
        ) : (
          <div className={gridColsClass}>
            {filtered.map((project) => {
              const title = lang === 'bn' && project.titleBn ? project.titleBn : project.title;
              const desc =
                lang === 'bn' && project.descriptionBn ? project.descriptionBn : project.description;

              return (
                <article
                  key={project.id}
                  className="site-card flex flex-col border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden hover:border-[#14B8A6]/50 transition-colors"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    <SafeImage
                      src={project.imageUrl}
                      alt={title}
                      fallbackTitle={title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className={`${cardPad} flex flex-col flex-1`}>
                    {/* Unboxed Metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      {project.featured && (
                        <>
                          <span className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                            {t('projects.featured')}
                          </span>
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

                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 line-clamp-3">
                      {desc}
                    </p>

                    {project.tools.length > 0 && (
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-5">
                        {project.tools.join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenProject(project)}
                        className="text-sm font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {t('common.viewDetails')}
                      </button>

                      <div className="flex items-center gap-3">
                        {isSafeUrl(project.demoUrl) && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${title} ${t('projects.liveDemo')}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#3B82F6]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('projects.liveDemo')}</span>
                          </a>
                        )}
                        {isSafeUrl(project.sourceUrl) && (
                          <a
                            href={project.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${title} ${t('projects.sourceCode')}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#14B8A6]"
                          >
                            <Github className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('projects.sourceCode')}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span>{activeProject.category}</span>
                {activeProject.projectDate && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeProject.projectDate}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label={t('common.close')}
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[78vh] overflow-y-auto p-6 space-y-6">
              {activeProject.imageUrl && (
                <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={activeProject.imageUrl}
                    alt={activeProject.title}
                    fallbackTitle={activeProject.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-3"
                >
                  {lang === 'bn' && activeProject.titleBn
                    ? activeProject.titleBn
                    : activeProject.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {lang === 'bn' && activeProject.descriptionBn
                    ? activeProject.descriptionBn
                    : activeProject.description}
                </p>
              </div>

              {(activeProject.problem || activeProject.problemBn) && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.problem')}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {lang === 'bn' && activeProject.problemBn
                      ? activeProject.problemBn
                      : activeProject.problem}
                  </p>
                </div>
              )}

              {(activeProject.solution || activeProject.solutionBn) && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.solution')}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {lang === 'bn' && activeProject.solutionBn
                      ? activeProject.solutionBn
                      : activeProject.solution}
                  </p>
                </div>
              )}

              {(activeProject.results || activeProject.resultsBn) && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.results')}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {lang === 'bn' && activeProject.resultsBn
                      ? activeProject.resultsBn
                      : activeProject.results}
                  </p>
                </div>
              )}

              {activeProject.tools.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    {t('projects.tools')}
                  </h4>
                  <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                    {activeProject.tools.join(' · ')}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  {isSafeUrl(activeProject.demoUrl) && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t('projects.liveDemo')}
                    </a>
                  )}
                  {isSafeUrl(activeProject.sourceUrl) && (
                    <a
                      href={activeProject.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs hover:border-[#14B8A6]"
                    >
                      <Github className="w-3.5 h-3.5" />
                      {t('projects.sourceCode')}
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const slug = activeProject.slug || activeProject.id;
                    setActiveProject(null);
                    navigateTo(`/project/${encodeURIComponent(slug)}`);
                  }}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline underline-offset-4 cursor-pointer"
                >
                  Open Standalone Page
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
