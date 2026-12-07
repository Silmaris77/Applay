(() => {
  'use strict';

  const assessment = document.querySelector('#rekomendacja-marty');
  document.querySelectorAll('[data-open-sample]').forEach(link => {
    link.addEventListener('click', () => {
      assessment.open = true;
      assessment.querySelector('summary').focus({ preventScroll: true });
    });
  });
})();
