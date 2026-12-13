import React, { useLayoutEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { chapters, trace } from '../components/Sketchbook/Book';
import { Signature, Flourishes } from '../components/Sketchbook/Icons';
import { posts } from '../blog/posts';

function shouldDraw() {
  try {
    return !sessionStorage.sketchPlayed;
  } catch {
    return true;
  }
}
export default function Home() {
  useDocumentTitle();
  const nav = useRef(null);
  const [play] = useState(shouldDraw);
  function start() {
    nav.current.classList.remove('draw');
    void nav.current.offsetWidth;
    nav.current.classList.add('draw');
  }
  useLayoutEffect(() => {
    const items = nav.current.querySelectorAll('h1,a,.doodles');
    items.forEach((item, i) => {
      const t = i === 0 ? 0 : 0.43 + i * 0.17;
      item.style.setProperty('--when', t + 0.26 + 's');
      trace(item, i ? 0.045 : 0.053, t);
      if (!i) item.style.setProperty('--speed', '.32s');
    });
    if (play) {
      start();
      try {
        sessionStorage.sketchPlayed = '1';
      } catch {}
    }
  }, [play]);
  return (
    <main id="main" tabIndex={-1} className="cover">
      <header>
        <button onClick={start}>Redraw</button>
      </header>
      <nav ref={nav} aria-label="Explore">
        <h1 aria-label="Biswash Ghimire, backend engineer who also sketches, takes photos and reads web novels">
          <Signature />
          <div>Backend engineer who also sketches, takes photos and reads web novels</div>
        </h1>
        {chapters.map(({ path, title, angle, hint, Icon }) => (
          <Link key={path} viewTransition to={path} style={{ '--r': angle + 'deg' }} data-hint={hint || undefined}>
            <Icon />
            <span>{title}</span>
            {path === '/blog' && posts[0] && <small className="latest-note">Latest · {posts[0].title}</small>}
          </Link>
        ))}
        <Flourishes />
      </nav>
    </main>
  );
}
