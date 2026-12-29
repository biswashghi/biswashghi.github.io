import React from 'react';
import Callout from './Callout';
import Figure, { Gallery } from './Figure';
import PlacesMap from './PlacesMap';
import { OpenPostImage, PostImage } from './PostBody';
import { articleImage } from '../imageSizes';

const isExternalHref = (href) => typeof href === 'string' && /^https?:\/\//i.test(href);

const A = ({ children, ...props }) => {
  const href = props.href;
  const external = isExternalHref(href);
  return (
    <a
      {...props}
      target={external ? '_blank' : props.target}
      rel={external ? 'noopener noreferrer' : props.rel}
    >
      {/* Images inside links keep their existing destination. */}
      <OpenPostImage.Provider value={null}>{children}</OpenPostImage.Provider>
    </a>
  );
};

const Img = (props) => (
  <PostImage>
    <img loading="lazy" decoding="async" {...articleImage(props.src)} {...props} />
  </PostImage>
);

export const mdxComponents = {
  a: A,
  img: Img,
  Callout,
  Figure,
  Gallery,
  PlacesMap,
};
