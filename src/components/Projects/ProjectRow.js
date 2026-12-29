import React from 'react';
import { Link } from 'react-router-dom';
import Arrow from '../Arrow';
import { thumbnail } from '../imageSizes';

export default function ProjectRow({ project, heading: Heading = 'h2' }) {
  const image = project.icon || project.gallery?.[0].src;
  return (
    <Link viewTransition className="work-row" data-category={project.category} to={`/projects/${project.id}`}>
      {image && <img className="work-icon" style={{ viewTransitionName: `artwork-${project.id}` }} width="72" height="72" src={image} {...thumbnail(image)} alt="" />}
      <div>
        <Heading className="work-title">{project.title}</Heading>
        <p>{project.blurb || project.description}</p>
      </div>
      <span className="work-category">{project.category}</span>
      <Arrow />
    </Link>
  );
}
