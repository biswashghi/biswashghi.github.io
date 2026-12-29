import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, ScrollRestoration, createBrowserRouter, useLocation } from 'react-router-dom';
import AdminSessionProvider from './components/Admin/AdminSessionProvider';

const navClassName = ({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`;
const loadRoute = (loader) => async () => {
  const { default: Component } = await loader();
  return { Component };
};

const AppShell = () => {
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const [navOverflowing, setNavOverflowing] = useState(false);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;

    const updateOverflow = () => {
      const hasMore = nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 4;
      setNavOverflowing(hasMore);
    };

    // Keep keyboard focus and the current page clear of the right-edge fade.
    const reveal = () => {
      const item = nav.querySelector(':focus-visible') || nav.querySelector('[aria-current="page"]');
      if (item && nav.scrollWidth > nav.clientWidth) {
        const link = item.getBoundingClientRect();
        const row = nav.getBoundingClientRect();
        if (link.left < row.left + 10) nav.scrollLeft += link.left - row.left - 18;
        else if (link.right > row.right - 56) nav.scrollLeft += link.right - row.right + 56;
      }
      updateOverflow();
    };

    const observer = new ResizeObserver(reveal);
    observer.observe(nav);
    // Web fonts can change link widths without resizing the nav itself.
    for (const link of nav.children) observer.observe(link);
    reveal();
    nav.addEventListener('focusin', reveal);
    nav.addEventListener('scroll', updateOverflow, { passive: true });
    return () => {
      observer.disconnect();
      nav.removeEventListener('focusin', reveal);
      nav.removeEventListener('scroll', updateOverflow);
    };
  }, [pathname]);

  return (
    <div className="app" data-section={pathname.split('/')[1] || 'home'}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="bg" aria-hidden="true" />

      <header className="topbar">
        <div className="topbar__inner">
          <NavLink viewTransition to="/" end className="brand" aria-label="Go to home">
            <img className="brand__mark" src="/ahead.svg" width="42" height="42" alt="" />
            <span className="brand__name">Biswash Ghimire</span>
          </NavLink>

          <div className="nav-frame">
            <nav
              className={`nav${navOverflowing ? ' nav--overflowing' : ''}`}
              aria-label="Primary"
              ref={navRef}
            >
              {[
                ['/', 'Home'], ['/projects', 'Projects'], ['/photos', 'Photos'],
                ['/blog', 'Writing'], ['/art', 'Art'], ['/resume', 'Résumé'], ['/contact', 'Contact'],
              ].map(([to, label]) => (
                <NavLink key={to} viewTransition to={to} end={to === '/'} className={navClassName}>
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="main" role="main">
        <Suspense fallback={<div className="route-loading" aria-live="polite">Loading...</div>}>
          <Outlet />
        </Suspense>
      </main>

      <ScrollRestoration />
    </div>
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
      { path: 'projects/:id', lazy: loadRoute(() => import('./pages/ProjectDetail')) },
      { path: 'photos', lazy: loadRoute(() => import('./pages/Photography')) },
      { path: 'photo-of-the-month', element: <Navigate to="/photos" replace /> },
      { path: 'contact', lazy: loadRoute(() => import('./pages/Contact')) },
      { path: 'admin', lazy: loadRoute(() => import('./pages/Admin')) },
      { path: '*', lazy: loadRoute(() => import('./pages/NotFound')) },
    ],
  },
]);

export default AppShell;
