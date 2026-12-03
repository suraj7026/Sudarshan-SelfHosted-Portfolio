import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './App.css';
import Header, { Section, sections, Theme } from './components/Header';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Contact from './components/Contact';
import { playTurnstile } from './components/metro';

const themeKey = 'portfolio-theme';

function getSavedTheme(): Theme {
  try {
    return localStorage.getItem(themeKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getSection(hash: string): Section | undefined {
  return sections.find((section) => hash === `#${section}`);
}

function App() {
  const [theme, setTheme] = useState<Theme>(getSavedTheme);
  const [activeSection, setActiveSection] = useState<Section>(() => getSection(window.location.hash) ?? 'about');
  const panoramaRef = useRef<HTMLElement>(null);
  const pendingSection = useRef<Section | null>(null);
  const animations = useRef<Animation[]>([]);
  const focusHeading = useRef<Section | null>(null);

  const cancelMotion = useCallback(() => {
    animations.current.forEach((animation) => animation.cancel());
    animations.current = [];
  }, []);

  const navigate = useCallback(async (section: Section, options: { push?: boolean; focus?: boolean } = {}) => {
    const panorama = panoramaRef.current;
    const target = document.getElementById(section);
    if (!panorama || !target) return;

    const currentIndex = Math.max(0, Math.min(sections.length - 1, Math.round(panorama.scrollLeft / panorama.clientWidth)));
    const targetIndex = sections.indexOf(section);

    cancelMotion();
    pendingSection.current = section;
    const direction = Math.sign(targetIndex - currentIndex);

    if (direction) {
      const outgoing = document.getElementById(sections[currentIndex]);
      if (outgoing) {
        const playing = playTurnstile(outgoing, direction, false);
        animations.current = playing;
        if (playing.length) {
          await Promise.allSettled(playing.map((animation) => animation.finished));
          if (animations.current !== playing) return;
        }
      }
    }

    if (options.focus) {
      if (target.inert) focusHeading.current = section;
      else target.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
    }
    panorama.scrollTo({ left: target.offsetLeft, behavior: 'auto' });
    setActiveSection(section);
    pendingSection.current = null;
    if (options.push && window.location.hash !== `#${section}`) window.history.pushState(null, '', `#${section}`);
    cancelMotion();

    if (direction) {
      const playing = playTurnstile(target, direction, true);
      animations.current = playing;
      if (playing.length) {
        void Promise.allSettled(playing.map((animation) => animation.finished)).then(() => {
          if (animations.current === playing) cancelMotion();
        });
      }
    }
  }, [cancelMotion]);

  useLayoutEffect(() => {
    if (focusHeading.current !== activeSection) return;
    focusHeading.current = null;
    document.getElementById(activeSection)?.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
  }, [activeSection]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The theme still applies for the current visit when storage is unavailable.
    }
  }, [theme]);

  useLayoutEffect(() => {
    const initial = document.getElementById(getSection(window.location.hash) ?? 'about');
    if (!initial) return;
    panoramaRef.current?.scrollTo({ left: initial.offsetLeft, behavior: 'auto' });
    const playing = playTurnstile(initial, 1, true);
    animations.current = playing;
    if (playing.length) {
      void Promise.allSettled(playing.map((animation) => animation.finished)).then(() => {
        if (animations.current === playing) cancelMotion();
      });
    }
    return cancelMotion;
  }, [cancelMotion]);

  useEffect(() => {
    const panorama = panoramaRef.current;
    if (!panorama) return;
    let scrollTimer = 0;

    const onScroll = () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (pendingSection.current) return;
        const index = Math.round(panorama.scrollLeft / panorama.clientWidth);
        const section = sections[index];
        if (!section) return;
        setActiveSection(section);
        const hashSection = getSection(window.location.hash);
        if (section !== (hashSection ?? 'about')) window.history.replaceState(null, '', `#${section}`);
      }, 110);
    };

    const onHashChange = () => { void navigate(getSection(window.location.hash) ?? 'about'); };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (!(event.target instanceof HTMLElement)) return;
      if (event.target.closest('input, textarea, select, button, .metro-filters') || event.target.isContentEditable) return;

      const current = pendingSection.current ?? sections[Math.round(panorama.scrollLeft / panorama.clientWidth)];
      const next = sections[sections.indexOf(current) + (event.key === 'ArrowRight' ? 1 : -1)];
      if (!next) return;

      event.preventDefault();
      const nav = event.target.closest('.metro-nav');
      if (nav) nav.querySelector<HTMLElement>(`[href="#${next}"]`)?.focus({ preventScroll: true });
      void navigate(next, { push: true, focus: !nav });
    };

    panorama.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(scrollTimer);
      panorama.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navigate]);

  const onPortfolioLink = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    const section = anchor && getSection(anchor.hash);
    if (!section) return;

    event.preventDefault();
    void navigate(section, { push: true, focus: !anchor.closest('.metro-header') });
  };

  return (
    <div className="app" onClick={onPortfolioLink}>
      <Header activeSection={activeSection} theme={theme} onThemeChange={setTheme} />
      <main ref={panoramaRef} className="metro-panorama" aria-label="Portfolio sections">
        <About active={activeSection === 'about'} />
        <Skills active={activeSection === 'skills'} />
        <Experience active={activeSection === 'experience'} />
        <Projects active={activeSection === 'projects'} />
        <Contact active={activeSection === 'contact'} />
      </main>
    </div>
  );
}

export default App;
