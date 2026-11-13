// Deferred classic scripts preserve file:// preview support without a build step.
// Dependencies are loaded in order by index.html; each file isolates its own state.
(() => {
  'use strict';
  window.JasonSite.initPage();
  window.JasonSite.initTerminal();
  window.JasonSite.initViews();
  if (document.body.dataset.view === 'home' && matchMedia('(pointer: fine)').matches) {
    document.querySelector('#terminal-input').focus({ preventScroll: true });
  }
})();
