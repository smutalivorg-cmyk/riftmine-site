/* RiftMine — motion.js: появление блоков при прокрутке, параллакс фона. */
(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SELECTOR = [
    '.feature-card', '.clan-info-card', '.clan-card', '.rule',
    '.news-article', '.server-card', '.portal-cta', '.empty-state',
    '.about__list li', '.section-head', '.rules__note',
  ].join(',');

  const seen = new WeakSet();
  const showAll = () => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));

  const observer = 'IntersectionObserver' in window && !reduce.matches
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    : null;

  const register = (root = document) => {
    const items = Array.from(root.querySelectorAll(SELECTOR)).filter((el) => !seen.has(el));
    const groups = new Map();

    items.forEach((el) => {
      seen.add(el);
      el.classList.add('reveal');
      const parent = el.parentElement;
      const index = groups.get(parent) || 0;
      groups.set(parent, index + 1);
      el.style.setProperty('--i', String(index % 6));

      if (observer) observer.observe(el);
      else el.classList.add('is-visible');
    });
  };

  register();

  // Карточки, которые подгружаются с Firebase, тоже получают появление.
  if ('MutationObserver' in window && !reduce.matches) {
    new MutationObserver(() => register()).observe(document.body, { childList: true, subtree: true });
  }

  // Параллакс: фон медленнее уходит вниз при прокрутке, только на широких экранах.
  const bgs = Array.from(document.querySelectorAll('.hero__bg, .portal-hero__bg'));
  if (bgs.length && !reduce.matches) {
    let ticking = false;
    const update = () => {
      const y = Math.min(window.scrollY, 700);
      const wide = window.matchMedia('(min-width: 901px)').matches;
      bgs.forEach((bg) => {
        bg.style.transform = wide ? `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)` : '';
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  } else {
    showAll();
  }
})();
