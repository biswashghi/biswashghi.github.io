import React, { Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, ScrollRestoration, createBrowserRouter, matchRoutes, useLocation, useNavigation } from 'react-router-dom';
import AdminSessionProvider from './components/Admin/AdminSessionProvider';
import { getPostBySlug } from './blog/posts';
import Logo from './components/Logo';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Photography from './pages/Photography';
import BlogIndex from './pages/BlogIndex';
import Art from './pages/Art';
import Resume from './pages/Resume';
import Contact from './pages/Contact';

const navClassName = ({ isActive, isPending }) =>
  `nav__link${isActive ? ' is-active' : ''}${isPending ? ' is-pending' : ''}`;
const loadRoute = (loader) => async () => {
  const { default: Component } = await loader();
  return { Component };
};

async function loadArticle({ params }) {
  const post = getPostBySlug(params.slug);
  if (!post) return null;
  const { default: Component } = await post.load();
  return { ...post, Component };
}

// Fetch code only for the local link the visitor intends to open. A failed
// speculative import can be retried normally on navigation.
function warmRoute(event) {
  const link = event.target.closest('a[href]');
  if (!link || link.origin !== location.origin || navigator.connection?.saveData ||
      link.pathname === location.pathname || link.target || link.hasAttribute('download')) return;
  const match = matchRoutes(router.routes, link.pathname)?.at(-1);
  if (!match || match.route.path === '*') return;
  match.route.lazy?.().catch(() => {});
  if (match.route.path === 'blog/:slug') getPostBySlug(match.params.slug)?.load().catch(() => {});
}

const AppShell = () => {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const navRef = useRef(null);
  const [navOverflowing, setNavOverflowing] = useState(false);

  useLayoutEffect(() => {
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
        const style = getComputedStyle(nav);
        const start = row.left + parseFloat(style.scrollPaddingLeft);
        const end = row.right - parseFloat(style.scrollPaddingRight);
        if (link.left < start) nav.scrollLeft += link.left - start;
        else if (link.right > end) nav.scrollLeft += link.right - end;
      }
      updateOverflow();
    };
    // Touch focus precedes click. Moving the old active link into view here
    // would slide the tapped link out from under the finger.
    const revealFocus = event => {
      if (event.target.matches(':focus-visible')) reveal();
    };

    const observer = new ResizeObserver(reveal);
    observer.observe(nav);
    // Web fonts can change link widths without resizing the nav itself.
    for (const link of nav.children) observer.observe(link);
    reveal();
    nav.addEventListener('focusin', revealFocus);
    nav.addEventListener('scroll', updateOverflow, { passive: true });
    return () => {
      observer.disconnect();
      nav.removeEventListener('focusin', revealFocus);
      nav.removeEventListener('scroll', updateOverflow);
    };
  }, [pathname]);

  return (
    <div className="app" data-section={pathname.split('/')[1] || 'home'}
      onFocus={warmRoute} onPointerDown={warmRoute}
      onPointerOver={event => {
        if (event.pointerType !== 'mouse') return;
        if (event.relatedTarget instanceof Node && event.target.closest('a')?.contains(event.relatedTarget)) return;
        warmRoute(event);
      }}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar">
        <div className="topbar__inner">
          <NavLink to="/" end className="brand" aria-label="Go to home">
            <Logo className="brand__mark" width="42" height="42" />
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
                <NavLink key={to} to={to} end={to === '/'} className={navClassName} data-section={to.slice(1) || 'home'}>
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="main" role="main" aria-busy={navigation.state === 'loading'}>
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
    // Keep the primary nav ready even while gallery images occupy the network.
    // Stories, individual posts and authoring tools still load on demand.
    children: [
      { index: true, Component: Home },
      { path: 'resume', Component: Resume },
      { path: 'blog', Component: BlogIndex },
      { path: 'blog/new', lazy: loadRoute(() => import('./pages/BlogEditor')) },
      { path: 'blog/:slug', loader: loadArticle, lazy: loadRoute(() => import(/* webpackChunkName: "reader" */ './pages/BlogPostPage')) },
      { path: 'projects', Component: Projects },
      { path: 'art', Component: Art },
      { path: 'projects/:id', lazy: loadRoute(() => import(/* webpackChunkName: "project-detail" */ './pages/ProjectDetail')) },
      // One route, so opening a photo doesn't rebuild the gallery behind it.
      { path: 'photos/:post?/:slide?', Component: Photography },
      { path: 'photo-of-the-month', element: <Navigate to="/photos" replace /> },
      { path: 'contact', Component: Contact },
      { path: 'admin', lazy: loadRoute(() => import('./pages/Admin')) },
      { path: '*', lazy: loadRoute(() => import('./pages/NotFound')) },
    ],
  },
]);

export default AppShell;
