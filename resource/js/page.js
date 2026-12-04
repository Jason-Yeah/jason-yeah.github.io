(() => {
  'use strict';
  const site = window.JasonSite;
  const { t, profile } = site;
  site.initPage = function initPage() {
    document.querySelector('#year').textContent = new Date().getFullYear();
    document.querySelector('#update-label').textContent = t('Last updated:', '最后更新：');
    const updated = document.querySelector('#last-updated');
    updated.dateTime = profile.lastUpdated;
    updated.textContent = profile.lastUpdated;
    document.querySelector('.hero-summary').textContent = profile.summary;
    const heading = document.querySelector('.hero h1');
    heading.textContent = t('Jason Ye', '叶子森');
    if (site.isEnglish) {
      const text = document.createElement('span');
      text.className = 'sr-only'; text.textContent = profile.name;
      heading.replaceChildren(text, site.pixelName());
    }
    document.querySelector('.skip-link').textContent = t('Skip to content', '跳转到正文');
    document.querySelector('.page-nav').setAttribute('aria-label', t('Pages', '页面导航'));
    document.querySelector('.terminal').setAttribute('aria-label', t('Read-only personal terminal', '只读个人终端'));
    document.querySelector('#terminal-input').setAttribute('aria-label', t('Enter terminal command', '输入终端命令'));
    document.querySelector('.footer-note').textContent = t('A small corner of the web.', '互联网的一小角。');
    document.querySelector('#vim-shortcuts').textContent = t('hjkl/arrows · v/V select · y copy · / search · :q exit', 'hjkl/方向键 · v/V 选择 · y 复制 · / 搜索 · :q 退出');
    document.querySelector('#vim-viewer').setAttribute('aria-label', t('Read-only file viewer', '只读文件查看器'));
    document.querySelector('#vim-ex-command').setAttribute('aria-label', t('Vim command', 'Vim 命令'));
    document.querySelector('#vim-close').setAttribute('aria-label', t('Close file viewer', '关闭文件查看器'));
    document.querySelector('#usage-before').textContent = t('Type or click ', '输入或点击 ');
    document.querySelector('#usage-after').textContent = t(' for usage instructions.', ' 查看使用说明。');
    document.querySelector('#language-code').textContent = t('CN', 'EN');
    const toggle = document.querySelector('#language-toggle');
    const switchLabel = t('Switch to Chinese', '切换为英文');
    toggle.setAttribute('aria-label', switchLabel);
    toggle.title = switchLabel;
    toggle.addEventListener('click', () => {
      const url = new URL(location.href);
      if (site.isEnglish) url.searchParams.set('lang', 'zh');
      else url.searchParams.delete('lang');
      location.replace(url.href);
    });
    let timer;
    document.addEventListener('click', async event => {
      const button = event.target.closest('[data-copy-email]');
      if (!button) return;
      clearTimeout(timer);
      const status = button.parentElement.querySelector('[data-copy-status]');
      try {
        await navigator.clipboard.writeText(profile.email);
        status.textContent = t('Copied.', '已复制。');
      } catch {
        status.textContent = t('Please copy the email address above.', '请手动复制上方邮箱地址。');
      }
      timer = setTimeout(() => { status.textContent = ''; }, 4500);
    });
  };
})();
