import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import ImageViewer from '../ImageViewer';

export const OpenPostImage = createContext(null);

export function PostImage({ children, caption }) {
  const open = useContext(OpenPostImage);
  if (!open) return children;
  const label = children.props.alt || caption;
  return (
    <button type="button" className="post-image" aria-haspopup="dialog"
      aria-label={label ? `Enlarge image: ${label}` : 'Enlarge image'}
      data-caption={caption} onClick={open}>
      {children}
    </button>
  );
}

export default function PostBody({ children }) {
  const body = useRef(null);
  const [viewer, setViewer] = useState(null);
  const open = useCallback(event => {
    // Take one snapshot on demand. DOM order includes every gallery and
    // standalone photo, even when the same source appears more than once.
    const buttons = Array.from(body.current.querySelectorAll('.post-image'));
    const items = buttons.map(button => {
      const image = button.querySelector('img');
      return {
        src: image.src,
        displaySrc: image.naturalWidth ? image.currentSrc : undefined,
        alt: image.alt,
        caption: button.dataset.caption || image.alt,
      };
    });
    setViewer({ items, index: buttons.indexOf(event.currentTarget) });
  }, []);

  return (
    <>
      <div className="post__body prose" ref={body}>
        <OpenPostImage.Provider value={open}>{children}</OpenPostImage.Provider>
      </div>
      {viewer && (
        <ImageViewer items={viewer.items} index={viewer.index}
          onSelect={index => setViewer({ ...viewer, index })} onClose={() => setViewer(null)} />
      )}
    </>
  );
}
