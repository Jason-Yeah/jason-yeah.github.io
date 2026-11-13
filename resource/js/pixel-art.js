// Original bitmap name lettering, not a font transform.
(() => {
  'use strict';
  const site = window.JasonSite;
  const ns = 'http://www.w3.org/2000/svg';
  const node = (tag, attributes) => {
    const el = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
    return el;
  };
  const canvas = (width, height, className) => node('svg', {
    viewBox: `0 0 ${width} ${height}`, width, height, class: className,
    fill: 'currentColor', 'shape-rendering': 'crispEdges',
    'aria-hidden': 'true', focusable: 'false',
  });
  // Tall, connected glyphs with balanced widths and a deliberately wider J hook.
  // Original lettering informed by the reference's proportions, not a traced logo.
  const glyphs = {
    J: ['111111', '000001', '000001', '000001', '000001', '000001', '000001', '000001', '100001', '100001', '100001', '100001', '011110'],
    a: ['01110', '00001', '00001', '01111', '10001', '10001', '10001', '10011', '01101'],
    s: ['01111', '10000', '10000', '10000', '01110', '00001', '00001', '00001', '11110'],
    o: ['01110', '10001', '10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    n: ['11110', '10001', '10001', '10001', '10001', '10001', '10001', '10001', '10001'],
    Y: ['10001', '10001', '10001', '01010', '01010', '01010', '00100', '00100', '00100', '00100', '00100', '00100', '00100'],
    e: ['01110', '10001', '10001', '11111', '10000', '10000', '10000', '10000', '01111'],
  };
  site.pixelName = () => {
    const svg = canvas(450, 130, 'pixel-name');
    let column = 0;
    const runs = [];
    for (const letter of 'Jason Ye') {
      if (letter === ' ') { column += 3; continue; }
      const rows = glyphs[letter];
      rows.forEach((row, y) => {
        for (const match of row.matchAll(/1+/g)) {
          const x = (column + match.index) * 10;
          const top = (13 - rows.length + y) * 10;
          const width = match[0].length * 10;
          runs.push(`M${x} ${top}h${width}v10h-${width}z`);
        }
      });
      column += rows[0].length + 1;
    }
    // One path, touching full-size cells: no dotted lattice or subpixel seams.
    svg.append(node('path', { d: runs.join('') }));
    return svg;
  };
})();
