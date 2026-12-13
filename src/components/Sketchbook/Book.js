import React, { useLayoutEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useViewTransitionState } from 'react-router-dom';
import { Signature, Computer, Notebook, Camera, Study, Document, Envelope } from './Icons';
import { posts } from '../../blog/posts';
import photos from '../../data/photosOfMonth.json';

export const chapters = [
  { path: '/projects', title: 'Projects', Icon: Computer, angle: -6, hint: 'Novel Tracker, PAISA + more' },
  { path: '/blog', title: 'Blog', Icon: Notebook, angle: 3, hint: '' },
  { path: '/photos', title: 'Photos', Icon: Camera, angle: 7, hint: '@photos.by.biswash on Instagram' },
  { path: '/art', title: 'Art', Icon: Study, angle: 5, hint: 'Architecture studies, hands, sketchbook pages' },
  { path: '/resume', title: 'Resume', Icon: Document, angle: -4, hint: 'Lead engineer at Capital One · PDF' },
  { path: '/contact', title: 'Contact', Icon: Envelope, angle: 6, hint: 'ghi.biswash@gmail.com' },
];
const cover = { path: '/', title: 'Home' };
export function Pagination({ items = chapters, index, before = cover, after }) {
  const left = items[index - 1] || before;
  const right = items[index + 1] || after;
  return (
    <nav className="bottom" aria-label="Page navigation">
      <Link viewTransition to={left.path}>
        ← {left.title}
      </Link>
      {right && (
        <Link viewTransition to={right.path}>
          {right.title} →
        </Link>
      )}
    </nav>
  );
}

export function Lost({ title, children, back = { path: '/', title: 'Home' } }) {
  return (
    <section className="lost">
      <h1>{title}</h1>
      <p>{children}</p>
      <Link viewTransition to={back.path}>
        ← {back.title}
      </Link>
    </section>
  );
}

export function trace(element, interval = 0.022, delay = 0) {
  element.querySelectorAll('path').forEach((p, j) => {
    p.setAttribute('pathLength', '1');
    p.style.setProperty('--delay', delay + j * interval + 's');
  });
}
export function Heading({ chapter }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    trace(ref.current);
  }, [chapter]);
  return (
    <div className="heading">
      <div className="icon draw" ref={ref}>
        <chapter.Icon />
        {chapter.path === '/photos' && photos.length > 0 && (
          <div className="instant">
            <img alt="" src={photos[0].src} />
          </div>
        )}
      </div>
      <h1>{chapter.title}</h1>
    </div>
  );
}

export function Mast() {
  const { pathname } = useLocation();
  const ref = useRef(null);
  useLayoutEffect(() => {
    const nav = ref.current;
    const active = nav.querySelector('[aria-current]');
    if (active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.clientWidth) / 2;
    const fade = () =>
      nav.classList.toggle('nav--overflowing', nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 4);
    fade();
    document.fonts?.addEventListener('loadingdone', fade);
    nav.addEventListener('scroll', fade, { passive: true });
    window.addEventListener('resize', fade);
    return () => {
      document.fonts?.removeEventListener('loadingdone', fade);
      nav.removeEventListener('scroll', fade);
      window.removeEventListener('resize', fade);
    };
  }, [pathname]);
  return (
    <header className="mast">
      <Link viewTransition to="/" id="signature" aria-label="Biswash Ghimire, home">
        <Signature />
      </Link>
      <nav className="nav" ref={ref} aria-label="Primary">
        {chapters.map(({ path, title, Icon }) => (
          <NavLink key={path} viewTransition to={path}>
            <Icon />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

// The chapter order also determines which sheet is on top during a turn.
const pageOrder = [
  '/',
  ...chapters.flatMap(({ path }) =>
    path === '/blog' ? [path, ...posts.map((post) => '/blog/' + post.slug)] : [path],
  ),
];
export function usePageTurn(pathname) {
  const turning = useViewTransitionState(pathname);
  const previous = useRef(pathname);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!turning) {
      root.classList.remove('turning', 'backward');
    }
    if (previous.current === pathname) return;
    if (turning) {
      root.classList.add('turning');
      root.classList.toggle('backward', pageOrder.indexOf(pathname) < pageOrder.indexOf(previous.current));
    }
    previous.current = pathname;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, turning]);
}
