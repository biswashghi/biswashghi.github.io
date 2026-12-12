import React, { useRef, useState } from 'react';
import { sounds } from './sounds';

function BlockStudy({ children }) {
  return (
    <div className="study">
      {children}
      <svg viewBox="0 0 420 315" aria-hidden="true">
        <path
          id="studyLine"
          className="blue thin"
          pathLength="1"
          d="M116 135L127 126 172 131 161 141 115 135 115 202 161 208 161 141M161 208L172 194 172 131M199 121L255 99 306 125 242 152 199 121 199 136 243 168 242 152M243 168L307 144 306 125M279 218L332 200 360 215 311 234 279 218 285 265 316 298 311 234M316 298L365 267 360 215"
        />
        <g>
          <path className="gold" d="M0 0L6 -22 58 -74 72 -60 20 -8Z" />
          <path className="paper" d="M0 0L6 -22 20 -8Z" />
          <path className="red" d="M50 -65L63 -52" />
          <animateMotion dur="2.2s" fill="freeze">
            <mpath href="#studyLine" />
          </animateMotion>
        </g>
      </svg>
    </div>
  );
}

export default function Gallery({ groups }) {
  const images = groups.flatMap((group) => group.images);
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  if (!images.length) return null;
  function open(button, image) {
    setIndex(images.indexOf(image));
    const viewer = dialog.current;
    const start = button.getBoundingClientRect();
    viewer.showModal();
    sounds.liftPrint();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && viewer.animate) {
      const end = viewer.getBoundingClientRect();
      const x = start.left + start.width / 2 - end.left - end.width / 2;
      const y = start.top + start.height / 2 - end.top - end.height / 2;
      const scale = Math.min(start.width / end.width, start.height / end.height);
      const pose = `translate(${x}px,${y}px) scale(${scale})`;
      // The taped edge holds for a moment as the bottom pulls forward.
      const tilt = getComputedStyle(button).transform;
      button.animate(
        [
          { transform: tilt },
          { transform: tilt + ' perspective(850px) rotateX(9deg)', offset: 0.36 },
          { transform: tilt + ' perspective(850px) rotateX(8deg)', offset: 0.51 },
          { transform: tilt + ' perspective(850px) rotateX(14deg) translateY(-6px)', offset: 0.7 },
          { transform: tilt },
        ],
        { duration: 250 },
      );
      viewer.animate(
        [
          { transform: pose, opacity: 0, easing: 'cubic-bezier(.22,.72,.26,1)' },
          { transform: 'none', opacity: 1 },
        ],
        { delay: 135, duration: 265, fill: 'backwards' },
      );
    }
  }
  function step(offset) {
    setIndex((i) => (i + offset + images.length) % images.length);
  }
  return (
    <>
      {groups.map((group) => (
        <section key={group.title || 'photos'}>
          {group.title && <h2>{group.title}</h2>}
          <div className={group.title ? 'gallery' : 'album'}>
            {group.images.map((image, i) => {
              const img = <img src={image.src} alt="" loading="lazy" />;
              return (
                <button
                  className="print"
                  key={image.src}
                  style={{ '--i': Math.min(i, 4) }}
                  onClick={(e) => open(e.currentTarget, image)}
                >
                  {image.src.endsWith('/architecture/01-block-studies.jpeg') ? (
                    <BlockStudy>{img}</BlockStudy>
                  ) : (
                    img
                  )}
                  <span>{image.caption}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <dialog
        ref={dialog}
        aria-label="Image viewer"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        }}
      >
        <div className="controls">
          <button onClick={() => step(-1)} aria-label="Previous image">
            ←
          </button>
          <span aria-live="polite">
            {index + 1} / {images.length}
          </span>
          <button onClick={() => step(1)} aria-label="Next image">
            →
          </button>
          <button onClick={() => dialog.current.close()}>Close ×</button>
        </div>
        <img src={images[index].src} alt={images[index].caption} />
        <div id="caption">{images[index].caption}</div>
      </dialog>
    </>
  );
}
