import React from 'react';
import { Link } from 'react-router-dom';
import ProjectGallery from './ProjectGallery';

const ProjectCard = ({
    title,
    id,
    icon,
    description,
    gallery,
    highlights = [],
    tags = [],
    links = []
}) => {
    return (
        <div className={`project-card${gallery?.length ? ' project-card--illustrated' : ''}`}>
            <div>
                {icon && !gallery?.length && <img className="work-icon" style={{ viewTransitionName: `artwork-${id}` }} src={icon} alt="" width="72" height="72" />}
                <h1 className="project-title">{title}</h1>
                <p className="project-description">{description}</p>
            </div>
            {gallery?.length ? <ProjectGallery key={id} id={id} title={title} images={gallery} /> : null}
            <div>
                {links.length ? (
                    <div className="project-actions">
                        {links.map(({ href, label, ghost }) => {
                            const className = `button button--small${ghost ? ' button--ghost' : ''}`;
                            return href.startsWith('/')
                                ? <Link key={href} className={className} viewTransition to={href}>{label}</Link>
                                : <a key={href} className={className} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
                        })}
                    </div>
                ) : null}
                {highlights.length ? (
                    <ul className="project-highlights">
                        {highlights.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                ) : null}
                {tags.length ? (
                    <div className="project-tags" aria-label="Project tags">
                        {tags.map((tag) => (
                            <span key={tag} className="project-tag">{tag}</span>
                        ))}
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ProjectCard;
