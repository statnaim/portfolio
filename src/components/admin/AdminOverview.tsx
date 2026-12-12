import { useEffect, useMemo, useRef } from 'react';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { useApp } from '../../context/AppContext';
import {
  AnalyticsEvent,
  BlogArticle,
  ContactMessage,
  PROJECT_CATEGORIES,
  ProjectItem,
  ResearchItem,
} from '../../types/portfolio';
import { formatDateReadable, getTimestampMillis } from '../../utils/validation';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

interface AdminOverviewProps {
  projects: ProjectItem[];
  research: ResearchItem[];
  blogs: BlogArticle[];
  messages: ContactMessage[];
  analytics: AnalyticsEvent[];
}

export function AdminOverview({
  projects,
  research,
  blogs,
  messages,
  analytics,
}: AdminOverviewProps) {
  const { t, theme, lang } = useApp();
  const trendCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const categoryCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const contentCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const publishedBlogsCount = blogs.filter((b) => b.status === 'published').length;
  const pageViews = analytics.filter((a) => a.eventType === 'page_view');

  const monthlyVisits = useMemo(() => {
    const counts = new Map<string, number>();
    pageViews.forEach((evt) => {
      const ms = getTimestampMillis(evt.timestamp);
      if (!ms) return;
      const d = new Date(ms);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const sorted = Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    return {
      labels: sorted.map(([k]) => k),
      values: sorted.map(([, v]) => v),
    };
  }, [pageViews]);

  const categoryCounts = useMemo(() => {
    return PROJECT_CATEGORIES.map((cat) => ({
      cat,
      count: projects.filter((p) => p.category === cat).length,
    })).filter((x) => x.count > 0);
  }, [projects]);

  useEffect(() => {
    const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';
    const labelColor = theme === 'dark' ? '#CBD5E1' : '#475569';

    const charts: Chart[] = [];

    if (trendCanvasRef.current && monthlyVisits.labels.length > 0) {
      charts.push(
        new Chart(trendCanvasRef.current, {
          type: 'line',
          data: {
            labels: monthlyVisits.labels,
            datasets: [
              {
                label: 'Page Views',
                data: monthlyVisits.values,
                borderColor: '#14B8A6',
                backgroundColor: 'rgba(20, 184, 166, 0.15)',
                tension: 0.3,
                fill: true,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: labelColor } } },
            scales: {
              x: { ticks: { color: labelColor }, grid: { color: gridColor } },
              y: { beginAtZero: true, ticks: { color: labelColor, precision: 0 }, grid: { color: gridColor } },
            },
          },
        }),
      );
    }

    if (categoryCanvasRef.current && categoryCounts.length > 0) {
      charts.push(
        new Chart(categoryCanvasRef.current, {
          type: 'doughnut',
          data: {
            labels: categoryCounts.map((c) => c.cat),
            datasets: [
              {
                data: categoryCounts.map((c) => c.count),
                backgroundColor: ['#14B8A6', '#3B82F6', '#0D9488', '#60A5FA', '#0F766E', '#2563EB', '#5EEAD4'],
                borderWidth: 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: { color: labelColor, boxWidth: 12 },
              },
            },
          },
        }),
      );
    }

    if (contentCanvasRef.current) {
      charts.push(
        new Chart(contentCanvasRef.current, {
          type: 'bar',
          data: {
            labels: ['Projects', 'Research', 'Published Blogs', 'Draft Blogs'],
            datasets: [
              {
                label: 'Count',
                data: [
                  projects.length,
                  research.length,
                  publishedBlogsCount,
                  blogs.length - publishedBlogsCount,
                ],
                backgroundColor: ['#14B8A6', '#3B82F6', '#0D9488', '#64748B'],
                borderRadius: 6,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: labelColor }, grid: { display: false } },
              y: { beginAtZero: true, ticks: { color: labelColor, precision: 0 }, grid: { color: gridColor } },
            },
          },
        }),
      );
    }

    return () => {
      charts.forEach((c) => c.destroy());
    };
  }, [monthlyVisits, categoryCounts, projects.length, research.length, blogs.length, publishedBlogsCount, theme]);

  const recentActivity = useMemo(() => {
    const events: { title: string; kind: string; time: number; dateLabel: string }[] = [];
    projects.forEach((p) => {
      const ms = getTimestampMillis(p.updatedAt || p.createdAt);
      events.push({
        title: p.title,
        kind: 'Project',
        time: ms,
        dateLabel: formatDateReadable(p.updatedAt || p.createdAt, lang),
      });
    });
    research.forEach((r) => {
      const ms = getTimestampMillis(r.updatedAt || r.createdAt);
      events.push({
        title: r.title,
        kind: 'Research',
        time: ms,
        dateLabel: formatDateReadable(r.updatedAt || r.createdAt, lang),
      });
    });
    blogs.forEach((b) => {
      const ms = getTimestampMillis(b.updatedAt || b.createdAt);
      events.push({
        title: b.title,
        kind: b.status === 'published' ? 'Published Blog' : 'Blog Draft',
        time: ms,
        dateLabel: formatDateReadable(b.updatedAt || b.createdAt, lang),
      });
    });
    messages.forEach((m) => {
      const ms = getTimestampMillis(m.createdAt);
      events.push({
        title: `Message: ${m.subject}`,
        kind: 'Contact',
        time: ms,
        dateLabel: formatDateReadable(m.createdAt, lang),
      });
    });
    return events.sort((a, b) => b.time - a.time).slice(0, 8);
  }, [projects, research, blogs, messages, lang]);

  const kpis = [
    { label: t('admin.kpi.projects'), value: projects.length },
    { label: t('admin.kpi.research'), value: research.length },
    { label: t('admin.kpi.blogs'), value: blogs.length },
    { label: t('admin.kpi.publishedBlogs'), value: publishedBlogsCount },
    { label: t('admin.kpi.messages'), value: messages.length },
    { label: t('admin.kpi.visits'), value: pageViews.length },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{kpi.label}</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Visitor Trends
          </h3>
          {monthlyVisits.labels.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 text-center px-4">
              No consented public visitor events recorded yet. Real page views will chart here automatically.
            </div>
          ) : (
            <div className="h-56">
              <canvas ref={trendCanvasRef} />
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Project Category Distribution
          </h3>
          {categoryCounts.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 text-center px-4">
              No projects created yet. Add projects to see real category distribution.
            </div>
          ) : (
            <div className="h-56">
              <canvas ref={categoryCanvasRef} />
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Content Publishing Statistics
          </h3>
          <div className="h-56">
            <canvas ref={contentCanvasRef} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
          Recent Activity
        </h3>
        {recentActivity.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No content or contact activity yet. Create your first project, research entry, or article to see real activity here.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentActivity.map((act, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white truncate">{act.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{act.kind}</p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {act.dateLabel || 'Recent'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
