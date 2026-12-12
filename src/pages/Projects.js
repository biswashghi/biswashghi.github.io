import React from 'react';
import { featuredProjects, projectSections } from '../data/projects';
import useDocumentTitle from '../hooks/useDocumentTitle';
import ProjectCard from '../components/Projects/ProjectCard';

export default function Projects() {
  useDocumentTitle('Projects');
  return (
    <>
      {featuredProjects.map((project) => (
        <ProjectCard key={project.id} {...project} />
      ))}
      {projectSections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.projects.map((project, i) => (
            <details key={project.id} className="build">
              <summary>
                <small>{String(i + 1).padStart(2, '0')}</small>
                {project.title}
              </summary>
              <p>{project.summary}</p>
              <div className="out">
                {project.links.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </details>
          ))}
        </section>
      ))}
    </>
  );
}
