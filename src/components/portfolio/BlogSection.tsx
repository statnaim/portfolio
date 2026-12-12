import { useMemo, useState } from 'react';
import { BookText, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BlogArticle } from '../../types/portfolio';
import { navigateTo } from '../../utils/router';
import { formatDateReadable } from '../../utils/validation';
import { SafeImage } from '../common/SafeImage';
import { CardGridSkeleton } from '../common/Skeletons';

interface BlogSectionProps {
  articles: BlogArticle[];
  loading: boolean;
  standalone?: boolean;
}

export function BlogSection({ articles, loading, standalone = false }: BlogSectionProps) {
  const { lang, t, settings } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const gridColsClass =
    settings.layout?.projectGridCols === 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
  const cardPad = settings.layout?.cardLayout === 'compact' ? 'p-4' : 'p-6';

  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category).filter(Boolean)));
    return ['All', ...unique];
  }, [articles]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles
      .filter((a) => (selectedCategory === 'All' ? true : a.category === selectedCategory))
      .filter((a) => {
        if (!q) return true;
        const haystack = `${a.title} ${a.titleBn || ''} ${a.excerpt} ${a.tags.join(' ')}`.toLowerCase();
        return haystack.includes(q);
      });
  }, [articles, selectedCategory, searchQuery]);

  const displayed = standalone ? filtered : filtered.slice(0, 6);

  return (
    <section id="blog" className="site-section border-b border-slate-200 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-3">
              {t('blog.heading')}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('blog.subheading')}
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
                placeholder={t('blog.searchPlaceholder')}
                aria-label={t('blog.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#14B8A6]"
              />
            </div>

            {!standalone && articles.length > 0 && (
              <button
                type="button"
                onClick={() => navigateTo('/blog')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t('blog.viewAll')}
              </button>
            )}
          </div>
        </div>

        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Blog categories"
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
          <CardGridSkeleton count={3} />
        ) : articles.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-10 text-center">
            <BookText className="w-9 h-9 text-[#14B8A6] mx-auto mb-3 opacity-85" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
              {t('blog.emptyTitle')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              {t('blog.emptyBody')}
            </p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {t('common.noResults')}
          </div>
        ) : (
          <div className={gridColsClass}>
            {displayed.map((post) => {
              const title = lang === 'bn' && post.titleBn ? post.titleBn : post.title;
              const excerpt = lang === 'bn' && post.excerptBn ? post.excerptBn : post.excerpt;
              const dateLabel = formatDateReadable(post.publishedAt || post.createdAt, lang);

              return (
                <article
                  key={post.id}
                  className="site-card flex flex-col border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden hover:border-[#14B8A6]/50 transition-colors"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    <SafeImage
                      src={post.coverImage}
                      alt={title}
                      fallbackTitle={title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={`${cardPad} flex flex-col flex-1`}>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-medium text-[#0F766E] dark:text-[#14B8A6]">
                        {post.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {post.readingTimeMinutes} {t('blog.minRead')}
                      </span>
                      {dateLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{dateLabel}</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-4">
                      {excerpt}
                    </p>

                    {post.tags.length > 0 && (
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-4">
                        {post.tags.join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => navigateTo(`/blog/${encodeURIComponent(post.slug || post.id)}`)}
                        className="text-sm font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {t('blog.readArticle')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
