(function () {
  const footer = document.querySelector('.last-row');
  if (!footer) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 1800;
  const H = 400;
  const N = 62;
  const STEPS = 90;
  const colors = ['#d4b483', '#c4a574', '#b08d5b', '#947b57', '#8a704c', '#6f5a3c', '#5b4b34'];

  let hover = 0;
  let hoverTarget = 0;
  let pointerX = W * 0.5;
  let pointerY = H * 0.5;
  let smoothX = pointerX;
  let smoothY = pointerY;

  function waveY(x, i, time) {
    const t = x / W;
    const base = -16 + (H + 32) * (i / (N - 1));
    let y = base;
    y += 40 * Math.sin(2 * Math.PI * (t * 1.05 + 0.04 + time * 0.07));
    y += 14 * Math.sin(2 * Math.PI * (t * 2.15 + 0.2 - time * 0.045));
    y += 2.4 * Math.sin(2 * Math.PI * (t * 1.05 + 0.04 + i * 0.008 + time * 0.055));
    const pinch = 0.92 + 0.10 * Math.sin(2 * Math.PI * (t * 0.7 + 0.15 + time * 0.03));
    const mid = (i - (N - 1) / 2) / ((N - 1) / 2);
    y += mid * 7 * pinch;
    y += 7 * Math.sin(2 * Math.PI * (t * 0.85 + time * 0.05 + i * 0.012));

    if (hover > 0.001) {
      const dx = x - smoothX;
      const dy = y - smoothY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const falloff = Math.exp(-(dist * dist) / (2 * 260 * 260));
      const ripple = Math.sin(dist * 0.028 - time * 3.4);
      y += hover * falloff * (22 * ripple + (smoothY - y) * 0.22);
      y += hover * 8 * Math.sin(2 * Math.PI * (t * 3.4 + time * 0.18 + i * 0.02));
    }

    return y;
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'footer-waves');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const wash = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  wash.setAttribute('width', String(W));
  wash.setAttribute('height', String(H));
  wash.setAttribute('fill', '#c4a574');
  wash.setAttribute('opacity', '0.07');
  svg.appendChild(wash);

  const paths = [];
  for (let i = 0; i < N; i++) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const edge = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', colors[i % colors.length]);
    path.setAttribute('stroke-width', (1.45 + (1 - edge) * 0.55).toFixed(2));
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('opacity', (0.70 + (1 - edge) * 0.16).toFixed(2));
    svg.appendChild(path);
    paths.push(path);
  }

  footer.insertBefore(svg, footer.firstChild);
  footer.classList.add('has-footer-waves');

  function draw(time) {
    hover += (hoverTarget - hover) * 0.08;
    if (Math.abs(hoverTarget - hover) < 0.002) hover = hoverTarget;
    smoothX += (pointerX - smoothX) * 0.14;
    smoothY += (pointerY - smoothY) * 0.14;

    for (let i = 0; i < N; i++) {
      let d = '';
      for (let s = 0; s <= STEPS; s++) {
        const x = (s / STEPS) * W;
        const y = waveY(x, i, time);
        d += (s === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      paths[i].setAttribute('d', d);
    }
  }

  function setPointerFromEvent(event) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = ((event.clientX - rect.left) / rect.width) * W;
    pointerY = ((event.clientY - rect.top) / rect.height) * H;
  }

  draw(0);

  if (reduceMotion) return;

  let raf = 0;
  let start = 0;
  let visible = true;

  function tick(now) {
    if (!visible || document.hidden) {
      raf = 0;
      return;
    }
    if (!start) start = now;
    draw((now - start) / 1000);
    raf = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
  }

  footer.addEventListener('pointerenter', function (event) {
    if (event.pointerType === 'touch') return;
    hoverTarget = 1;
    setPointerFromEvent(event);
    startLoop();
  });

  footer.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch') return;
    hoverTarget = 1;
    setPointerFromEvent(event);
    startLoop();
  });

  footer.addEventListener('pointerleave', function (event) {
    if (event.pointerType === 'touch') return;
    hoverTarget = 0;
    startLoop();
  });

  const observer = new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) startLoop();
  }, { threshold: 0.05 });
  observer.observe(footer);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) startLoop();
  });

  startLoop();
})();
