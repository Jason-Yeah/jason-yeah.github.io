// Deferred classic scripts need no build step. Serve over HTTP for Markdown fetches.
// Dependencies are loaded in order by index.html; each file isolates its own state.
(() => {
  'use strict';
  window.JasonSite.initPage();
  window.JasonSite.initTerminal();
  window.JasonSite.initViews();
  // Warm content in the background before the first click or page command.
  window.JasonSite.preloadMarkdown();
  if (document.body.dataset.view === 'home' && matchMedia('(pointer: fine)').matches) {
    document.querySelector('#terminal-input').focus({ preventScroll: true });
  }
})();
