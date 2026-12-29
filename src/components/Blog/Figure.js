import React from 'react';
import { articleImage } from '../imageSizes';

const Figure = ({ src, alt, caption, width, height }) => {
  return (
    <figure className="figure">
      <img className="figure__img" src={src} {...articleImage(src)} alt={alt || ''} width={width} height={height}
        loading="lazy" decoding="async" />
      {caption ? <figcaption className="figure__cap">{caption}</figcaption> : null}
    </figure>
  );
};

export default Figure;
