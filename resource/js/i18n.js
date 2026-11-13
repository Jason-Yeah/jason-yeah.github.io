(() => {
  'use strict';
  const site = window.JasonSite = window.JasonSite || {};
  site.isEnglish = new URLSearchParams(location.search).get('lang') !== 'zh';
  site.t = (en, zh) => site.isEnglish ? en : zh;
  document.documentElement.lang = site.isEnglish ? 'en' : 'zh';
})();
