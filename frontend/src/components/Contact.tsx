import React from 'react';
import { RESUME_URL } from '../config/minio';
import Footer from './Footer';

const contactMethods = [
  { label: 'Email', value: 'sudarshanr2308@gmail.com', href: 'mailto:sudarshanr2308@gmail.com' },
  { label: 'LinkedIn', value: 'Sudarshan Rajagopalan', href: 'https://in.linkedin.com/in/sudarshan-rajagopalan', external: true },
  { label: 'GitHub', value: 'suraj7026', href: 'https://github.com/suraj7026', external: true },
  { label: 'Phone', value: '+91 80722 63579', href: 'tel:+918072263579' },
];

const Contact = ({ active }: { active: boolean }) => (
  <section id="contact" className="metro-panel" aria-labelledby="contact-title" inert={!active}>
    <div className="metro-shell metro-contact">
      <div className="metro-contact-layout">
        <div>
          <div className="metro-section-head" data-turnstile>
            <h2 id="contact-title" tabIndex={-1}>let’s connect<span className="metro-period" aria-hidden="true" /></h2>
          </div>
          <p className="metro-contact-copy" data-turnstile>
            I’m open to collaborations and conversations about cloud infrastructure, backend systems, and applied AI.
          </p>
          <div data-turnstile>
            <a className="metro-action" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
              View résumé <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <ul className="metro-contact-methods">
          {contactMethods.map(({ label, value, href, external }) => (
            <li key={label} data-turnstile>
              <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
                <span className="metro-contact-label">{label}</span>
                <span className="metro-contact-value">{value} <span aria-hidden="true">{external ? '↗' : '→'}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Footer />
    </div>
  </section>
);

export default Contact;
