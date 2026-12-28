const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgRoot(size = 15) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}

function appendShape(svg, tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  svg.appendChild(el);
}

/**
 * Creates a clean return/load arrow SVG (↩) using createElementNS (zero innerHTML).
 */
export function createLoadIcon() {
  const svg = createSvgRoot(15);
  appendShape(svg, 'polyline', { points: '9 14 4 9 9 4' });
  appendShape(svg, 'path', { d: 'M20 20v-7a4 4 0 0 0-4-4H4' });
  return svg;
}

/**
 * Creates a minimalist trash icon SVG using createElementNS (zero innerHTML).
 */
export function createTrashIcon() {
  const svg = createSvgRoot(15);
  appendShape(svg, 'polyline', { points: '3 6 5 6 21 6' });
  appendShape(svg, 'path', {
    d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  });
  return svg;
}
