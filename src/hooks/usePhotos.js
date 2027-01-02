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

// Each photo has its own link, such as /photos/DhpOdiJO3Pg, or /photos/DhneWgiFs0_/2
// for the second in a post. These must match writePhotoPages in scripts/page-previews.cjs.
export const photoPath = (post, slide = 1) => `/photos/${post}${Number(slide) > 1 ? `/${Number(slide)}` : ''}`;

function withPaths(items) {
  const slides = new Map();
  return items.map(photo => {
    const post = new URL(photo.href).pathname.split('/')[2];
    slides.set(post, (slides.get(post) || 0) + 1);
    return { ...photo, path: photoPath(post, slides.get(post)) };
  });
}

// Both directions land on the cover, even when leaving a middle slide.
export function adjacentPost(photos, index, direction) {
  const current = photos[index];
  const start = index - current.albumIndex;
  if (direction > 0) return (start + current.albumSize) % photos.length;
  const previous = (start + photos.length - 1) % photos.length;
  return previous - photos[previous].albumIndex;
}

// Home and Photos share one public feed. A quick switch can happen while
// the first request is still loading. Never cache an error or an empty feed.
let cachedFeed;
let pendingFeed;

function readFeed() {
  return cachedFeed?.expires > Date.now() ? cachedFeed.items : null;
}

function loadFeed() {
  if (pendingFeed) return pendingFeed;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  pendingFeed = fetch('/assets/instagram.json', { signal: controller.signal, cache: 'no-cache' })
    .then(response => response.ok ? response.json() : [])
    .then(data => {
      const items = Array.isArray(data) ? withPaths(data.filter(validPhoto).map(withPreviews)) : [];
      if (items.length) cachedFeed = { items, expires: Date.now() + 5 * 60 * 1000 };
      return items;
    })
    .catch(() => [])
    .finally(() => {
      clearTimeout(timeout);
      pendingFeed = null;
    });
  return pendingFeed;
}

export default function usePhotos() {
  const [items, setItems] = useState(readFeed);
  useEffect(() => {
    if (items !== null) return;
    let active = true;
    loadFeed().then(feed => { if (active) setItems(feed); });
    return () => { active = false; };
  }, [items]);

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
