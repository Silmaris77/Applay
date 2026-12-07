(() => {
  'use strict';

  const card = document.querySelector('#question-card');
  const question = card.querySelector('#card-question');
  const notes = card.querySelector('#card-notes');
  const printNotes = card.querySelector('#print-notes');
  const drafts = new Map();
  let activeKey = '';

  document.addEventListener('applay:question-card', event => {
    const { key, text } = event.detail;
    activeKey = key;
    question.textContent = text;
    notes.value = drafts.get(key) ?? '';
    card.showModal();
    notes.focus({ preventScroll: true });
  });

  notes.addEventListener('input', () => drafts.set(activeKey, notes.value));
  card.querySelector('[data-print-card]').addEventListener('click', () => {
    printNotes.textContent = notes.value;
    window.print();
  });

  if ('IntersectionObserver' in window) {
    const finale = document.querySelector('.contact-orbits');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      finale.classList.add('is-seen');
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(finale);
  }
})();
