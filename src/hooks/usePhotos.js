import { useCallback, useEffect, useMemo, useState } from 'react';

export const instagramURL = 'https://www.instagram.com/photos.by.biswash/';

function validPhoto(photo) {
  return /^https:\/\/(?:[\w-]+\.)*(?:cdninstagram\.com|fbcdn\.net)\//i.test(photo?.src) &&
    /^https:\/\/(?:www\.)?instagram\.com\/p\/[\w-]+\/?$/.test(photo?.href) &&
    typeof photo.caption === 'string';
}

function withPreviews(photo) {
  const { src, href, caption, preview, width, height } = photo;
  if (!/^[a-f0-9]{20}$/.test(preview)) return { src, href, caption, displaySrc: src, thumb: src };
  const base = '/assets/instagram/' + preview;
  return { src, href, caption, width, height, displaySrc: base + '.webp', thumb: base + '-thumb.webp' };
}

// The feed emits consecutive photos from each post with the same permalink.
// Keep one navigation sequence for the slideshow and full-screen viewer.
function groupPhotos(items) {
  const posts = new Map();
  for (const photo of items) {
    if (!posts.has(photo.href)) posts.set(photo.href, []);
    posts.get(photo.href).push(photo);
  }
  return [...posts.values()].flatMap(post => post.map((photo, albumIndex) => ({
    ...photo, albumIndex, albumSize: post.length,
  })));
}

// Both directions land on the cover, even when leaving a middle slide.
export function adjacentPost(photos, index, direction) {
  const current = photos[index];
  const start = index - current.albumIndex;
  if (direction > 0) return (start + current.albumSize) % photos.length;
  const previous = (start + photos.length - 1) % photos.length;
  return previous - photos[previous].albumIndex;
}

export default function usePhotos() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setItems([]);
    }, 12000);
    fetch('/assets/instagram.json', { signal: controller.signal, cache: 'no-cache' })
      .then(response => response.ok ? response.json() : [])
      .then(data => {
        if (!controller.signal.aborted) setItems(Array.isArray(data) ? data.filter(validPhoto).map(withPreviews) : []);
      })
      .catch(() => { if (!controller.signal.aborted) setItems([]); })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const photos = useMemo(() => groupPhotos(items || []), [items]);
  const discard = useCallback(src => {
    // An open tab may still have the previous deployment's feed. Fall back
    // to Instagram if its corresponding preview has disappeared.
    setItems(list => list.filter(photo => photo.src !== src).map(photo =>
      photo.displaySrc === src ? { ...photo, displaySrc: photo.src } :
      photo.thumb === src ? { ...photo, thumb: photo.displaySrc } : photo
    ));
  }, []);
  return { pending: items === null, photos, discard };
}
