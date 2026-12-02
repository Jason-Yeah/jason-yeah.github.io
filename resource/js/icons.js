// Lucide icons (ISC) plus an original pixel Help mark; see ../icons/README.md.
// Inline SVG avoids external <use> restrictions when opening via file://.
(() => {
  'use strict';
  const icons = {
    about: [['circle', { cx: 12, cy: 8, r: 5 }], ['path', { d: 'M20 21a8 8 0 0 0-16 0' }]],
    research: [['path', { d: 'M12 5v16' }], ['path', { d: 'M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z' }]],
    projects: [['path', { d: 'M18 19a5 5 0 0 1-5-5v8' }], ['path', { d: 'M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5' }], ['circle', { cx: 13, cy: 12, r: 2 }], ['circle', { cx: 20, cy: 19, r: 2 }]],
    awards: [['path', { d: 'm15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526' }], ['circle', { cx: 12, cy: 8, r: 6 }]],
    contact: [['path', { d: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7' }], ['rect', { x: 2, y: 4, width: 20, height: 16, rx: 2 }]],
    info: [['path', { d: 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z' }], ['path', { d: 'M14 2v5a1 1 0 0 0 1 1h5' }], ['path', { d: 'M16 22a4 4 0 0 0-8 0' }], ['circle', { cx: 12, cy: 15, r: 3 }]],
    recommendations: [['path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }], ['path', { d: 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' }]],
    help: [['path', { d: 'M7 1h9v3H7zM4 4h3v3H4zM16 4h3v6h-3zM13 10h3v3h-3zM10 13h3v3h-3zM10 19h3v3h-3z' }]],
  };
  window.JasonSite.navIcon = view => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false', class: 'nav-icon' })) svg.setAttribute(key, value);
    if (view === 'help') {
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
      svg.setAttribute('shape-rendering', 'crispEdges');
    }
    for (const [tag, attributes] of icons[view] || []) {
      const node = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      svg.append(node);
    }
    return svg;
  };
})();
