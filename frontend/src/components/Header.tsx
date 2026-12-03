import React, { useLayoutEffect, useRef } from 'react';
import { RESUME_URL } from '../config/minio';

export const sections = ['about', 'skills', 'experience', 'projects', 'contact'] as const;
export type Section = typeof sections[number];
export type Theme = 'light' | 'dark';

interface HeaderProps {
  activeSection: Section;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const Header = ({ activeSection, theme, onThemeChange }: HeaderProps) => {
  const navRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector('[aria-current="location"]');
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;

    const first = nav.firstElementChild?.firstElementChild;
    if (!first) return;
    const offset = link.getBoundingClientRect().left - first.getBoundingClientRect().left;
    nav.scrollTo({
      left: offset,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [activeSection]);

  return (
    <header className="metro-header">
      <div className="metro-masthead metro-shell">
        <a href="#about" className="metro-brand">
          <span className="metro-mark" aria-hidden="true" />
          Sudarshan Rajagopalan
        </a>
        <div className="metro-header-actions">
          <div className="metro-theme" role="group" aria-label="Color theme">
            {(['dark', 'light'] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={theme === choice}
                onClick={() => onThemeChange(choice)}
              >
                {choice === 'dark' ? 'Dark' : 'Light'}
              </button>
            ))}
          </div>
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="metro-header-resume">
            Résumé <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <nav ref={navRef} className="metro-nav" aria-label="Portfolio">
        <div className="metro-pivot-strip metro-shell">
          {sections.map((section) => (
            <a
              key={section}
              href={`#${section}`}
              aria-current={activeSection === section ? 'location' : undefined}
            >
              {section}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
};

export default Header;
