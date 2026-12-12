import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useViewTransitionState } from 'react-router-dom';
import { Signature, Computer, Notebook, Camera, Study, Document, Envelope, Speaker } from './Icons';
import { sounds } from './sounds';
import { posts } from '../../blog/posts';
import photos from '../../data/photosOfMonth.json';

export const chapters = [
  { path: '/projects', title: 'Projects', Icon: Computer, angle: -6, hint: 'Novel Tracker, PAISA + more' },
  { path: '/blog', title: 'Blog', Icon: Notebook, angle: 3, hint: 'Open the notebook' },
  { path: '/photos', title: 'Photos', Icon: Camera, angle: 7, hint: 'Browse the photo album' },
  { path: '/art', title: 'Art', Icon: Study, angle: 5, hint: 'Open the sketchbook' },
  { path: '/resume', title: 'Resume', Icon: Document, angle: -4, hint: 'Experience & skills' },
  { path: '/contact', title: 'Contact', Icon: Envelope, angle: 6, hint: 'Say hello' },
];
const cover = { path: '/', title: 'Sketchbook' };
const num = (n) => String(n).padStart(2, '0');
export function Pagination({ items = chapters, index, before = cover, after, prefix = '' }) {
  const left = items[index - 1] || before;
  const right = items[index + 1] || after;
  return (
    <nav className="bottom" aria-label="Page navigation">
      <Link viewTransition to={left.path}>
        ← {left.title}
      </Link>
      <span>
        {prefix}
        {num(index + 1)} / {num(items.length)}
      </span>
      {right ? (
        <Link viewTransition to={right.path}>
          {right.title} →
        </Link>
      ) : (
        <span aria-label="Last page">End</span>
      )}
    </nav>
  );
}

export function SoundButton() {
  const [enabled, setEnabled] = useState(sounds.enabled);
  if (!window.AudioContext && !window.webkitAudioContext) return null;
  return (
    <button
      id="sound"
      aria-label="Sound effects"
      aria-pressed={enabled}
      title={enabled ? 'Mute sounds' : 'Enable sounds'}
      onClick={() => {
        sounds.setEnabled(!enabled);
        setEnabled(!enabled);
      }}
    >
      <Speaker />
    </button>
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
      <SoundButton />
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
