(() => {
  'use strict';

  const header = document.querySelector('.apx header');
  const main = document.querySelector('#tresc');
  const navLinks = [...header.querySelectorAll('nav a[href^="#"]')];
  const sections = [...new Set(navLinks.map(link => link.hash))].map(hash => ({
    hash,
    element: document.getElementById(hash.slice(1))
  })).filter(item => item.element).sort((a, b) =>
    a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  );
  const progress = document.createElement('span');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  header.append(progress);

  let scrollFrame = 0;
  let activeHash;
  function updateNavigation() {
    scrollFrame = 0;
    const available = document.documentElement.scrollHeight - innerHeight;
    const readingLine = header.getBoundingClientRect().bottom + Math.min(innerHeight * 0.18, 110);
    let active = '';
    for (const { hash, element } of sections) {
      if (element.getBoundingClientRect().top <= readingLine) active = hash;
    }
    if (available > 0 && available - scrollY < 2) active = sections.at(-1)?.hash ?? '';

    if (active !== activeHash) {
      activeHash = active;
      navLinks.forEach(link => {
        if (link.hash === activeHash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    progress.style.setProperty('--reading', available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0);
  }

  function scheduleNavigation() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener('scroll', scheduleNavigation, { passive: true });
  window.addEventListener('resize', scheduleNavigation);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleNavigation).observe(main);
  scheduleNavigation();

  const spotlight = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const cards = '.door, .method article, .sim-grid article, .post-card, .reviews-grid article';
  let activeCard = null;
  let pointerFrame = 0;

  function clearSpotlight() {
    cancelAnimationFrame(pointerFrame);
    if (!activeCard) return;
    activeCard.style.removeProperty('--spot-x');
    activeCard.style.removeProperty('--spot-y');
    activeCard = null;
  }

  main.addEventListener('pointermove', event => {
    if (!spotlight.matches || event.pointerType !== 'mouse') return;
    const card = event.target.closest(cards);
    if (card !== activeCard) clearSpotlight();
    if (!card) return;
    activeCard = card;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', (event.clientX - bounds.left) + 'px');
      card.style.setProperty('--spot-y', (event.clientY - bounds.top) + 'px');
    });
  }, { passive: true });
  main.addEventListener('pointerleave', clearSpotlight);
  spotlight.addEventListener('change', clearSpotlight);
})();
