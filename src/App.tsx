import { ConsentBanner } from './components/common/ConsentBanner';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Footer } from './components/common/Footer';
import { Navbar } from './components/common/Navbar';
import { ToastContainer } from './components/common/ToastContainer';
import { AppProvider } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { BlogListPage } from './pages/BlogListPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ResearchPage } from './pages/ResearchPage';
import { useAppRoute } from './utils/router';

function AppShell() {
  const route = useAppRoute();

  if (route.view === 'admin') {
    return (
      <>
        <AdminPage />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1220] text-[#1E293B] dark:text-slate-100">
      <Navbar currentView={route.view} />
      <div className="flex-1">
        {route.view === 'home' && <HomePage />}
        {route.view === 'project' && <ProjectDetailPage slug={route.param} />}
        {route.view === 'research' && <ResearchPage />}
        {route.view === 'blog' && <BlogListPage />}
        {route.view === 'blog-post' && <BlogPostPage slug={route.param} />}
        {route.view === 'not-found' && <NotFoundPage />}
      </div>
      <Footer />
      <ConsentBanner />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
