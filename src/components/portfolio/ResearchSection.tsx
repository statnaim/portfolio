import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, FileDown, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { trackPublicEvent } from '../../services/analyticsService';
import { ResearchItem } from '../../types/portfolio';
import { navigateTo } from '../../utils/router';
import { isSafeUrl } from '../../utils/validation';
import { ListRowSkeleton } from '../common/Skeletons';

interface ResearchSectionProps {
  items: ResearchItem[];
  loading: boolean;
  standalone?: boolean;
}

export function ResearchSection({ items, loading, standalone = false }: ResearchSectionProps) {
  const { lang, t, isAdmin } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activePaper, setActivePaper] = useState<ResearchItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((r) => r.category).filter(Boolean)));
    return ['All', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .filter((r) => (selectedCategory === 'All' ? true : r.category === selectedCategory))
      .filter((r) => {
        if (!q) return true;
        const haystack = `${r.title} ${r.titleBn || ''} ${r.authors} ${r.keywords.join(' ')} ${
          r.publicationName || ''
        }`.toLowerCase();
        return haystack.includes(q);
      });
  }, [items, selectedCategory, searchQuery]);

  const handlePdfDownload = (item: ResearchItem) => {
    void trackPublicEvent({
      eventType: 'research_pdf_click',
      page: standalone ? '/research' : '/',
      contentId: item.id,
      contentTitle: item.title,
      isAdminContext: isAdmin,
    });
  };

  return (
    <section
      id="research"
      className="site-section border-b border-slate-200 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
              {t('research.heading')}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('research.subheading')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('research.searchPlaceholder')}
                aria-label={t('research.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#14B8A6]"
              />
            </div>

            {!standalone && items.length > 0 && (
              <button
                type="button"
                onClick={() => navigateTo('/research')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t('research.viewArchive')}
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Research categories"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#111C2E] border border-slate-200 dark:border-slate-800 mb-8 w-fit max-w-full"
          >
            {categories.map((cat) => {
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
        )}

        {loading ? (
          <ListRowSkeleton count={2} />
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-10 text-center">
            <BookOpen className="w-9 h-9 text-[#3B82F6] mx-auto mb-3 opacity-85" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
              {t('research.emptyTitle')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              {t('research.emptyBody')}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {t('common.noResults')}
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((paper) => {
              const title = lang === 'bn' && paper.titleBn ? paper.titleBn : paper.title;
              const abstract =
                lang === 'bn' && paper.abstractBn ? paper.abstractBn : paper.abstract;

              return (
                <article
                  key={paper.id}
                  className="site-card border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 sm:p-7 hover:border-[#3B82F6]/50 transition-colors"
                >
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <span className="font-semibold text-[#3B82F6]">{paper.status}</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.category}</span>
                    {paper.publicationDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{paper.publicationDate}</span>
                      </>
                    )}
                    {paper.publicationName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{paper.publicationName}</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white mb-2">
                    {title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-3">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {t('research.authors')}:
                    </span>{' '}
                    {paper.authors}
                    {paper.doi && (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span className="font-mono text-xs">DOI: {paper.doi}</span>
                      </>
                    )}
                  </p>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-4">
                    {abstract}
                  </p>

                  {paper.keywords.length > 0 && (
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-5">
                      {paper.keywords.join(' · ')}
                    </p>
                  )}

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActivePaper(paper)}
                      className="site-btn-primary px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t('research.readAbstract')}
                    </button>

                    {isSafeUrl(paper.pdfUrl) && (
                      <a
                        href={paper.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handlePdfDownload(paper)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#14B8A6] transition-colors whitespace-nowrap"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
                        {t('research.downloadPdf')}
                      </a>
                    )}

                    {isSafeUrl(paper.publicationUrl) && (
                      <a
                        href={paper.publicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#3B82F6] transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
                        {t('research.openPublication')}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Abstract & References Modal */}
      {activePaper && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="research-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setActivePaper(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#3B82F6]">{activePaper.status}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{activePaper.category}</span>
                {activePaper.publicationDate && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">{activePaper.publicationDate}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActivePaper(null)}
                aria-label={t('common.close')}
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[78vh] overflow-y-auto p-6 space-y-5">
              <h3
                id="research-modal-title"
                className="font-display text-2xl font-bold text-slate-900 dark:text-white"
              >
                {lang === 'bn' && activePaper.titleBn ? activePaper.titleBn : activePaper.title}
              </h3>

              <div className="text-sm text-slate-600 dark:text-slate-300 space-y-1">
                <p>
                  <strong className="text-slate-900 dark:text-white">{t('research.authors')}:</strong>{' '}
                  {activePaper.authors}
                </p>
                {activePaper.publicationName && (
                  <p>
                    <strong className="text-slate-900 dark:text-white">{t('research.venue')}:</strong>{' '}
                    {activePaper.publicationName}
                  </p>
                )}
                {activePaper.doi && (
                  <p className="font-mono text-xs">
                    <strong>{t('research.doi')}:</strong> {activePaper.doi}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Abstract
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {lang === 'bn' && activePaper.abstractBn
                    ? activePaper.abstractBn
                    : activePaper.abstract}
                </p>
              </div>

              {activePaper.references.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
                    {t('research.references')}
                  </h4>
                  <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {activePaper.references.map((ref, idx) => (
                      <li key={idx}>
                        <span>{ref.label}</span>
                        {isSafeUrl(ref.url) && (
                          <>
                            {' '}
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#14B8A6] hover:underline break-all"
                            >
                              [{ref.url}]
                            </a>
                          </>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
                {isSafeUrl(activePaper.pdfUrl) && (
                  <a
                    href={activePaper.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handlePdfDownload(activePaper)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14B8A6] text-slate-950 font-semibold text-xs hover:bg-[#0D9488]"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    {t('research.downloadPdf')}
                  </a>
                )}
                {isSafeUrl(activePaper.publicationUrl) && (
                  <a
                    href={activePaper.publicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs hover:border-[#3B82F6]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {t('research.openPublication')}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
