import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart2,
  BookOpen,
  BookText,
  ExternalLink,
  FolderKanban,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Moon,
  Palette,
  ShieldAlert,
  Sun,
  UserCog,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../firebase/config';
import {
  fetchAllBlogsAdmin,
  fetchAllCertificatesAdmin,
  fetchAllEducationAdmin,
  fetchAllMediaAdmin,
  fetchAllMessagesAdmin,
  fetchAllProjectsAdmin,
  fetchAllResearchAdmin,
  fetchAllSkillsAdmin,
  fetchAnalyticsEventsAdmin,
} from '../services/portfolioService';
import {
  AnalyticsEvent,
  BlogArticle,
  CertificateItem,
  ContactMessage,
  EducationItem,
  MediaAsset,
  ProjectItem,
  ResearchItem,
  SkillItem,
} from '../types/portfolio';
import { navigateTo } from '../utils/router';
import { AdminAnalytics } from '../components/admin/AdminAnalytics';
import { AdminBlogs } from '../components/admin/AdminBlogs';
import { AdminCustomizer } from '../components/admin/AdminCustomizer';
import { AdminEducationCerts } from '../components/admin/AdminEducationCerts';
import { AdminMediaLibrary } from '../components/admin/AdminMediaLibrary';
import { AdminMessages } from '../components/admin/AdminMessages';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminProfileSettings } from '../components/admin/AdminProfileSettings';
import { AdminProjects } from '../components/admin/AdminProjects';
import { AdminResearch } from '../components/admin/AdminResearch';
import { AdminSetupGuide } from '../components/admin/AdminSetupGuide';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'customizer'
  | 'media'
  | 'projects'
  | 'research'
  | 'blogs'
  | 'education'
  | 'messages'
  | 'analytics'
  | 'guide';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    adminCheckLoading,
    signInWithGoogle,
    logout,
    theme,
    toggleTheme,
    lang,
    toggleLang,
    t,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [research, setResearch] = useState<ResearchItem[]>([]);
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEvent[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const firebaseReady = isFirebaseConfigured();

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [p, r, b, e, c, s, m, a, med] = await Promise.all([
        fetchAllProjectsAdmin(),
        fetchAllResearchAdmin(),
        fetchAllBlogsAdmin(),
        fetchAllEducationAdmin(),
        fetchAllCertificatesAdmin(),
        fetchAllSkillsAdmin(),
        fetchAllMessagesAdmin(),
        fetchAnalyticsEventsAdmin(),
        fetchAllMediaAdmin(),
      ]);
      setProjects(p);
      setResearch(r);
      setBlogs(b);
      setEducation(e);
      setCertificates(c);
      setSkills(s);
      setMessages(m);
      setAnalytics(a);
      setMedia(med);
    } catch {
      showToast(
        lang === 'bn'
          ? 'Firestore ডেটা লোড করা যায়নি। অনুগ্রহ করে firestore.rules ডিপ্লয় হয়েছে কিনা যাচাই করুন।'
          : 'Unable to load Firestore admin collections. Ensure Cloud Firestore is enabled and firestore.rules are deployed.',
        'error',
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, lang, showToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  // Auth loading gate
  if (!authReady || adminCheckLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220] px-4">
        <div className="text-sm text-slate-600 dark:text-slate-300">{t('common.loading')}</div>
      </main>
    );
  }

  // Unauthenticated view
  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220] px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
              NAIM
            </span>
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="text-xs font-medium text-[#14B8A6] hover:underline cursor-pointer"
            >
              {t('common.backHome')}
            </button>
          </div>

          {!firebaseReady && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-600 dark:text-amber-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Firebase project configuration appears incomplete in{' '}
                <code className="font-mono">firebase-applet-config.json</code>. Configure Firebase
                credentials before signing in.
              </span>
            </div>
          )}

          <div className="space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#14B8A6]/15 text-[#14B8A6] flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {t('admin.signInTitle')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('admin.signInDesc')}
            </p>
          </div>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3 px-5 rounded-xl bg-[#14B8A6] text-slate-950 font-semibold text-sm hover:bg-[#0D9488] transition-colors cursor-pointer"
          >
            {t('admin.signInBtn')}
          </button>
        </div>
      </main>
    );
  }

  // Signed in, but NOT authorized admin
  if (!isAdmin) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220] px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-white dark:bg-[#111C2E] p-8 space-y-5 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Unauthorized Account
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t('admin.unauthorized')} ({user.email})
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 cursor-pointer"
            >
              {t('admin.signOut')}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              {t('common.backHome')}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: t('admin.nav.overview'), icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: t('admin.nav.profile'), icon: <UserCog className="w-4 h-4" /> },
    { id: 'customizer', label: t('admin.nav.customizer'), icon: <Palette className="w-4 h-4" /> },
    { id: 'media', label: t('admin.nav.media'), icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'projects', label: t('admin.nav.projects'), icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'research', label: t('admin.nav.research'), icon: <BookOpen className="w-4 h-4" /> },
    { id: 'blogs', label: t('admin.nav.blogs'), icon: <BookText className="w-4 h-4" /> },
    { id: 'education', label: t('admin.nav.education'), icon: <GraduationCap className="w-4 h-4" /> },
    {
      id: 'messages',
      label: t('admin.nav.messages'),
      icon: <Mail className="w-4 h-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: 'analytics', label: t('admin.nav.analytics'), icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'guide', label: t('admin.nav.guide'), icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label || '';

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1220] text-[#1E293B] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] shrink-0">
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t('admin.title')}
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#14B8A6]/12 text-[#0F766E] dark:text-[#14B8A6]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#14B8A6]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="px-2 text-xs text-slate-500 dark:text-slate-400 truncate">
            {user.email}
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t('admin.signOut')}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 bg-white dark:bg-[#111C2E] border-r border-slate-200 dark:border-slate-800 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="font-display font-bold">{t('admin.title')}</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#14B8A6]/12 text-[#14B8A6]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="font-mono text-xs text-[#14B8A6]">{item.badge}</span>
                  )}
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {t('admin.signOut')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              {t('lang.switch')}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14B8A6] text-slate-950 text-xs font-semibold hover:bg-[#0D9488] cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {lang === 'bn' ? 'পাবলিক সাইট' : 'Public Site'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {!firebaseReady && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-600 dark:text-amber-300 flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Firebase is not fully configured in{' '}
                <code className="font-mono">firebase-applet-config.json</code>. Data operations may
                fail until configured.
              </span>
            </div>
          )}

          {loadingData && projects.length === 0 && blogs.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('common.loading')}
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <AdminOverview
                  projects={projects}
                  research={research}
                  blogs={blogs}
                  messages={messages}
                  analytics={analytics}
                />
              )}
              {activeTab === 'profile' && <AdminProfileSettings />}
              {activeTab === 'customizer' && <AdminCustomizer />}
              {activeTab === 'media' && (
                <AdminMediaLibrary mediaList={media} onMediaChange={setMedia} />
              )}
              {activeTab === 'projects' && (
                <AdminProjects projects={projects} onRefresh={loadAdminData} />
              )}
              {activeTab === 'research' && (
                <AdminResearch items={research} onRefresh={loadAdminData} />
              )}
              {activeTab === 'blogs' && (
                <AdminBlogs articles={blogs} onRefresh={loadAdminData} />
              )}
              {activeTab === 'education' && (
                <AdminEducationCerts
                  education={education}
                  certificates={certificates}
                  skills={skills}
                  onRefresh={loadAdminData}
                />
              )}
              {activeTab === 'messages' && (
                <AdminMessages messages={messages} onRefresh={loadAdminData} />
              )}
              {activeTab === 'analytics' && <AdminAnalytics events={analytics} />}
              {activeTab === 'guide' && <AdminSetupGuide />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
