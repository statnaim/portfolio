import { useEffect, useMemo, useRef } from 'react';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AnalyticsEvent } from '../../types/portfolio';
import { formatDateReadable } from '../../utils/validation';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export function AdminAnalytics({ events }: { events: AnalyticsEvent[] }) {
  const { theme, lang } = useApp();
  const chartRef = useRef<HTMLCanvasElement | null>(null);

  const metrics = useMemo(() => {
    const pageViews = events.filter((e) => e.eventType === 'page_view');
    const uniqueSessions = new Set(events.map((e) => e.anonymousSessionId)).size;
    const projectClicks = events.filter((e) => e.eventType === 'project_click').length;
    const pdfClicks = events.filter((e) => e.eventType === 'research_pdf_click').length;
    const cvDownloads = events.filter((e) => e.eventType === 'cv_download').length;
    const contactSubmissions = events.filter((e) => e.eventType === 'contact_submission').length;

    const pageMap = new Map<string, number>();
    pageViews.forEach((pv) => {
      pageMap.set(pv.page, (pageMap.get(pv.page) || 0) + 1);
    });
    const topPages = Array.from(pageMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      totalEvents: events.length,
      pageViewsCount: pageViews.length,
      uniqueSessions,
      projectClicks,
      pdfClicks,
      cvDownloads,
      contactSubmissions,
      topPages,
    };
  }, [events]);

  useEffect(() => {
    if (!chartRef.current || events.length === 0) return;
    const labelColor = theme === 'dark' ? '#CBD5E1' : '#475569';
    const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';

    const chart = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: [
          'Page Views',
          'Project Clicks',
          'Research PDF Clicks',
          'CV Downloads',
          'Contact Submissions',
        ],
        datasets: [
          {
            label: 'Consented Visitor Events',
            data: [
              metrics.pageViewsCount,
              metrics.projectClicks,
              metrics.pdfClicks,
              metrics.cvDownloads,
              metrics.contactSubmissions,
            ],
            backgroundColor: ['#14B8A6', '#3B82F6', '#0D9488', '#60A5FA', '#0F766E'],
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
    });

    return () => chart.destroy();
  }, [events.length, metrics, theme]);

  const exportCsv = () => {
    const header = 'eventType,page,contentTitle,anonymousSessionId\n';
    const rows = events
      .map((e) =>
        [
          e.eventType,
          `"${(e.page || '').replace(/"/g, '""')}"`,
          `"${(e.contentTitle || '').replace(/"/g, '""')}"`,
          e.anonymousSessionId,
        ].join(','),
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naim-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Privacy-Conscious Visitor Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Only consented public visitor events are recorded. Admin traffic is excluded.
          </p>
        </div>
        {events.length > 0 && (
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:border-[#14B8A6] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Page Views', val: metrics.pageViewsCount },
          { label: 'Unique Sessions (Consent)', val: metrics.uniqueSessions },
          { label: 'Project Clicks', val: metrics.projectClicks },
          { label: 'Research PDF Clicks', val: metrics.pdfClicks },
          { label: 'CV Downloads', val: metrics.cvDownloads },
          { label: 'Contact Submissions', val: metrics.contactSubmissions },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{item.label}</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {item.val}
            </p>
          </div>
        ))}
      </div>

      {/* Breakdown Chart */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
          Interaction Breakdown
        </h3>
        {events.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No visitor analytics recorded yet. Events appear here once public visitors consent to anonymous analytics.
          </p>
        ) : (
          <div className="h-64">
            <canvas ref={chartRef} />
          </div>
        )}
      </div>

      {/* Top Pages & Raw Event Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            Most Viewed Pages
          </h3>
          {metrics.topPages.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No page views recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {metrics.topPages.map(([pg, count]) => (
                <div key={pg} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="font-mono text-xs text-slate-700 dark:text-slate-200">{pg}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#14B8A6]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            Recent Visitor Events
          </h3>
          {events.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No events recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-64 overflow-y-auto">
              {events.slice(0, 15).map((ev, idx) => (
                <div key={ev.id || idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-[#3B82F6]">{ev.eventType}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="text-slate-700 dark:text-slate-300 truncate">
                      {ev.contentTitle || ev.page}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-400 shrink-0">
                    {formatDateReadable(ev.timestamp, lang)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
