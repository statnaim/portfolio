import { useEffect, useState } from 'react';

export interface AppRoute {
  view: 'home' | 'admin' | 'project' | 'research' | 'blog' | 'blog-post' | 'not-found';
  param?: string;
}

export function parseRoute(pathname: string, search: string, hash: string): AppRoute {
  // Support GitHub Pages 404 redirect stored path if present
  const cleanHash = hash.startsWith('#/') ? hash.slice(1) : '';
  const target = cleanHash || pathname;
  const normalized = target.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (normalized === '/' || normalized === '/index.html') {
    return { view: 'home' };
  }
  if (normalized === '/admin' || normalized === '/admin.html') {
    return { view: 'admin' };
  }
  if (normalized === '/research' || normalized === '/research.html') {
    return { view: 'research' };
  }
  if (normalized === '/blog' || normalized === '/blog.html') {
    return { view: 'blog' };
  }
  if (normalized === '/project' || normalized === '/project.html') {
    const slug = params.get('slug') || undefined;
    return { view: 'project', param: slug };
  }
  if (normalized.startsWith('/project/')) {
    return { view: 'project', param: decodeURIComponent(normalized.slice('/project/'.length)) };
  }
  if (normalized === '/blog-post' || normalized === '/blog-post.html') {
    const slug = params.get('slug') || undefined;
    return { view: 'blog-post', param: slug };
  }
  if (normalized.startsWith('/blog/')) {
    return { view: 'blog-post', param: decodeURIComponent(normalized.slice('/blog/'.length)) };
  }
  return { view: 'not-found' };
}

export function navigateTo(path: string) {
  if (window.location.pathname + window.location.search === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function useAppRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => {
    try {
      const redirected = sessionStorage.getItem('naim_spa_redirect');
      if (redirected) {
        sessionStorage.removeItem('naim_spa_redirect');
        window.history.replaceState({}, '', redirected);
      }
    } catch {
      // Ignore storage failures
    }
    return parseRoute(window.location.pathname, window.location.search, window.location.hash);
  });

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search, window.location.hash));
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  return route;
}
