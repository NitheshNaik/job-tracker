import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Antigravity GSAP motion hook:
 * - Staggers card grids by 0.1s with gentle spatial Y/tilt entrance
 * - Connects ScrollTrigger to reveal below-the-fold sections cleanly
 * - Adds subtle scroll parallax to ambient spatial depth layers
 * - Respects prefers-reduced-motion: reduce
 */
export function useAntigravityMotion(scopeRef, deps = []) {
  useEffect(() => {
    const scope = scopeRef?.current;
    if (!scope) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Immediate hero/header float-in
      const heroes = gsap.utils.toArray('.ag-hero', scope);
      if (heroes.length > 0) {
        gsap.from(heroes, {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

      // 2. Staggered card grids (0.1s domino cadence)
      const groups = gsap.utils.toArray('.ag-stagger-group', scope);
      groups.forEach((group) => {
        const items = group.querySelectorAll('.ag-stagger-item');
        if (!items.length) return;

        gsap.from(items, {
          y: 22,
          rotationX: 4,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 90%',
            once: true,
          },
        });
      });

      // 3. Scroll-linked floating section entrances
      const panels = gsap.utils.toArray('.ag-scroll-panel', scope);
      panels.forEach((panel) => {
        gsap.from(panel, {
          y: 26,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: panel,
            start: 'top 90%',
            once: true,
          },
        });
      });

      // 4. Ambient spatial parallax layers (background moves slower than foreground)
      const parallaxEls = gsap.utils.toArray('.ag-parallax', scope);
      parallaxEls.forEach((el) => {
        gsap.to(el, {
          yPercent: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
          },
        });
      });
    }, scope);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
