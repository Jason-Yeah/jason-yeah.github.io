// A thicker visual caret over a real input: native editing, IME and selection remain intact.
(() => {
  'use strict';
  window.JasonSite.mountTerminalCaret = input => {
    const entry = document.createElement('span');
    entry.className = 'terminal-entry';
    const measure = document.createElement('span');
    measure.className = 'terminal-caret-measure';
    measure.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('span');
    bar.className = 'terminal-caret';
    bar.setAttribute('aria-hidden', 'true');
    input.before(entry);
    entry.append(input, measure, bar);
    let frame = null;
    let composing = false;
    function update() {
      frame = null;
      const visible = document.activeElement === input && document.hasFocus() && !document.hidden &&
        !input.disabled && !composing && input.selectionStart === input.selectionEnd;
      entry.dataset.caret = visible ? 'visible' : 'hidden';
      if (!visible) return;
      measure.textContent = input.value.slice(0, input.selectionStart || 0);
      const x = measure.getBoundingClientRect().width - input.scrollLeft;
      bar.style.left = `${Math.max(0, Math.min(input.clientWidth - bar.offsetWidth, x))}px`;
    }
    function refresh() {
      // Hide immediately on blur/IME/backgrounding, without waiting for a hidden tab's rAF.
      if (document.activeElement !== input || document.hidden || composing || input.disabled) entry.dataset.caret = 'hidden';
      if (frame === null && !document.hidden) frame = requestAnimationFrame(update);
    }
    for (const event of ['input', 'keydown', 'keyup', 'click', 'select', 'scroll', 'focus', 'blur']) input.addEventListener(event, refresh);
    input.addEventListener('compositionstart', () => { composing = true; refresh(); });
    input.addEventListener('compositionend', () => { composing = false; refresh(); });
    document.addEventListener('selectionchange', refresh);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('blur', () => { entry.dataset.caret = 'hidden'; });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(refresh).observe(entry);
    else window.addEventListener('resize', refresh);
    document.fonts.ready.then(refresh);
    refresh();
    // Only event-driven measurements; blinking is CSS-only, with no frame loop or timer.
    return { refresh, isComposing: () => composing };
  };
})();
