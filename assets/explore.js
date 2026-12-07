(() => {
  'use strict';

  const paths = [...document.querySelectorAll('[data-path]')];
  const pathPanels = [...document.querySelectorAll('.role-panel')];
  const pathPrompt = document.querySelector('#path-prompt');

  paths.forEach(button => button.addEventListener('click', () => {
    const activePanelId = button.getAttribute('aria-controls');
    paths.forEach(path => path.setAttribute('aria-pressed', String(path === button)));
    pathPanels.forEach(panel => { panel.hidden = panel.id !== activePanelId; });
    pathPrompt.hidden = true;
  }));

  const assessment = document.querySelector('#rekomendacja-marty');
  document.querySelector('[data-open-sample]').addEventListener('click', () => {
    assessment.open = true;
    assessment.querySelector('summary').focus({ preventScroll: true });
  });

  const filters = [...document.querySelectorAll('[data-post-filter]')];
  const grid = document.querySelector('#post-grid');
  const posts = [...grid.querySelectorAll('[data-area]')];
  const count = document.querySelector('#post-count');

  filters.forEach(button => button.addEventListener('click', () => {
    const area = button.dataset.postFilter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));

    let visible = 0;
    posts.forEach(post => {
      post.hidden = area !== 'all' && post.dataset.area !== area;
      if (!post.hidden) visible++;
    });

    grid.classList.toggle('is-filtered', area !== 'all');
    count.textContent = visible;
  }));
})();
