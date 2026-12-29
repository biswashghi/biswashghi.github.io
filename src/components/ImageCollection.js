import React, { useEffect, useRef, useState } from 'react';
import Arrow from './Arrow';
import AlbumThumbnails, { trackAlbumImage } from './AlbumThumbnails';
import usePhotoSwipe from '../hooks/usePhotoSwipe';
import { adjacentPost } from '../hooks/usePhotos';
import { drawing } from './imageSizes';

// Proportional widths give the photographs in each row the same height.
function PhotoRows({ children }) {
  const rows = [];
  for (let i = 0; i < children.length; i += 3) {
    rows.push(<div className="photo-row" key={i}>{children.slice(i, i + 3)}</div>);
  }
  return rows;
}

function sizePhoto(event) {
  const image = event.currentTarget;
  image.closest('.photo-tile').style.setProperty('--photo-ratio', image.naturalWidth / image.naturalHeight);
}

function PhotoTile({ items, start, open, onError }) {
  const [slide, setSlide] = useState(0);
  const count = items[start].albumSize;
  const current = start + Math.min(slide, count - 1);
  const photo = items[current];
  const swipe = usePhotoSwipe(delta => setSlide(i => Math.max(0, Math.min(count - 1, i + delta))));
  const label = count > 1 ? `Open ${photo.caption}, photo ${current - start + 1} of ${count} in post` : `Open ${photo.caption}`;
  return (
    <div className="photo-tile" style={items[start].width && items[start].height
      ? { '--photo-ratio': items[start].width / items[start].height } : undefined}>
      <button className="photo-cover" type="button" aria-label={label} onClick={() => open(current)}
        {...(count > 1 ? swipe : {})}>
        <img src={photo.displaySrc} alt={photo.caption} loading="lazy" decoding="async"
          fetchPriority={start === 0 ? 'high' : 'low'}
          width="600" height="800" referrerPolicy="no-referrer"
          onLoad={current === start ? sizePhoto : undefined} onError={() => onError?.(photo.displaySrc)} />
      </button>
      <AlbumThumbnails items={items} index={current} select={i => setSlide(i - start)} onError={onError} />
    </div>
  );
}

// Display the cached preview while the full Instagram image decodes.
function ViewerImage({ item, swipe, onError }) {
  const [src, setSrc] = useState(item.displaySrc || item.src);
  useEffect(() => {
    if (!item.displaySrc || item.displaySrc === item.src) return;
    const full = new Image();
    full.referrerPolicy = 'no-referrer';
    full.src = item.src;
    full.decode().then(() => setSrc(item.src), () => {}); // An expired link can still show its preview.
    return () => full.removeAttribute('src');
  }, [item.displaySrc, item.src]);
  return <img width="1200" height="900" src={src} alt={item.caption}
    ref={item.albumSize > 1 ? trackAlbumImage : null}
    referrerPolicy="no-referrer" onError={() => onError?.(src)} {...swipe} />;
}

export default function ImageCollection({ items, onError, preserveAspectRatio = false, renderGallery }) {
  const [selectedSrc, setSelectedSrc] = useState(null);
  const modal = useRef(null);
  const index = selectedSrc ? items.findIndex(entry => entry.src === selectedSrc) : -1;
  const item = items[index];
  const open = i => setSelectedSrc(items[i].src);
  const select = nextIndex => {
    // A focused thumbnail can disappear when stepping out of a carousel.
    if (modal.current.querySelector('.album-thumbnails :focus')) {
      modal.current.focus({ preventScroll: true });
    }
    open(nextIndex);
  };

  const adjacentImage = delta => (index + delta + items.length) % items.length;
  const step = delta => select(item.albumSize ? adjacentPost(items, index, delta) : adjacentImage(delta));
  const swipe = usePhotoSwipe(delta => select(adjacentImage(delta)));

  useEffect(() => {
    if (item && !modal.current.open) modal.current.showModal();
    if (!item && modal.current.open) modal.current.close();
  }, [item]);

  return (
    <>
      {renderGallery ? renderGallery(open) : (
        <div className="image-collection">
          {preserveAspectRatio ? (
            <PhotoRows>
              {items.flatMap((entry, i) => entry.albumIndex === 0 ? [
                <PhotoTile key={entry.src} items={items} start={i} open={open} onError={onError} />
              ] : [])}
            </PhotoRows>
          ) : items.map(({ src, caption, width = 600, height = 660 }, i) => (
            <button key={src} type="button" onClick={() => open(i)} aria-label={`Open ${caption}`}
              style={{ '--drawing-ratio': width / height }}>
              <img src={src} {...drawing(src)} alt={caption} loading="lazy" decoding="async"
                width={width} height={height} referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      )}
      <dialog className="lightbox" ref={modal} aria-label="Image viewer" onClose={event => { if (!event.currentTarget.open) setSelectedSrc(null); }}
        onClick={event => { if (event.target === modal.current) modal.current.close(); }}
        onKeyDown={event => {
          if (!item || event.altKey || event.ctrlKey || event.metaKey) return;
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
              <ViewerImage key={item.displaySrc || item.src} item={item} onError={onError} swipe={swipe} />
              <AlbumThumbnails items={items} index={index} select={select} onError={onError} />
            </div>
            <div className="viewer-controls">
              <button type="button" aria-label={item.albumSize ? 'Previous post' : 'Previous image'} onClick={() => step(-1)}><Arrow back /></button>
              {item.href ? <a href={item.href} target="_blank" rel="noreferrer">View on Instagram ↗</a> : <span>{item.caption}</span>}
              <button type="button" aria-label={item.albumSize ? 'Next post' : 'Next image'} onClick={() => step(1)}><Arrow /></button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
