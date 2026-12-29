import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { allProjects, featuredProjects } from '../data/projects';
import ProjectRow from '../components/Projects/ProjectRow';
import useDocumentTitle from '../hooks/useDocumentTitle';

const categories = ['All', ...new Set(allProjects.map(p => p.category).filter(Boolean))];

export default function Projects() {
  useDocumentTitle('Projects');
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = categories.includes(params.get('type')) ? params.get('type') : 'All';
  const change = (field, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(field, value);
    else next.delete(field);
    setParams(next, { replace: true, preventScrollReset: true, flushSync: true });
  };
  const browse = !query && category === 'All';
  const matches = allProjects.filter(project => {
    if (browse) return !featuredProjects.includes(project);
    const text = [project.title, project.category, project.blurb, project.description, ...(project.highlights || []), ...(project.tags || [])].join(' ');
    return (category === 'All' || project.category === category) && text.toLowerCase().includes(query.trim().toLowerCase());
  });

  return (
    <div className="page">
      <header className="page__header page__row">
        <h1 className="page__title">Projects</h1>
        <input type="search" className="project-search" placeholder="Search projects" aria-label="Search projects" value={query} onChange={e => change('q', e.target.value)} />
      </header>
      <div className="filters" role="group" aria-label="Project type">
        {categories.map(type => (
          <button key={type} type="button" aria-pressed={category === type} onClick={() => change('type', type === 'All' ? '' : type)}>
            {type === 'All' ? 'All projects' : type + 's'}
          </button>
        ))}
      </div>
      {browse && (
        <section className="work-list">
          <h2>Featured</h2>
          {featuredProjects.map(project => <ProjectRow key={project.id} project={project} />)}
        </section>
      )}
      <section className="work-list" key={category}>
        <h2 aria-live="polite">{browse ? 'More projects' : `${matches.length} ${matches.length === 1 ? 'project' : 'projects'}`}</h2>
        {matches.map(project => <ProjectRow key={project.id} project={project} />)}
        {!matches.length && !browse && <button type="button" className="text-link" onClick={() => setParams({})}>Clear search and filters</button>}
      </section>
    </div>
  );
}
