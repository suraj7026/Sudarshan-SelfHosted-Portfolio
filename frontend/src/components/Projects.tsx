import React, { useEffect, useState } from 'react';
import { fetchProjects, Project as ProjectType } from '../services/api';
import { SectionHeader } from './metro';
import projectsSnapshot from '../data/projects.json';

const Projects = ({ active }: { active: boolean }) => {
  const [projects, setProjects] = useState<ProjectType[]>(projectsSnapshot);

  useEffect(() => {
    void fetchProjects().then(setProjects);
  }, []);

  return (
    <section id="projects" className="metro-panel" aria-labelledby="projects-title" inert={!active}>
      <div className="metro-shell metro-detail">
        <SectionHeader title="projects" />
        <div className="metro-entries">
          {projects.map((project) => {
            const [lead, ...points] = project.description
              .split('•')
              .map((point) => point.replace(/\\n/g, ' ').trim())
              .filter(Boolean);

            return (
              <article className="metro-entry" key={project.id} data-turnstile>
                <div className="metro-entry-identity">
                  {project.featured && <p className="metro-entry-featured">Featured project</p>}
                  <h3>{project.title}</h3>
                  {(project.repo_link || project.live_link) && (
                    <div className="metro-project-links">
                      {project.repo_link && (
                        <a className="metro-text-action" href={project.repo_link} target="_blank" rel="noopener noreferrer">
                          View code <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      {project.live_link && (
                        <a className="metro-text-action" href={project.live_link} target="_blank" rel="noopener noreferrer">
                          Visit project <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
                <div className="metro-entry-story">
                  {lead && <p className="metro-entry-lead">{lead}</p>}
                  {points.length > 0 && (
                    <ul className="metro-points">{points.map((point) => <li key={point}>{point}</li>)}</ul>
                  )}
                  {project.tech_stack?.length > 0 && (
                    <p className="metro-stack"><span>Built with</span> {project.tech_stack.join(' / ')}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Projects;
