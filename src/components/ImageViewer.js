import React, { useEffect, useRef, useState } from 'react';
import Arrow from './Arrow';
import AlbumThumbnails, { trackAlbumImage } from './AlbumThumbnails';
import usePhotoSwipe from '../hooks/usePhotoSwipe';
import { adjacentPost } from '../hooks/usePhotos';

function isViewerBackground({ target, currentTarget, clientX, clientY }) {
  if (target === currentTarget || target.matches('.viewer-layout, .viewer-controls, .viewer-stage')) return true;
  if (!target.matches('.viewer-stage > img') || !target.naturalWidth || !target.naturalHeight) return false;

  // object-fit: contain leaves the dark bars inside the image's hit area.
  const { left, top, width, height } = target.getBoundingClientRect();
  const scale = Math.min(width / target.naturalWidth, height / target.naturalHeight);
  return Math.abs(clientX - left - width / 2) > target.naturalWidth * scale / 2 ||
    Math.abs(clientY - top - height / 2) > target.naturalHeight * scale / 2;
}

// Display the cached preview while the full image decodes.
function ViewerImage({ item, swipe, onError }) {
  const [src, setSrc] = useState(item.displaySrc || item.src);
  useEffect(() => {
    if (!item.displaySrc || item.displaySrc === item.src) return;
    const full = new Image();
    full.referrerPolicy = 'no-referrer';
    full.src = item.src;
    full.decode().then(() => setSrc(item.src), () => {}); // Keep the preview if the original is unavailable.
    return () => full.removeAttribute('src');
  }, [item.displaySrc, item.src]);
  return <img width="1200" height="900" src={src} alt={item.alt || item.caption}
    ref={item.albumSize > 1 ? trackAlbumImage : null}
    referrerPolicy="no-referrer" onError={() => onError?.(src)} {...swipe} />;
}

export default function ImageViewer({ items, index, onSelect, onClose, onError }) {
  const modal = useRef(null);
  const backgroundPress = useRef(null);
  const item = items[index];
  const multiple = items.length > 1;
  const select = nextIndex => {
    // A focused thumbnail can disappear when stepping out of a carousel.
    if (modal.current.querySelector('.album-thumbnails :focus')) {
      modal.current.focus({ preventScroll: true });
    }
    onSelect(nextIndex);
  };

  const adjacentImage = delta => (index + delta + items.length) % items.length;
  const step = delta => select(item.albumSize ? adjacentPost(items, index, delta) : adjacentImage(delta));
  const swipe = usePhotoSwipe(delta => select(adjacentImage(delta)));

  useEffect(() => {
    if (item && !modal.current.open) modal.current.showModal();
    if (!item && modal.current.open) modal.current.close();
  }, [item]);

  return (
    <dialog className="lightbox" ref={modal} aria-label="Image viewer" onClose={event => { if (!event.currentTarget.open) onClose(); }}
      onPointerDown={event => {
        backgroundPress.current = isViewerBackground(event) ? event.target : null;
      }}
      onClick={event => {
        // A drag or text selection can end over the background.
        if (backgroundPress.current === event.target && isViewerBackground(event)) {
          event.currentTarget.close();
        }
        backgroundPress.current = null;
      }}
      onKeyDown={event => {
        if (!item || !multiple || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          step(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}>
      {item && (
        <div className="viewer-layout">
          <div className="viewer-controls">
            <span aria-live="polite">{index + 1} / {items.length}</span>
            <button type="button" onClick={() => modal.current.close()}>Close ×</button>
          </div>
          <div className="viewer-stage">
            <ViewerImage key={item.displaySrc || item.src} item={item} onError={onError} swipe={multiple ? swipe : undefined} />
            <AlbumThumbnails items={items} index={index} select={select} onError={onError} />
          </div>
          <div className="viewer-controls">
            {multiple && <button type="button" aria-label={item.albumSize ? 'Previous post' : 'Previous image'} onClick={() => step(-1)}><Arrow back /></button>}
            {item.href ? <a href={item.href} target="_blank" rel="noreferrer">View on Instagram ↗</a> : <span>{item.caption}</span>}
            {multiple && <button type="button" aria-label={item.albumSize ? 'Next post' : 'Next image'} onClick={() => step(1)}><Arrow /></button>}
          </div>
        </div>
      )}
    </dialog>
  );
}
