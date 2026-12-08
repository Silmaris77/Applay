(() => {
  'use strict';

  const demo = document.querySelector('#porownanie');
  const priorities = [...demo.querySelectorAll('input[name="hiring-priority"]')];
  const notes = [...demo.querySelectorAll('[data-priority]')];

  function showPriority(value) {
    notes.forEach(note => { note.hidden = note.dataset.priority !== value; });
  }

  priorities.forEach(input => {
    input.addEventListener('change', () => {
      if (input.checked) showPriority(input.value);
    });
  });
  showPriority(priorities.find(input => input.checked).value);
})();
