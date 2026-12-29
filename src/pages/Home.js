import React from 'react';
import { Link } from 'react-router-dom';
import { posts } from '../blog/posts';
import { featuredProjects } from '../data/projects';
import buckets from '../data/art.json';
import useDocumentTitle from '../hooks/useDocumentTitle';
import PhotoRotation from '../components/PhotoRotation';
import Arrow from '../components/Arrow';
import ProjectRow from '../components/Projects/ProjectRow';
import { thumbnail } from '../components/imageSizes';

export default function Home() {
  useDocumentTitle();
  const latest = posts[0];
  const album = buckets.find(bucket => bucket.drawings.length);
  const artCover = album && `/assets/images/drawing/${album.drawings[0]}`;
  return (
    <div className="page page--home">
      <section className="lake-intro">
        <div className="intro-copy">
          <p className="overline">Michigan, USA</p>
          <h1>I build backend systems. This is <span>everything else.</span></h1>
          <p>I lead engineering on a loyalty platform at Capital One. After work I make games and tools, take photos, and write about my travels.</p>
          <Link viewTransition className="text-link" to="/projects">Explore projects <Arrow /></Link>
        </div>
        <PhotoRotation />
      </section>
      <section className="work-list">
        <div className="section-line">
          <h2>Selected projects</h2>
          <Link viewTransition className="sub-link" to="/projects">See all <Arrow /></Link>
        </div>
        {featuredProjects.slice(0, 2).map(project => <ProjectRow heading="h3" key={project.id} project={project} />)}
      </section>
      <div className="side-notes">
        {latest && (
          <Link viewTransition to={`/blog/${latest.slug}`}>
            {latest.cover?.src && <img width="104" height="84" src={latest.cover.src} {...thumbnail(latest.cover.src)} alt="" loading="lazy" />}
            <div><span className="overline">Latest writing</span><h2 style={{ viewTransitionName: `post-${latest.slug}` }}>{latest.title}</h2></div>
            <Arrow />
          </Link>
        )}
        {album && (
          <Link viewTransition to="/art">
            <img width="104" height="84" src={artCover} {...thumbnail(artCover)} alt="" loading="lazy" />
            <div><span className="overline">Art</span><h2>{album.title}</h2></div>
            <Arrow />
          </Link>
        )}
      </div>
    </div>
  );
}
