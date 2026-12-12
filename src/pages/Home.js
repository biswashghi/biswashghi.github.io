import React, { useLayoutEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { chapters, SoundButton, trace } from '../components/Sketchbook/Book';
import { Signature, Flourishes } from '../components/Sketchbook/Icons';
import { sounds } from '../components/Sketchbook/sounds';
import { posts } from '../blog/posts';

let drawings = [];
function shouldDraw() {
  try {
    return !sessionStorage.sketchPlayed;
  } catch {
    return true;
  }
}
export default function Home() {
  useDocumentTitle();
  const [paint, setPaint] = useState(false);
  const [paths, setPaths] = useState(drawings);
  const ink = useRef(null),
    nav = useRef(null),
    stroke = useRef(null);
  const [play] = useState(shouldDraw);
  function start() {
    nav.current.classList.remove('draw');
    void nav.current.offsetWidth;
    nav.current.classList.add('draw');
  }
  function end() {
    stroke.current = null;
    sounds.lift();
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
    const escape = (e) => {
      if (e.key === 'Escape') {
        end();
        setPaint(false);
      }
    };
    document.addEventListener('keydown', escape);
    return () => {
      end();
      document.removeEventListener('keydown', escape);
    };
  }, [play]);
  function update(next) {
    drawings = next;
    setPaths(next);
  }
  function point(e) {
    const rect = ink.current.getBoundingClientRect();
    return e.clientX - rect.left + ' ' + (e.clientY - rect.top);
  }
  return (
    <main id="main" tabIndex={-1} className={'cover' + (paint ? ' paint' : '')}>
      <header>
        <button onClick={start}>↻ Redraw</button>
        <SoundButton />
        <aside>
          {paint && (
            <>
              <button
                onClick={() => {
                  end();
                  update(paths.slice(0, -1));
                }}
              >
                Undo
              </button>
              <button
                onClick={() => {
                  end();
                  update([]);
                }}
              >
                Clear
              </button>
            </>
          )}
          <button
            aria-pressed={paint}
            onClick={() => {
              end();
              setPaint(!paint);
            }}
          >
            {paint ? 'Done' : '✎ Doodle here'}
          </button>
        </aside>
      </header>
      <nav ref={nav} aria-label="Explore">
        <h1 aria-label="Biswash Ghimire, backend engineer">
          <Signature />
          <div>Backend engineer</div>
        </h1>
        {chapters.map(({ path, title, angle, hint, Icon }) => (
          <Link key={path} viewTransition to={path} style={{ '--r': angle + 'deg' }} data-hint={hint}>
            <Icon />
            <span>{title}</span>
            {path === '/blog' && posts[0] && <small className="latest-note">Latest · {posts[0].title}</small>}
          </Link>
        ))}
        <Flourishes />
      </nav>
      <svg
        id="ink"
        ref={ink}
        aria-label="Drawing surface"
        onPointerDown={(e) => {
          if (!paint || !e.isPrimary || e.button !== 0) return;
          ink.current.setPointerCapture(e.pointerId);
          stroke.current = e.pointerId;
          update([...drawings, 'M' + point(e) + 'l.1 .1']);
          sounds.begin(e);
        }}
        onPointerMove={(e) => {
          if (stroke.current !== e.pointerId) return;
          update([...drawings.slice(0, -1), drawings.at(-1) + 'L' + point(e)]);
          sounds.draw(e);
        }}
        onLostPointerCapture={end}
        onPointerCancel={end}
        onPointerUp={end}
      >
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    </main>
  );
}
