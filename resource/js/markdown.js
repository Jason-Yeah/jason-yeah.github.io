// Local, pinned Marked + DOMPurify: Markdown is content, never executable UI.
(() => {
  'use strict';
  const site = window.JasonSite;
  const cache = new Map();
  site.loadMarkdown = (key, { priority = 'auto' } = {}) => {
    if (!/^[a-z][a-z-]*$/.test(key)) return Promise.reject(new Error('Invalid content key'));
    const path = `content/${site.isEnglish ? 'en' : 'zh'}/${key}.md`;
    if (!cache.has(path)) {
      const request = (async () => {
        if (location.protocol === 'file:') throw new Error('HTTP preview required');
        // Honor the HTTP cache instead of forcing a network revalidation per visit.
        const response = await fetch(path, { priority });
        if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
        return response.text();
      })();
      cache.set(path, request);
      // A failed fetch must be retryable without reloading the whole site.
      request.catch(() => { if (cache.get(path) === request) cache.delete(path); });
    }
    return cache.get(path);
  };
  site.preloadMarkdown = () => {
    if (location.protocol === 'file:') return;
    const keys = new Set(Object.values(site.pages).flatMap(page => page.sections));
    // Small, shared text blocks; prefetch only the active language. The same
    // promises serve navigation, so concurrent loads never duplicate requests.
    for (const key of keys) {
      void site.loadMarkdown(key, { priority: 'low' }).catch(() => {});
    }
  };
  site.renderMarkdown = text => {
    const html = window.marked.parse(text, { gfm: true, breaks: false, async: false });
    const fragment = window.DOMPurify.sanitize(html, {
      RETURN_DOM_FRAGMENT: true,
      ALLOWED_TAGS: ['p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'strong', 'em', 'del', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
      ALLOWED_ATTR: ['href', 'title', 'start', 'colspan', 'rowspan'],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false,
    });
    for (const a of fragment.querySelectorAll('a[href]')) {
      let url;
      try { url = new URL(a.getAttribute('href'), location.href); }
      catch { a.removeAttribute('href'); continue; }
      if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) {
        a.removeAttribute('href');
        continue;
      }
      if (url.origin !== location.origin && ['http:', 'https:'].includes(url.protocol)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      } else if (url.origin === location.origin && url.pathname === location.pathname) {
        const view = url.searchParams.get('view');
        if (view && site.resolveView(view)) a.dataset.view = view;
      }
    }
    return fragment;
  };
})();
