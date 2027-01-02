import React from 'react';
import { Link } from 'react-router-dom';
import Arrow from './Arrow';
import Logo, { LOGO } from './Logo';
import { thumbnail } from './imageSizes';

export default function WorkRow({ to, title, description, category, image, heading: Heading = 'h3', titleTransition }) {
  return (
    <Link viewTransition={Boolean(titleTransition)} className="work-row" data-category={category} to={to}>
      {image === LOGO ? <Logo className="work-icon" width="72" height="72" /> : image && (
        <img className="work-icon" width="72" height="72" src={image} {...thumbnail(image)} alt="" loading="lazy" />
      )}
      <div>
        <Heading className="work-title" style={{ viewTransitionName: titleTransition }}>{title}</Heading>
        {description && <p>{description}</p>}
      </div>
      <span className="work-category">{category}</span>
      <Arrow />
    </Link>
  );
}
