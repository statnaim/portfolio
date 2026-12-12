import { useEffect, useState } from 'react';
import { ArrowLeft, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { trackPublicEvent } from '../services/analyticsService';
import { fetchPublicBlogs } from '../services/portfolioService';
import { BlogArticle } from '../types/portfolio';
import { SafeMarkdown } from '../utils/markdown';
import { navigateTo } from '../utils/router';
import { formatDateReadable } from '../utils/validation';
import { SafeImage } from '../components/common/SafeImage';

export function BlogPostPage({ slug }: { slug?: string }) {
  const { lang, t, isAdmin, showToast } = useApp();
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const list = await fetchPublicBlogs();
        if (!active) return;
        setArticles(list);
        const found =
          list.find((a) => a.slug === slug || a.id === slug) || (slug ? null : list[0] || null);
        setArticle(found);
        if (found) {
          void trackPublicEvent({
            eventType: 'page_view',
            page: `/blog/${found.slug || found.id}`,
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

  const related = article
    ? articles
        .filter((a) => a.id !== article.id && a.category === article.category)
        .slice(0, 3)
    : [];

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(t('blog.linkCopied'), 'success');
    } catch {
      showToast(window.location.href, 'info');
    }
  };

  return (
    <main className="py-14 lg:py-20 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={() => navigateTo('/blog')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t('blog.viewAll')}
          </button>

          {article && (
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#14B8A6] cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t('blog.copyLink')}
            </button>
          )}
        </div>

        {loading ? (
          <div className="h-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] animate-pulse" />
        ) : !article ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-10 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {t('common.noResults')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('blog.emptyBody')}</p>
          </div>
        ) : (
          <div className="space-y-12">
            <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] overflow-hidden">
              {article.coverImage && (
                <div className="aspect-[16/9] border-b border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={article.coverImage}
                    alt={article.title}
                    fallbackTitle={article.title}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-7 sm:p-10">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                  <span className="font-semibold text-[#14B8A6]">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {article.readingTimeMinutes} {t('blog.minRead')}
                  </span>
                  {formatDateReadable(article.publishedAt || article.createdAt, lang) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatDateReadable(article.publishedAt || article.createdAt, lang)}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white text-balance mb-4">
                  {lang === 'bn' && article.titleBn ? article.titleBn : article.title}
                </h1>

                {article.tags.length > 0 && (
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
                    {article.tags.join(' · ')}
                  </p>
                )}

                <SafeMarkdown
                  content={
                    lang === 'bn' && article.contentBn ? article.contentBn : article.content
                  }
                />
              </div>
            </article>

            {related.length > 0 && (
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-5">
                  {t('blog.related')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => navigateTo(`/blog/${encodeURIComponent(rel.slug || rel.id)}`)}
                      className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-5 hover:border-[#14B8A6] transition-colors cursor-pointer"
                    >
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                        {rel.category} · {rel.readingTimeMinutes} {t('blog.minRead')}
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white line-clamp-2">
                        {lang === 'bn' && rel.titleBn ? rel.titleBn : rel.title}
                      </h3>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
