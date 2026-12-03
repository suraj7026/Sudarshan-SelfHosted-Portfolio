import React, { useEffect, useState } from 'react';
import profileImage from '../assets/hero-profile.png';
import experienceSnapshot from '../data/experience.json';
import { fetchExperience, Experience } from '../services/api';

function previousCompanies(experience: Experience[]) {
  return Array.from(new Set(experience.filter((job) => job.end_date).map((job) => job.company)));
}

const About = ({ active }: { active: boolean }) => {
  const [companies, setCompanies] = useState(() => previousCompanies(experienceSnapshot));

  useEffect(() => {
    void fetchExperience().then((experience) => setCompanies(previousCompanies(experience)));
  }, []);

  return (
    <section id="about" className="metro-panel metro-hero" aria-labelledby="about-title" inert={!active}>
      <div className="metro-shell metro-hero-layout">
        <div className="metro-hero-copy">
          <div data-turnstile>
            <p className="metro-hero-role">Cloud AI Engineer <span>at Google</span></p>
            <h1 id="about-title" className="metro-hero-name" tabIndex={-1}>
              <span>Sudarshan</span> <span>Rajagopalan<span className="metro-period" aria-hidden="true" /></span>
            </h1>
          </div>
          <p className="metro-hero-sub" data-turnstile>
            I build scalable backend systems, AI applications, and the cloud infrastructure that runs them.
          </p>
          <div className="metro-hero-actions" data-turnstile>
            <a href="#projects" className="metro-action">View projects <span aria-hidden="true">→</span></a>
            <a href="#contact" className="metro-text-action">Get in touch <span aria-hidden="true">↗</span></a>
          </div>
        </div>

        <div className="metro-hero-photo" data-turnstile>
          <img src={profileImage} alt="Sudarshan Rajagopalan" fetchPriority="high" />
        </div>

        <div className="metro-hero-footer" data-turnstile>
          {companies.length > 0 && (
            <div className="metro-prior">
              <p>Previously at</p>
              <ul>{companies.map((company) => <li key={company}>{company}</li>)}</ul>
            </div>
          )}
          <a className="metro-next" href="#skills">
            <span>Next</span> Skills <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default About;
