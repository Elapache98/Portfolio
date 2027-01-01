// Liquid glass: bends whatever is behind the glass around its rim, like the edge of a thick lens.
// Only Chromium browsers can run an SVG filter on a backdrop. Safari, Firefox and everything on iPhone
// keep the version at the end of styles.css, which draws the thick edge with light and shadow instead.
(function () {
  const brands = navigator.userAgentData && navigator.userAgentData.brands;
  if (!brands || !brands.some(b => b.brand === 'Chromium')) return;

  const GLASS = '.floating-toolbar, .floating-logo, .toolbar-hamburger, .close-thought-btn, #lightbox-close, .footer-contact, .last-row.has-footer-forest > p';
  const NS = 'http://www.w3.org/2000/svg';

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  document.body.appendChild(svg);

  // Red and green hold how far each pixel is bent sideways and up/down. Alpha in the second image marks the rim.
  function drawLens(w, h, radius, rim) {
    const make = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const bend = make(), edge = make();
    const bendCtx = bend.getContext('2d'), edgeCtx = edge.getContext('2d');
    const bendData = bendCtx.createImageData(w, h), edgeData = edgeCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - (w / 2 - radius), qy = Math.abs(py) - (h / 2 - radius);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        const corner = Math.hypot(ox, oy);
        const inside = radius - corner - Math.min(Math.max(qx, qy), 0); // distance in from the edge

        let nx = 0, ny = 0; // points out through the nearest edge
        if (corner > 0) { nx = ox / corner * Math.sign(px); ny = oy / corner * Math.sign(py); }
        else if (qx > qy) nx = Math.sign(px);
        else ny = Math.sign(py);

        const t = Math.min(1, Math.max(0, 1 - inside / rim)); // 1 at the edge, 0 where the rim ends
        const amount = 1 - Math.sqrt(1 - t * t);               // curve of a rounded glass edge
        const i = (y * w + x) * 4;
        bendData.data[i] = Math.round(127.5 - nx * amount * 127.5);
        bendData.data[i + 1] = Math.round(127.5 - ny * amount * 127.5);
        bendData.data[i + 2] = 128;
        bendData.data[i + 3] = 255;
        edgeData.data[i + 3] = Math.round(255 * t * t * (3 - 2 * t));
      }
    }
    bendCtx.putImageData(bendData, 0, 0);
    edgeCtx.putImageData(edgeData, 0, 0);
    return [bend.toDataURL(), edge.toDataURL()];
  }

  let count = 0;
  const filters = new WeakMap();

  function fit(el) {
    const style = getComputedStyle(el);
    const w = el.offsetWidth, h = el.offsetHeight;
    const size = `${w}x${h}`;
    const current = filters.get(el);

    // On phones the toolbar is only an invisible strip, so leave it alone
    el.style.backdropFilter = '';
    if (!w || !h || getComputedStyle(el).backdropFilter === 'none') return;

    if (!current || current.size !== size) {
      if (current) current.node.remove();
      const radius = Math.min(parseFloat(style.borderTopLeftRadius) * (style.borderTopLeftRadius.endsWith('%') ? w / 100 : 1), w / 2, h / 2);
      const rim = Math.min(16, h * 0.32);
      const reach = Math.min(14, h * 0.48); // furthest a pixel is bent
      const [bend, edge] = drawLens(w, h, radius, rim);
      const id = `glass-${++count}`;
      const image = (href, name) => `<feImage href="${href}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${name}"/>`;
      // Each colour bends by a slightly different amount, which gives the faint fringe real glass has
      const split = [['r', 1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0'], ['g', 0.98, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0'], ['b', 0.96, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0']]
        .map(([c, k, m]) => `<feDisplacementMap in="clear" in2="bend" scale="${reach * 2 * k}" xChannelSelector="R" yChannelSelector="G" result="bent-${c}"/><feColorMatrix in="bent-${c}" type="matrix" values="${m}  0 0 0 1 0" result="${c}"/>`).join('');
      const node = document.createElementNS(NS, 'filter');
      node.id = id;
      for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) node.setAttribute(k, v);
      node.innerHTML = `${image(bend, 'bend')}${image(edge, 'edge')}
        <feGaussianBlur in="SourceGraphic" stdDeviation="1" result="clear"/>
        <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="soft"/>
        ${split}
        <feBlend in="r" in2="g" mode="screen" result="rg"/>
        <feBlend in="rg" in2="b" mode="screen" result="lens"/>
        <feComposite in="lens" in2="edge" operator="in" result="rim"/>
        <feMerge><feMergeNode in="soft"/><feMergeNode in="rim"/></feMerge>`;
      svg.appendChild(node);
      filters.set(el, { node, id, size });
    }
    // The nav also lifts dark images to a mid grey, so its black labels stay readable (same as styles.css)
    const tone = el.matches('.floating-toolbar') ? 'saturate(2) contrast(0.46) brightness(1.38)' : 'saturate(1.5) brightness(1.04)';
    el.style.backdropFilter = `url(#${filters.get(el).id}) ${tone}`;
  }

  const sizes = new ResizeObserver(entries => entries.forEach(entry => fit(entry.target)));
  const watched = new WeakSet();
  function watch() {
    document.querySelectorAll(GLASS).forEach(el => {
      if (watched.has(el)) return;
      watched.add(el);
      sizes.observe(el, { box: 'border-box' });
    });
  }
  watch();
  window.addEventListener('load', watch); // the footer and case-study buttons are added by other scripts
})();
