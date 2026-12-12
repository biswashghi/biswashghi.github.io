import React, { Suspense } from 'react';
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

const AppShell = () => {
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
  usePageTurn(pathname);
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
            <div id="page" className={chapter ? pathname.slice(1) : ''}>
              {chapter && <Heading key={pathname} chapter={chapter} />}
              <Suspense fallback={<div aria-live="polite">Loading...</div>}>
                <Outlet />
              </Suspense>
              {chapter && <Pagination index={index} />}
            </div>
          </main>
          <footer className="colophon">
            <span>Built with Claude Code and Codex.</span>
            <Link to="/admin">Admin</Link>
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
