import { useLayoutEffect, useRef, useState } from 'react';

const marks = new Map();
export function readMark(slug) {
  try {
    return marks.has(slug) ? marks.get(slug) : JSON.parse(localStorage.getItem('sketch.read.' + slug));
  } catch {
    return marks.get(slug);
  }
}

export function useReader(slug) {
  const article = useRef(null),
    body = useRef(null),
    ribbon = useRef(null);
  const [headings, setHeadings] = useState([]);
  useLayoutEffect(() => {
    if (!body.current) return;
    const nodes = [...body.current.querySelectorAll('h2,h3')];
    nodes.forEach((node) => (node.tabIndex = -1));
    setHeadings(nodes);
  }, [slug]);
  useLayoutEffect(() => {
    if (!body.current) return;
    const blocks = [...body.current.children];
    const story = article.current;
    const marker = ribbon.current;
    const saved = readMark(slug);
    let timer;
    function save() {
      const line = innerHeight * 0.16;
      const index = blocks.findIndex((block) => block.getBoundingClientRect().bottom > line);
      const rect = blocks[index]?.getBoundingClientRect();
      const mark =
        scrollY > 100 && story.getBoundingClientRect().bottom > innerHeight + 12 && rect
          ? { index, fraction: (line - rect.top) / Math.max(1, rect.height) }
          : null;
      marks.set(slug, mark);
      try {
        if (mark) localStorage.setItem('sketch.read.' + slug, JSON.stringify(mark));
        else localStorage.removeItem('sketch.read.' + slug);
      } catch {}
    }
    function update() {
      const end = story.getBoundingClientRect().bottom + scrollY - innerHeight;
      const ratio = Math.max(0, Math.min(1, scrollY / Math.max(1, end)));
      marker.style.top = 64 + ratio * Math.max(0, innerHeight - 180) + 'px';
      marker.title = Math.round(ratio * 100) + '% read · Back to top';
      marker.setAttribute('aria-label', marker.title);
      clearTimeout(timer);
      timer = setTimeout(save, 180);
    }
    const frame = requestAnimationFrame(() => {
      const rect = blocks[saved?.index]?.getBoundingClientRect();
      if (rect && Number.isFinite(saved.fraction))
        scrollTo(0, scrollY + rect.top + rect.height * saved.fraction - innerHeight * 0.16);
      update();
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pagehide', save);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('pagehide', save);
    };
  }, [slug]);
  return { headings, article, body, ribbon };
}
