import React, { Children, useState } from 'react';
import { articleImage } from '../imageSizes';
import { PostImage } from './PostBody';

const Figure = ({ src, alt, caption, width, height }) => {
  // Published photos have dimensions at build time. Draft uploads need to
  // decode once before the editor knows their proportions.
  const [measured, setMeasured] = useState(null);
  const ratio = width && height ? width / height : measured;
  const shape = !ratio || ratio === 1 ? 'square' : ratio > 1 ? 'landscape' : 'portrait';
  const measure = event => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (naturalHeight) setMeasured(naturalWidth / naturalHeight);
  };
  return (
    <figure className="figure" style={{ '--ratio': ratio }} data-shape={shape}>
      <PostImage caption={caption}>
        <img className="figure__img" src={src} {...articleImage(src, { autoSize: true })}
          alt={alt || ''} width={width} height={height} loading="lazy" decoding="async"
          onLoad={width && height ? undefined : measure} />
      </PostImage>
      {caption ? <figcaption className="figure__cap">{caption}</figcaption> : null}
    </figure>
  );
};

export function Gallery({ children }) {
  const figures = Children.toArray(children).filter(child => typeof child !== 'string' || child.trim());
  const rows = [];
  for (let i = 0; i < figures.length;) {
    // End longer sequences with two pairs instead of a triple and a singleton.
    const count = figures.length - i === 4 ? 2 : 3;
    rows.push(<div className="figure-row" key={i}>{figures.slice(i, i + count)}</div>);
    i += count;
  }
  return <div className="photo-group">{rows}</div>;
}

export default Figure;
