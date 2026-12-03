import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconType } from 'react-icons';
import { FaPython, FaJava, FaJs, FaReact, FaHtml5, FaGitAlt, FaAws, FaDocker, FaLinux, FaRobot, FaBrain, FaDatabase, FaCode, FaLanguage, FaMagic, FaLink, FaSitemap, FaChartLine, FaPlug, FaCubes, FaGithub, FaServer, FaInfinity, FaCloud } from 'react-icons/fa';
import { SiGo, SiTypescript, SiPostgresql, SiTensorflow, SiPytorch, SiOpenai, SiDjango, SiFastapi, SiCplusplus } from 'react-icons/si';
import { fetchSkills, Skill as SkillType } from '../services/api';
import { prefersReducedMotion, SectionHeader } from './metro';
import skillsSnapshot from '../data/skills.json';

interface SkillItem {
  id: number;
  name: string;
  category: string;
  description: string;
  icon: React.ReactNode;
}

// Helper to bypass TS JSX type errors with React 19 + react-icons
const Icon = (Component: IconType) =>
  React.createElement(Component as React.ComponentType<{ size: number }>, { size: 20 });

// Icon mapping based on icon_name from database
const iconMap: Record<string, IconType> = {
  'python': FaPython,
  'java': FaJava,
  'go': SiGo,
  'javascript': FaJs,
  'typescript': SiTypescript,
  'react': FaReact,
  'nodejs': FaJs,
  'html5': FaHtml5,
  'django': SiDjango,
  'fastapi': SiFastapi,
  'aws': FaAws,
  'docker': FaDocker,
  'postgresql': SiPostgresql,
  'tensorflow': SiTensorflow,
  'pytorch': SiPytorch,
  'openai': SiOpenai,
  'git': FaGitAlt,
  'linux': FaLinux,
  'azuredevops': FaCloud,
  'cpp': SiCplusplus,
  'database': FaDatabase,
  'brain': FaBrain,
  'robot': FaRobot,
  'language': FaLanguage,
  'code': FaCode,
  'magic': FaMagic,
  'link': FaLink,
  'sitemap': FaSitemap,
  'chart': FaChartLine,
  'api': FaCode,
  'plug': FaPlug,
  'cubes': FaCubes,
  'github': FaGithub,
  'azure': FaCloud,
  'server': FaServer,
  'infinity': FaInfinity,
};

const toSkillItem = (skill: SkillType): SkillItem => ({
  id: skill.id,
  name: skill.skill,
  category: skill.category,
  description: skill.description,
  icon: Icon(iconMap[skill.icon_name.toLowerCase()] || FaCode),
});

const Skills = ({ active }: { active: boolean }) => {
  const filtersRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const flipTimer = useRef<number | null>(null);
  const [allSkills, setAllSkills] = useState(() => skillsSnapshot.map(toSkillItem));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [flippedSkillId, setFlippedSkillId] = useState<number | null>(null);
  const [categoryDirection, setCategoryDirection] = useState(0);

  useEffect(() => {
    void fetchSkills().then((skills) => setAllSkills(skills.map(toSkillItem)));
    return () => {
      if (flipTimer.current !== null) window.clearTimeout(flipTimer.current);
    };
  }, []);

  const categories = ['all', ...Array.from(new Set(allSkills.map((skill) => skill.category)))];
  const category = categories.includes(selectedCategory) ? selectedCategory : 'all';
  const filteredSkills = category === 'all' ? allSkills : allSkills.filter((skill) => skill.category === category);

  useLayoutEffect(() => {
    const filters = filtersRef.current;
    const selected = filters?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (filters && selected && filters.scrollWidth > filters.clientWidth) {
      const left = selected.offsetLeft - filters.offsetLeft;
      filters.scrollTo({ left: Math.max(0, left - 3), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }

    const grid = gridRef.current;
    const panel = grid?.closest<HTMLElement>('.metro-panel');
    if (!categoryDirection || !grid || !panel || prefersReducedMotion()) return;
    const { top, bottom } = panel.getBoundingClientRect();
    const animations = Array.from(grid.children).filter((tile) => {
      const bounds = tile.getBoundingClientRect();
      return bounds.bottom > top && bounds.top < bottom;
    }).map((tile, index) => tile.animate([
      { transform: `translateX(${categoryDirection * 20}px) rotateY(${categoryDirection * 12}deg)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], {
      duration: 300,
      delay: Math.min(index, 5) * 30,
      easing: 'cubic-bezier(0.1, 0.9, 0.2, 1)',
      fill: 'backwards',
    }));
    return () => animations.forEach((animation) => animation.cancel());
  }, [category, categoryDirection]);

  const selectCategory = (next: string) => {
    if (next === category) return;
    setCategoryDirection(Math.sign(categories.indexOf(next) - categories.indexOf(category)));
    setSelectedCategory(next);
    setFlippedSkillId(null);
    if (flipTimer.current !== null) window.clearTimeout(flipTimer.current);
  };

  const toggleSkill = (id: number) => {
    if (flipTimer.current !== null) window.clearTimeout(flipTimer.current);
    if (flippedSkillId === id) {
      setFlippedSkillId(null);
      return;
    }
    setFlippedSkillId(id);
    flipTimer.current = window.setTimeout(() => {
      setFlippedSkillId(null);
      flipTimer.current = null;
    }, 510);
  };

  return (
    <section id="skills" className="metro-panel" aria-labelledby="skills-title" inert={!active}>
      <div className="metro-shell metro-detail">
        <SectionHeader title="skills" />
        <div className="metro-filters" ref={filtersRef} role="group" aria-label="Skill categories" data-turnstile>
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={name === category} onClick={() => selectCategory(name)}>
              {name === 'all' ? 'All' : name}
            </button>
          ))}
        </div>
        <div className="metro-skill-grid" ref={gridRef}>
          {filteredSkills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              className="skill-flip"
              data-turnstile
              aria-pressed={flippedSkillId === skill.id}
              aria-label={skill.name + ' — ' + skill.category}
              aria-describedby={'skill-description-' + skill.id}
              onClick={() => toggleSkill(skill.id)}
            >
              <span className="skill-flip-inner">
                <span className="skill-face skill-front">
                  <span className="skill-icon" aria-hidden="true">{skill.icon}</span>
                  <span className="skill-name">{skill.name}</span>
                  <span className="skill-desc" id={'skill-description-' + skill.id}>{skill.description}</span>
                </span>
                <span className="skill-face skill-back" aria-hidden="true">
                  <span>Category</span>
                  <strong>{skill.category}</strong>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
