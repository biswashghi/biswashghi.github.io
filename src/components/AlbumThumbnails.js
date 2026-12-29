import React from 'react';

// Measure on selection too, since adjacent slideshow images can already be loaded.
export function trackAlbumImage(image) {
  const frame = image.closest('.rotation-frame, .viewer-stage');
  const measure = () => frame.style.setProperty('--album-ratio', image.naturalWidth / image.naturalHeight);
  if (image.naturalWidth) measure();
  else image.addEventListener('load', measure, { once: true });
  return () => {
    image.removeEventListener('load', measure);
    frame.style.removeProperty('--album-ratio');
  };
}

export default function AlbumThumbnails({ items, index, select, onError }) {
  const photo = items[index];
  if (!(photo.albumSize > 1)) return null;
  const start = index - photo.albumIndex;
  const others = items.slice(start, start + photo.albumSize).filter(item => item !== photo);
  return (
    <div className="album-thumbnails" role="group" aria-label="Other photos in this post">
      {others.map((other, slot) => (
        <button key={slot} type="button" onClick={() => select(start + other.albumIndex)}
          aria-label={`Show photo ${other.albumIndex + 1} of ${photo.albumSize} in this post`}>
          <img src={other.thumb} width="60" height="60" alt="" loading="lazy" fetchPriority="low"
            referrerPolicy="no-referrer" onError={() => onError?.(other.thumb)} />
        </button>
      ))}
    </div>
  );
}
