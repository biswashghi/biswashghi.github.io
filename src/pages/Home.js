import React from 'react';
import { Link } from 'react-router-dom';
import { posts } from '../blog/posts';
import { featuredProjects } from '../data/projects';
import buckets from '../data/art.json';
import useDocumentTitle from '../hooks/useDocumentTitle';
import PhotoRotation from '../components/PhotoRotation';
import Arrow from '../components/Arrow';
import ProjectRow from '../components/Projects/ProjectRow';
import WorkRow from '../components/WorkRow';

export default function Home() {
  useDocumentTitle();
  const latest = posts[0];
  const album = buckets.find(bucket => bucket.drawings.length);
  return (
    <div className="page page--home">
      <section className="lake-intro">
        <div className="intro-copy">
          <p className="overline">Michigan, USA</p>
          <h1>Hi, I’m <span>Biswash.</span></h1>
          <p>I lead a team building rewards systems at Capital One. In my spare time, I build things for myself, take a lot of photos, and occasionally get around to writing about the places I’ve been.</p>
          <Link viewTransition className="text-link" to="/projects">See my projects <Arrow /></Link>
        </div>
        <PhotoRotation />
      </section>
      <section className="work-list">
        <h2>Selected work</h2>
        {featuredProjects.slice(0, 2).map(project => <ProjectRow heading="h3" key={project.id} project={project} />)}
        {latest && (
          <WorkRow
            to={`/blog/${latest.slug}`}
            category="Writing"
            title={latest.title}
            description={latest.excerpt}
            image={latest.cover?.src}
            titleTransition={`post-${latest.slug}`}
          />
        )}
        {album && (
          <WorkRow
            to="/art"
            category="Art"
            title={album.title}
            description={album.description}
            image={`/assets/images/drawing/${album.drawings[0]}`}
          />
        )}
      </section>
    </div>
  );
}
