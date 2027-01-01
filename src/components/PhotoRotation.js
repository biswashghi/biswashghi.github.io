import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import usePhotos, { adjacentPost, instagramURL } from '../hooks/usePhotos';
import Arrow from './Arrow';
import AlbumThumbnails from './AlbumThumbnails';
import usePhotoSwipe from '../hooks/usePhotoSwipe';

// Keep the previous slide painted until the requested image is ready. A newer
// request unmounts the pending slide, so a late load can't jump the queue.
function Slide({ photo, active, requested, onReady, onError }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!requested) return;
    let cancelled = false;
    const image = ref.current;
    const timeout = setTimeout(() => {
      cancelled = true;
      onError(photo.src);
    }, 18000);
    image.decode().then(() => {
      if (cancelled) return;
      const ratio = image.naturalWidth / image.naturalHeight;
      onReady(old => ({ src: photo.src, ratio, previous: old?.src }));
    }, () => {
      if (!cancelled) onError(photo.displaySrc);
    }).finally(() => clearTimeout(timeout));
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [requested, photo.src, photo.displaySrc, onReady, onError]);

  return (
    <span className={active ? 'rotation-slide active' : 'rotation-slide'} aria-hidden={!active}>
      <img className="rotation-edges" src={photo.displaySrc} alt="" width="500" height="500"
        fetchPriority="high" decoding="async" referrerPolicy="no-referrer" />
      <img ref={ref} src={photo.displaySrc} alt={photo.caption} width="800" height="640"
        className={active ? 'rotation-photo current' : 'rotation-photo'} decoding="async"
        fetchPriority="high" referrerPolicy="no-referrer" />
    </span>
  );
}

export default function PhotoRotation() {
  const { photos: slides, discard, pending } = usePhotos();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(false);
  const frame = useRef(null);
  const position = slides.length ? index % slides.length : 0;
  const target = slides[position];
  const displayed = slides.findIndex(slide => slide.src === shown?.src);
  const current = slides[displayed];
  const ready = displayed === position;
  const outgoing = ready && shown?.previous && slides.find(slide => slide.src === shown.previous);
  const next = target && adjacentPost(slides, position, 1);
  const previous = target && adjacentPost(slides, position, -1);

  useEffect(() => {
    if (!outgoing) return;
    const timer = setTimeout(() => setShown(last => ({ ...last, previous: null })), 360);
    return () => clearTimeout(timer);
  }, [outgoing]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pause = () => { if (motion.matches) setPaused(true); };
    motion.addEventListener('change', pause);
    return () => motion.removeEventListener('change', pause);
  }, []);

  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(frame.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    if (!ready || paused || hovered || !visible || slides.length < 2) return;
    // Autoplay advances one slide, while the arrow buttons jump whole posts.
    const upcoming = (position + 1) % slides.length;
    const warm = setTimeout(() => {
      const network = navigator.connection;
      if (network?.saveData || (network?.effectiveType && network.effectiveType !== '4g') ||
          network?.downlink < 2 || document.hidden || slides[upcoming].displaySrc === slides[upcoming].src) return;
      const cover = new Image();
      cover.referrerPolicy = 'no-referrer';
      cover.fetchPriority = 'low';
      cover.src = slides[upcoming].displaySrc;
    }, 2500);
    const advance = setTimeout(() => setIndex(upcoming), 8000);
    return () => {
      clearTimeout(warm);
      clearTimeout(advance);
    };
  }, [ready, position, paused, hovered, visible, slides]);

  const select = i => {
    setPaused(true);
    setIndex(i);
  };
  const swipe = usePhotoSwipe(delta => {
    if (slides.length > 1) select((position + slides.length + delta) % slides.length);
  });

  const unavailable = !pending && !target;

  return (
    <figure className="rotation" aria-label="Featured photographs"
      onFocus={event => { if (event.target.matches(':focus-visible')) setPaused(true); }}>
      <div className="rotation-frame" ref={frame} aria-busy={!ready && !unavailable}
        style={{ '--album-ratio': shown?.ratio }}>
        {unavailable ? (
          <a className="text-link photo-fallback" href={instagramURL} target="_blank" rel="noreferrer">
            Photography on Instagram <Arrow />
          </a>
        ) : (
          <Link {...swipe} to="/photos" className="rotation-link" aria-label="Browse photography"
            onPointerEnter={event => setHovered(event.pointerType === 'mouse')} onPointerLeave={() => setHovered(false)}>
            {[outgoing, current, !ready && target].map(photo => photo && (
              <Slide key={photo.src} photo={photo} active={photo === current}
                requested={photo === target && !ready} onReady={setShown} onError={discard} />
            ))}
          </Link>
        )}
        {current && <AlbumThumbnails items={slides} index={displayed} onError={discard} select={select} />}
      </div>
      <figcaption inert={unavailable}>
        <a className="profile-link" href={current?.href || instagramURL} target="_blank" rel="noreferrer">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/><circle cx="17" cy="7" r=".55"/>
          </svg>
          @photos.by.biswash
        </a>
        {/* Reserve the actual button row, including when it wraps on phones. */}
        <div className="rotate-controls" inert={slides.length < 2}>
          <button type="button" onClick={() => select(previous)} aria-label="Previous post"><Arrow back /></button>
          <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
            <svg viewBox="0 0 16 16" height="14" width="14" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M3 2v12l10-6z' : 'M3 2h3v12H3zm7 0h3v12h-3z'} />
            </svg>
          </button>
          <button type="button" onClick={() => select(next)} aria-label="Next post"><Arrow /></button>
        </div>
      </figcaption>
    </figure>
  );
}
