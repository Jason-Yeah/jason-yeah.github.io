// Clicks and terminal commands replace the same view; page bodies come from Markdown.
(() => {
  'use strict';
  const site = window.JasonSite;
  const { t, pages } = site;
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
  // This is UI, not Markdown. Keep the copy control wired to the contact link.
  function addEmailControls(section) {
    const email = [...section.querySelectorAll('a[href]')].find(a => a.getAttribute('href') === `mailto:${site.profile.email}`);
    if (!email) return;
    const controls = element('div', '', 'copy-controls');
    const button = element('button', t('[copy email]', '[复制邮箱]'));
    button.type = 'button'; button.dataset.copyEmail = '';
    const status = element('span'); status.dataset.copyStatus = ''; status.setAttribute('role', 'status');
    controls.append(button, status);
    (email.closest('li') || section).append(controls);
  }
  function renderSection(key, text) {
    const section = element('section', '', 'markdown-body');
    section.dataset.section = key;
    section.append(site.renderMarkdown(text));
    if (key === 'contact') addEmailControls(section);
    return section;
  }
  site.initViews = function initViews() {
    const host = document.querySelector('#view-content');
    let revision = 0;
    async function render(animate = false) {
      const currentRevision = ++revision;
      site.enchant.clear();
      const view = site.resolveView(readView());
      const data = view ? pages[view] : null;
      document.body.dataset.view = view || 'not-found';
      document.title = view === 'home' ? t('Jason Ye | Personal Website', '叶子森 | Jason Ye') : `${data?.title || t('Not found', '未找到页面')} | Jason Ye`;
      host.replaceChildren();
      host.hidden = view === 'home';
      host.removeAttribute('aria-busy');
      if (view !== 'home') {
        const header = element('div', '', 'view-heading');
        const heading = element('h2', `# ${data?.title || t('Not found', '未找到页面')}`);
        heading.tabIndex = -1;
        const back = element('a', t('← home', '← 首页'));
        back.href = site.viewHref('home'); back.dataset.view = 'home';
        header.append(heading, back); host.append(header);
        if (!data) host.append(element('p', t('This view does not exist. Choose a link above or type help.', '此页面不存在，请选择上方链接或输入 help。')));
      }
      document.querySelectorAll('a[data-view]').forEach(a => {
        const target = a.dataset.view;
        a.href = site.viewHref(target);
        if (target === view) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
        if (a.closest('.page-nav')) a.replaceChildren(site.navIcon(target), element('span', pages[target].title));
      });
      document.querySelector('#page-status').textContent = data?.title || t('Page not found', '未找到页面');
      // Notify immediately so commands clear the old transcript even during loading.
      window.dispatchEvent(new CustomEvent('site:viewchange', { detail: { view } }));
      if (!data?.sections.length) return;
      const loading = element('p', t('Loading…', '正在加载…'), 'content-status');
      host.append(loading); host.setAttribute('aria-busy', 'true');
      try {
        const texts = await Promise.all(data.sections.map(key => site.loadMarkdown(key, { priority: 'high' })));
        // A slower previous request must never overwrite the current page.
        if (currentRevision !== revision) return;
        const sections = data.sections.map((key, index) => renderSection(key, texts[index]));
        loading.remove(); host.append(...sections);
        if (animate) site.enchant.play(host, view);
      } catch (error) {
        if (currentRevision !== revision) return;
        loading.textContent = location.protocol === 'file:'
          ? t('Markdown needs an HTTP preview. Run python3 -m http.server 8000 in the project folder, then open http://localhost:8000.', 'Markdown 需要 HTTP 预览。请在项目目录运行 python3 -m http.server 8000，再打开 http://localhost:8000。')
          : t('Could not load the content. Please check your connection and retry.', '内容加载失败，请检查网络后重试。');
        const retry = element('button', t('Retry', '重试'));
        retry.type = 'button'; retry.dataset.retryView = '';
        host.append(retry);
        console.error('Markdown content load failed:', error);
      } finally {
        if (currentRevision === revision) host.removeAttribute('aria-busy');
      }
    }
    site.navigate = function navigate(view) {
      const resolved = site.resolveView(view);
      if (!resolved) return;
      const href = site.viewHref(resolved);
      // Back (including mobile swipe-back) leaves the site, not past commands.
      if (href !== location.href) history.replaceState(null, '', href);
      void render(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    document.addEventListener('click', event => {
      if (event.target.closest('[data-retry-view]')) { void render(); return; }
      const a = event.target.closest('a[data-view]');
      if (!a || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || a.target === '_blank') return;
      event.preventDefault();
      site.navigate(a.dataset.view);
      host.querySelector('h2')?.focus({ preventScroll: true });
    });
    window.addEventListener('popstate', () => { void render(); });
    window.addEventListener('hashchange', () => { void render(); });
    void render();
  };
})();
