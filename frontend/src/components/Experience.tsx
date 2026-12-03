import React, { useEffect, useState } from 'react';
import { fetchExperience, formatDate, Experience as ExperienceType } from '../services/api';
import { SectionHeader } from './metro';
import experienceSnapshot from '../data/experience.json';

const Experience = ({ active }: { active: boolean }) => {
  const [experiences, setExperiences] = useState<ExperienceType[]>(experienceSnapshot);

  useEffect(() => {
    void fetchExperience().then(setExperiences);
  }, []);

  return (
    <section id="experience" className="metro-panel" aria-labelledby="experience-title" inert={!active}>
      <div className="metro-shell metro-detail">
        <SectionHeader title="experience" />
        <div className="metro-entries">
          {experiences.map((experience) => (
            <article className="metro-entry" key={experience.id} data-turnstile>
              <div className="metro-entry-identity">
                <h3>{experience.company}</h3>
                <p className="metro-entry-meta">
                  {formatDate(experience.start_date)} – {formatDate(experience.end_date)}
                  {experience.location && <><br />{experience.location}</>}
                </p>
              </div>
              <div className="metro-entry-story">
                <p className="metro-entry-lead">{experience.role}</p>
                {experience.achievements?.length > 0 && (
                  <ul className="metro-points">
                    {experience.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
