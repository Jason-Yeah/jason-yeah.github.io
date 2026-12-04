// URL views and command navigation share one renderer and the same content data.
(() => {
  'use strict';
  const site = window.JasonSite;
  const { t, pages, sections } = site;
  site.resolveView = value => Object.hasOwn(pages, value) ? value : null;
  const readView = () => {
    const url = new URL(location.href);
    // A fragment route keeps local file:// previews portable.
    return new URLSearchParams(url.hash.replace(/^#/, '')).get('view') || url.searchParams.get('view') || 'home';
  };
  site.viewHref = view => {
    const url = new URL(location.href);
    url.searchParams.delete('view');
    url.hash = '';
    if (location.protocol === 'file:') {
      if (view !== 'home') url.hash = `view=${view}`;
    } else if (view !== 'home') url.searchParams.set('view', view);
    return url.href;
  };
  const element = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  function link(title, href) {
    const a = element('a', title);
    a.href = href;
    if (href.startsWith('https://')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function renderSection(key) {
    const data = sections[key];
    const section = element('section');
    section.dataset.section = key;
    if (data.title) section.append(element('h3', `## ${data.title}`));
    for (const text of data.paragraphs || []) section.append(element('p', text));
    if (data.items) {
      const ul = element('ul');
      for (const text of data.items) ul.append(element('li', text));
      section.append(ul);
    }
    if (data.entries) {
      const ul = element('ul', '', 'entry-list');
      for (const entry of data.entries) {
        const item = element('li');
        const title = entry.href ? link(entry.title, entry.href) : element('span', entry.title);
        title.classList.add('entry-title');
        item.append(title);
        if (entry.meta) item.append(element('p', entry.meta, 'entry-meta'));
        if (entry.description) item.append(element('p', entry.description, 'entry-description'));
        if (entry.copyEmail) {
          const controls = element('div', '', 'copy-controls');
          const button = element('button', t('[copy email]', '[复制邮箱]'));
          button.type = 'button'; button.dataset.copyEmail = '';
          const status = element('span'); status.dataset.copyStatus = ''; status.setAttribute('role', 'status');
          controls.append(button, status); item.append(controls);
        }
        ul.append(item);
      }
      section.append(ul);
    }
    if (data.note) section.append(element('p', data.note, 'section-note'));
    return section;
  }
  site.initViews = function initViews() {
    const host = document.querySelector('#view-content');
    function render() {
      site.enchant.clear();
      const requested = readView();
      const view = site.resolveView(requested);
      const data = view ? pages[view] : null;
      document.body.dataset.view = view || 'not-found';
      document.title = view === 'home' ? t('Jason Ye | Personal Website', '叶子森 | Jason Ye') : `${data?.title || t('Not found', '未找到页面')} | Jason Ye`;
      host.replaceChildren();
      host.hidden = view === 'home';
      if (view !== 'home') {
        const header = element('div', '', 'view-heading');
        const heading = element('h2', `# ${data?.title || t('Not found', '未找到页面')}`);
        heading.tabIndex = -1;
        const back = link(t('← home', '← 首页'), site.viewHref('home'));
        back.dataset.view = 'home';
        header.append(heading, back); host.append(header);
        if (data) for (const section of data.sections) host.append(renderSection(section));
        else host.append(element('p', t('This view does not exist. Choose a link above or type help.', '此页面不存在，请选择上方链接或输入 help。')));
      }
      document.querySelectorAll('a[data-view]').forEach(a => {
        const target = a.dataset.view;
        a.href = site.viewHref(target);
        if (target === view) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
        if (a.closest('.page-nav')) {
          a.replaceChildren(site.navIcon(target), element('span', pages[target].title));
        }
      });
      document.querySelector('#page-status').textContent = data?.title || t('Page not found', '未找到页面');
      window.dispatchEvent(new CustomEvent('site:viewchange', { detail: { view } }));
    }
    site.navigate = function navigate(view) {
      const resolved = site.resolveView(view);
      if (!resolved) return;
      const href = site.viewHref(resolved);
      // Navigation replaces this document's view, not the browser history entry.
      // Back (including mobile swipe-back) should leave the site, not replay commands.
      if (href !== location.href) history.replaceState(null, '', href);
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      site.enchant.play(host, resolved);
    };
    document.addEventListener('click', event => {
      const a = event.target.closest('a[data-view]');
      if (!a || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || a.target === '_blank') return;
      event.preventDefault();
      site.navigate(a.dataset.view);
      host.querySelector('h2')?.focus({ preventScroll: true });
    });
    window.addEventListener('popstate', render);
    window.addEventListener('hashchange', render);
    render();
  };
})();
