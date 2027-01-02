import React, { useState } from 'react';
import ImageViewer from './ImageViewer';
import AlbumThumbnails from './AlbumThumbnails';
import usePhotoSwipe from '../hooks/usePhotoSwipe';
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

// Photography passes `selected` and `onSelect` to keep the open photo in the address.
export default function ImageCollection({ items, onError, preserveAspectRatio = false, renderGallery, selected, onSelect }) {
  const [ownSrc, setOwnSrc] = useState(null);
  const selectedSrc = onSelect ? selected : ownSrc;
  const select = onSelect || (item => setOwnSrc(item?.src));
  const index = selectedSrc ? items.findIndex(entry => entry.src === selectedSrc) : -1;
  const open = i => select(items[i]);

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
      <ImageViewer items={items} index={index} onSelect={open} onClose={() => select(null)} onError={onError} />
    </>
  );
}
