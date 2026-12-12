import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { trackPublicEvent } from '../services/analyticsService';
import { fetchPublicBlogs } from '../services/portfolioService';
import { BlogArticle } from '../types/portfolio';
import { navigateTo } from '../utils/router';
import { BlogSection } from '../components/portfolio/BlogSection';

export function BlogListPage() {
  const { t, isAdmin, analyticsConsent } = useApp();
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchPublicBlogs()
      .then((res) => {
        if (active) setArticles(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (analyticsConsent === 'accepted') {
      void trackPublicEvent({ eventType: 'page_view', page: '/blog', isAdminContext: isAdmin });
    }
  }, [analyticsConsent, isAdmin]);

  return (
    <main className="min-h-[70vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <button
          type="button"
          onClick={() => navigateTo('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#14B8A6] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t('common.backHome')}
        </button>
      </div>
      <BlogSection articles={articles} loading={loading} standalone />
    </main>
  );
}
