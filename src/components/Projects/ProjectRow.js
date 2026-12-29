import React from 'react';
import WorkRow from '../WorkRow';

export default function ProjectRow({ project, heading = 'h2' }) {
  return (
    <WorkRow
      to={`/projects/${project.id}`}
      heading={heading}
      title={project.title}
      description={project.blurb || project.description}
      category={project.category}
      image={project.icon || project.gallery?.[0].src}
      imageTransition={`artwork-${project.id}`}
    />
  );
}
