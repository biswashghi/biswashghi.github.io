import React from 'react';
import { allProjects } from '../data/projects';
import ProjectRow from '../components/Projects/ProjectRow';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Projects() {
  useDocumentTitle('Projects');
  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Projects</h1>
      </header>
      <div className="work-list">
        {allProjects.map(project => <ProjectRow key={project.id} project={project} />)}
      </div>
    </div>
  );
}
