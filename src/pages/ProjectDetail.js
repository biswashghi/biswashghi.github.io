import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { allProjects } from '../data/projects';
import ProjectCard from '../components/Projects/ProjectCard';
import Arrow from '../components/Arrow';
import useDocumentTitle from '../hooks/useDocumentTitle';
import NotFound, { NOT_FOUND } from './NotFound';

export default function ProjectDetail() {
  const { id } = useParams();
  const current = allProjects.findIndex(p => p.id === id);
  const project = allProjects[current];
  useDocumentTitle(project ? project.title : NOT_FOUND);
  if (!project) return <NotFound />;
  const next = allProjects[(current + 1) % allProjects.length];
  return (
    <article className="page project-detail">
      <Link to="/projects" className="back"><Arrow back /> All projects</Link>
      <ProjectCard key={id} {...project} />
      <Link className="next-link" to={`/projects/${next.id}`}>
        <span>Next project</span> {next.title} <Arrow />
      </Link>
    </article>
  );
}
