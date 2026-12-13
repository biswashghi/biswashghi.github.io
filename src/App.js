import React, { Suspense, useEffect, useMemo } from 'react';
import {
  Navigate,
  Link,
  Outlet,
  ScrollRestoration,
  createBrowserRouter,
  useLocation,
} from 'react-router-dom';
import AdminSessionProvider from './components/Admin/AdminSessionProvider';

import { chapters, Mast, Heading, Pagination, usePageTurn } from './components/Sketchbook/Book';

const loadRoute = (loader) => async () => {
  const { default: Component } = await loader();
  return { Component };
};

// Entrance animations play once per page per session; later visits show the settled page.
function useFirstVisit(pathname) {
  const first = useMemo(() => {
    try {
      return !JSON.parse(sessionStorage.seenPages || '[]').includes(pathname);
    } catch {
      return true;
    }
  }, [pathname]);
  useEffect(() => {
    try {
      const seen = JSON.parse(sessionStorage.seenPages || '[]');
      if (!seen.includes(pathname)) sessionStorage.seenPages = JSON.stringify([...seen, pathname]);
    } catch {}
  }, [pathname]);
  return first;
}

const AppShell = () => {
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
  usePageTurn(pathname);
  const firstVisit = useFirstVisit(pathname);
  const index = chapters.findIndex((c) => c.path === pathname);
  const chapter = chapters[index];
  return (
    <>
      <ScrollRestoration getKey={(location) => (location.pathname === '/blog' ? '/blog' : location.key)} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {pathname === '/' ? (
        <Outlet />
      ) : (
        <div id="book">
          <Mast />
          <main id="main" tabIndex={-1}>
            <div id="page" className={[chapter && pathname.slice(1), !firstVisit && 'settled'].filter(Boolean).join(' ')}>
              {chapter && <Heading key={pathname} chapter={chapter} />}
              <Suspense fallback={<div aria-live="polite">Loading...</div>}>
                <Outlet />
              </Suspense>
              {chapter && <Pagination index={index} />}
            </div>
          </main>
          <footer className="colophon">
            <span>© {new Date().getFullYear()} Biswash Ghimire</span>
            <span>
              <a href="https://github.com/biswashghi/biswashghi.github.io">Source</a> · <Link to="/admin">Admin</Link>
            </span>
          </footer>
        </div>
      )}
    </>
  );
};

export const router = createBrowserRouter([
  {
    path: '/',
    Component: () => (
      <AdminSessionProvider>
        <AppShell />
      </AdminSessionProvider>
    ),
    children: [
      { index: true, lazy: loadRoute(() => import('./pages/Home')) },
      { path: 'resume', lazy: loadRoute(() => import('./pages/Resume')) },
      { path: 'blog', lazy: loadRoute(() => import('./pages/BlogIndex')) },
      { path: 'blog/new', lazy: loadRoute(() => import('./pages/BlogEditor')) },
      { path: 'blog/:slug', lazy: loadRoute(() => import('./pages/BlogPostPage')) },
      { path: 'projects', lazy: loadRoute(() => import('./pages/Projects')) },
      { path: 'art', lazy: loadRoute(() => import('./pages/Art')) },
      { path: 'photos', lazy: loadRoute(() => import('./pages/PhotoOfMonth')) },
      { path: 'photo-of-the-month', element: <Navigate to="/photos" replace /> },
      { path: 'contact', lazy: loadRoute(() => import('./pages/Contact')) },
      { path: 'admin', lazy: loadRoute(() => import('./pages/Admin')) },
      { path: '*', lazy: loadRoute(() => import('./pages/NotFound')) },
    ],
  },
]);

export default AppShell;
