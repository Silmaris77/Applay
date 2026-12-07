(() => {
  'use strict';

  const hero = document.querySelector('.home');
  const artwork = document.querySelector('.plate');
  const prefersMotion = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  let frame = 0;

  function resetArtwork() {
    cancelAnimationFrame(frame);
    artwork.style.removeProperty('--hero-x');
    artwork.style.removeProperty('--hero-y');
    artwork.style.removeProperty('--hero-glint');
  }

  hero.addEventListener('pointermove', (event) => {
    if (!prefersMotion.matches || event.pointerType !== 'mouse') return;

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;

      artwork.style.setProperty('--hero-x', (x * 14).toFixed(2) + 'px');
      artwork.style.setProperty('--hero-y', (y * 9).toFixed(2) + 'px');
      artwork.style.setProperty('--hero-glint', (0.25 + 0.5 * (x + 0.5)).toFixed(2));
    });
  });

  hero.addEventListener('pointerleave', resetArtwork);
  prefersMotion.addEventListener('change', resetArtwork);

  const scene = document.querySelector('#dzien87');
  const stars = scene.querySelector('.story-stars');
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 38; index++) {
    const star = document.createElement('span');
    star.style.left = ((index * 47 + 13) % 101) + '%';
    star.style.top = ((index * 71 + 8) % 99) + '%';
    star.style.setProperty('--star-size', index % 8 === 0 ? '3px' : '2px');
    star.style.setProperty('--star-delay', -(index % 11) * 0.63 + 's');
    star.style.setProperty('--star-period', 3.8 + (index % 5) * 0.8 + 's');
    fragment.append(star);
  }
  stars.append(fragment);

  // Play each orbit once when its card is visible, including on touch screens.
  if ('IntersectionObserver' in window) {
    const orbitObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-seen');
        orbitObserver.unobserve(entry.target);
      }
    }, { threshold: 0.55 });

    document.querySelectorAll('.orbit-art').forEach((art) => orbitObserver.observe(art));

    const sceneObserver = new IntersectionObserver(([entry]) => {
      scene.classList.toggle('is-visible', entry.isIntersecting);
    });
    sceneObserver.observe(scene);
  }
})();
