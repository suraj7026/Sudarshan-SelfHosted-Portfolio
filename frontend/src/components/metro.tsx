import React from 'react';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function playTurnstile(panel: HTMLElement, direction: number, entering: boolean): Animation[] {
  if (prefersReducedMotion()) return [];

  const { top, bottom } = panel.getBoundingClientRect();
  const items = Array.from(panel.querySelectorAll<HTMLElement>('[data-turnstile]')).filter((item) => {
    const bounds = item.getBoundingClientRect();
    return bounds.bottom > top && bounds.top < bottom;
  });

  const keyframes = entering
    ? [
        { transform: `rotateY(${direction > 0 ? 84 : -82}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.28 },
        { transform: 'rotateY(0deg)', opacity: 1 },
      ]
    : [
        { transform: 'rotateY(0deg)', opacity: 1 },
        { opacity: 1, offset: 0.6 },
        { transform: `rotateY(${direction > 0 ? -84 : 84}deg)`, opacity: 0 },
      ];

  return items.map((item, index) => item.animate(keyframes, {
    duration: entering ? 370 : 200,
    delay: Math.min(index, 5) * (entering ? 30 : 22),
    easing: entering ? 'cubic-bezier(0.1, 0.9, 0.2, 1)' : 'cubic-bezier(0.7, 0, 0.9, 0.2)',
    fill: 'both',
  }));
}

export const SectionHeader = ({ title }: { title: string }) => (
  <div className="metro-section-head" data-turnstile>
    <h2 id={`${title}-title`} tabIndex={-1}>{title}</h2>
  </div>
);
