// Minecraft-inspired, not a game renderer: original 8x8 glyphs and CSS-only motion.
// Reference notes and source links are documented in README.md.
(() => {
  'use strict';
  const active = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const supported = new Set(['research', 'projects', 'awards']);
  // Original low-resolution marks. No Minecraft texture files are distributed.
  const glyphs = [
    ['00011000', '00100100', '00100000', '00100000', '00111000', '00001000', '01001000', '00110000'],
    ['01111000', '00001000', '00111000', '00100000', '00100100', '00100100', '00011000', '00000000'],
    ['00100000', '00101100', '01111000', '00100000', '00111000', '00001000', '00011000', '00000000'],
    ['00100100', '00100100', '00111100', '00000100', '00011100', '00010000', '00011000', '00000000'],
    ['00011000', '00100100', '00100100', '00011000', '00010000', '01110000', '00010000', '00000000'],
    ['01000000', '01011000', '01100100', '01001000', '01110000', '00010000', '00110000', '00000000'],
  ];
  function dispose(entry) {
    clearTimeout(entry.timer);
    entry.layer.remove();
    active.delete(entry);
  }
  const clear = () => { for (const entry of active) dispose(entry); };
  function rune(index) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('focusable', 'false');
    const cells = [];
    glyphs[index % glyphs.length].forEach((row, y) => {
      for (const match of row.matchAll(/1+/g)) cells.push(`M${match.index} ${y}h${match[0].length}v1h-${match[0].length}z`);
    });
    for (const fill of ['#7b7488', '#fff']) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', cells.join(''));
      path.setAttribute('fill', fill);
      // A hard one-pixel shadow, not a blurred glow or vector outline.
      if (fill !== '#fff') { path.setAttribute('transform', 'translate(.5 .5)'); path.setAttribute('opacity', '.8'); }
      svg.append(path);
    }
    return svg;
  }
  function play(host, view) {
    clear();
    if (!supported.has(view) || reduced.matches || document.hidden) return;
    const headings = [...host.querySelectorAll('section h3')].filter(heading => {
      const bounds = heading.getBoundingClientRect();
      return bounds.top >= 36 && bounds.bottom <= innerHeight - 12;
    }).slice(0, 2);
    for (const heading of headings) {
      const layer = document.createElement('span');
      layer.className = 'enchant-burst';
      layer.setAttribute('aria-hidden', 'true');
      const entry = { layer, timer: null };
      const range = document.createRange();
      range.selectNodeContents(heading);
      const textWidth = Math.min(heading.clientWidth, range.getBoundingClientRect().width);
      for (let i = 0; i < 4; i++) {
        const particle = document.createElement('span');
        particle.className = 'enchant-rune';
        particle.style.left = `${Math.max(8, Math.min(heading.clientWidth - 26, textWidth * (.15 + i * .22)))}px`;
        particle.style.setProperty('--drift', `${(i % 2 ? 1 : -1) * (9 + Math.floor(Math.random() * 8))}px`);
        particle.style.setProperty('--rise', `${32 + i * 8}px`);
        particle.style.setProperty('--size', `${i % 3 === 0 ? 24 : 16}px`);
        particle.style.setProperty('--duration', `${3600 + i * 120}ms`);
        particle.style.setProperty('--delay', `${i * 180}ms`);
        // Like a sprite selected at birth, the glyph stays fixed during its lifetime.
        particle.append(rune(Math.floor(Math.random() * glyphs.length)));
        layer.append(particle);
      }
      layer.addEventListener('animationend', event => {
        // The single outer transform/opacity animation owns the short lifetime.
        if (!event.target.matches('.enchant-rune') || event.animationName !== 'enchant-rise') return;
        event.target.remove();
        if (!layer.childElementCount) dispose(entry);
      });
      heading.append(layer);
      active.add(entry);
      entry.timer = setTimeout(() => dispose(entry), 5000);
    }
  }
  reduced.addEventListener('change', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  window.addEventListener('pagehide', clear);
  window.JasonSite.enchant = { play, clear };
})();
