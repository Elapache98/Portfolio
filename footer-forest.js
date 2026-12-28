/* Pixel-art forest footer: a path winds through the trees to a lit cabin.
   Colours are the site's own bronze and cream, at golden hour. */
(function () {
  const footer = document.querySelector('.last-row');
  if (!footer) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRAME_MS = 1000 / 12; // low frame rate on purpose, it reads as 8-bit

  const C = {
    haze: '#ebe5d7',
    glow1: '#f0ebdd',
    glow2: '#f5f0e3',
    glow3: '#f9f6ec',
    leafFar: '#e1daca',
    leafMid: '#d3cdc3',
    leaf: '#d7cfc1',
    leafLight: '#e0d5c3',
    farTrunk: '#e0d8c8',
    farTrunkDark: '#dad1c1',
    trunk: '#d3cdc3',
    trunkDark: '#cac6bd',
    trunkLight: '#ded6ca',
    grass: '#ece6d5',
    grassDark: '#e8e0ce',
    grassDeep: '#dfd6c5',
    grassLight: '#f0ecdd',
    path: '#faf8f3',
    pathEdge: '#dbceb5',
    pebble: '#ede9dd',
    white: '#ffffff',
    yellow: '#d6c2a2',
    stone: '#d3d1cc',
    stoneLight: '#e7e4df',
    firefly: '#fff6d6',
    wall: '#9f917c',
    wallDark: '#928777',
    roof: '#7e776c',
    roofLight: '#8d8374',
    door: '#7e776c',
    windowOn: '#fedf8d',
    smoke: '#fbf8f3'
  };

  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const canvas = document.createElement('canvas');
  canvas.className = 'footer-forest';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  const scene = document.createElement('canvas');
  const sctx = scene.getContext('2d');
  footer.insertBefore(canvas, footer.firstChild);
  footer.classList.add('has-footer-forest');

  let W = 0;
  let H = 0;
  const px = 3;
  let cx = 0;
  let horizon = 0;
  let pathMask = null;
  let route = [];
  let cabin = { x: 0, y: 0 };
  let flies = [];

  let pointer = null;

  // Stable pseudo-random per grid cell, so resizing never reshuffles the forest
  function rand(a, b) {
    let h = Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 1013, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function dither(x, y, amount) {
    return amount > (BAYER[y & 3][x & 3] + 0.5) / 16;
  }

  function dot(c, x, y, color, w, h) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w || 1, h || 1);
  }

  function blob(x, y, r, color, light) {
    for (let j = -r; j <= r; j++) {
      const half = Math.round(Math.sqrt(r * r - j * j));
      dot(sctx, x - half, y + j, color, half * 2 + 1, 1);
    }
    if (!light) return;
    for (let j = -r + 1; j < 0; j++) {
      const half = Math.round(Math.sqrt(r * r - j * j));
      for (let i = -half + 1; i < half * 0.3; i++) {
        if (dither(x + i, y + j, 0.5 * (-j / r) - i / (r * 5))) dot(sctx, x + i, y + j, light);
      }
    }
  }

  function buildRoute() {
    const unit = Math.min(W * 0.5, 210);
    const ground = H - horizon;
    // On small screens the contact bar fills the left, so the house goes in the space beside it
    const endX = W <= 200 ? ((W + 86) / 2 - cx) / unit : Math.max(0.09, (113 - cx) / unit);
    const pts = [
      [-0.66, 1.25], [-0.46, 0.9], [-0.06, 0.64], [0.46, 0.5],
      [0.3, 0.32], [-0.2, 0.24], [-0.16, 0.14], [endX, 0.07]
    ].map(function (p) { return [cx + p[0] * unit, horizon + p[1] * ground]; });

    route = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[i];
      const c = pts[i + 1];
      const d = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 60; s++) {
        const t = s / 60;
        const mix = function (k) {
          return 0.5 * (2 * b[k] + (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        };
        route.push([mix(0), mix(1)]);
      }
    }
    const end = pts[pts.length - 1];
    route.push(end);
    cabin = { x: Math.round(end[0]), y: Math.round(end[1]) };
  }

  function stampPath(grow, color, mark) {
    const ground = H - horizon;
    route.forEach(function (p) {
      const near = Math.max(0, (p[1] - horizon) / ground);
      const rx = 1.6 + near * 13 + grow;
      const ry = 0.6 + near * 3.6 + grow * 0.6;
      for (let j = -Math.ceil(ry); j <= Math.ceil(ry); j++) {
        const k = 1 - (j * j) / (ry * ry);
        if (k <= 0) continue;
        const half = Math.round(rx * Math.sqrt(k));
        const x0 = Math.round(p[0]) - half;
        const y = Math.round(p[1]) + j;
        dot(sctx, x0, y, color, half * 2 + 1, 1);
        if (!mark || y < 0 || y >= H) continue;
        for (let x = Math.max(0, x0); x <= Math.min(W - 1, x0 + half * 2); x++) pathMask[y * W + x] = 1;
      }
    });
  }

  function onPath(x, y, pad) {
    for (let i = -pad; i <= pad; i++) {
      const xx = Math.round(x) + i;
      const yy = Math.round(y);
      if (xx >= 0 && xx < W && yy >= 0 && yy < H && pathMask[yy * W + xx]) return true;
    }
    return false;
  }

  function trunk(x, base, width, lean, far, seed) {
    const top = Math.round(H * 0.12) + 3;
    const body = far ? C.farTrunk : C.trunk;
    const dark = far ? C.farTrunkDark : C.trunkDark;
    for (let y = top; y <= base; y++) {
      const flare = base - y < 2 && width > 3 ? 1 : 0;
      const left = Math.round(x + lean * (base - y)) - (width >> 1) - flare;
      const w = width + flare * 2;
      dot(sctx, left, y, body, w, 1);
      dot(sctx, left + w - Math.max(1, Math.round(w * 0.3)), y, dark, Math.max(1, Math.round(w * 0.3)), 1);
      if (!far) {
        if (width > 4) dot(sctx, left + 1, y, C.trunkLight);
        if (rand(y, seed) > 0.8) dot(sctx, left + 2 + Math.floor(rand(seed, y) * (width - 3)), y, dark);
      }
    }
    // One forked branch
    const side = rand(seed, 5) > 0.5 ? 1 : -1;
    const from = Math.round(H * (0.29 + rand(seed, 6) * 0.08));
    const reach = far ? 3 : 5;
    for (let i = 0; i < reach + 4; i++) {
      const out = Math.min(i, reach);
      const bx = x + lean * (base - from) + side * ((width >> 1) + out);
      dot(sctx, bx, from - i, side > 0 ? dark : body, far ? 1 : 2, 2);
    }
  }

  function drawCabin() {
    const x = cabin.x;
    const y = cabin.y;
    dot(sctx, x + 2, y - 12, C.wallDark, 2, 4);          // chimney
    dot(sctx, x - 5, y - 5, C.wall, 11, 5);              // walls
    for (let i = 0; i < 5; i += 2) dot(sctx, x - 5, y - 5 + i, C.wallDark, 11, 1);
    for (let i = 0; i < 5; i++) {                        // roof
      dot(sctx, x - 2 - i, y - 10 + i, i % 2 ? C.roof : C.roofLight, 5 + i * 2, 1);
    }
    dot(sctx, x - 4, y - 4, C.windowOn, 2, 2);
    dot(sctx, x + 3, y - 4, C.windowOn, 2, 2);
    dot(sctx, x - 1, y - 4, C.windowOn, 3, 4);           // open door
    dot(sctx, x + 1, y - 2, C.door);
    dot(sctx, x - 1, y, C.windowOn, 3, 1);
  }

  function buildScene() {
    const half = Math.ceil(W / 2) + 20;
    const ground = H - horizon;
    pathMask = new Uint8Array(W * H);
    scene.width = W;
    scene.height = H;
    buildRoute();

    // Low sun between the trees, glowing around the clearing
    for (let y = Math.round(H * 0.12) + 3; y < horizon; y++) {
      for (let x = 0; x < W; x++) {
        const dx = (x - cabin.x) / 62;
        const dy = (y - horizon) / (H * 0.42);
        const g = 1 - Math.sqrt(dx * dx + dy * dy);
        let color = C.haze;
        if (g > 0) {
          const v = g * 3.4;
          const step = Math.min(3, Math.floor(v) + (dither(x, y, v % 1) ? 1 : 0));
          color = [C.haze, C.glow1, C.glow2, C.glow3][step];
        }
        dot(sctx, x, y, color);
      }
    }

    // Rolling grass
    for (let y = horizon; y < H; y++) {
      const near = (y - horizon) / ground;
      for (let x = 0; x < W; x++) {
        const wx = x - cx;
        const roll = Math.sin(wx * 0.034 + near * 7) + 0.6 * Math.sin(wx * 0.071 - near * 11 + 2);
        let color = C.grass;
        if (dither(x, y, roll * 0.42 - 0.12)) color = C.grassLight;
        else if (dither(x, y, -roll * 0.5 + near * 0.35 - 0.1)) color = C.grassDark;
        dot(sctx, x, y, color);
      }
    }

    stampPath(1.4, C.grassDeep);
    stampPath(0.7, C.pathEdge);
    stampPath(0, C.path, true);

    // Far trees, thinned out in front of the clearing
    for (let k = Math.floor(-half / 9); k <= half / 9; k++) {
      const x = cx + k * 9 + Math.floor(rand(k, 1) * 6);
      const base = horizon + 1 + Math.floor(rand(k, 2) * ground * 0.2);
      if (Math.abs(x - cabin.x) < 19 || onPath(x, base, 3)) continue;
      dot(sctx, x - 3, base, C.grassDeep, 8, 1);
      trunk(x, base, 2 + Math.floor(rand(k, 3) * 3), (rand(k, 4) - 0.5) * 0.12, true, k + 900);
    }

    drawCabin();

    // Pebbles, tufts, flowers and stones
    for (let gy = 0; gy < ground / 5; gy++) {
      for (let k = Math.floor(-half / 8); k <= half / 8; k++) {
        const r = rand(k, gy + 40);
        const x = Math.round(cx + k * 8 + rand(k, gy + 80) * 7);
        const y = Math.round(horizon + 4 + gy * 5 + rand(k, gy + 120) * 4);
        if (y >= H - 1) continue;
        const near = (y - horizon) / ground;
        if (onPath(x, y, 0)) {
          if (r > 0.45 && onPath(x, y, 2)) dot(sctx, x, y, C.pebble, near > 0.5 ? 2 : 1, 1);
          continue;
        }
        if (onPath(x, y, 3) || (Math.abs(x - cabin.x) < 9 && y < cabin.y + 2)) continue;
        if (r > 0.74 && near > 0.22) {
          if (near > 0.45) {
            dot(sctx, x - 1, y, C.white, 3, 1);
            dot(sctx, x, y - 1, C.white, 1, 3);
            dot(sctx, x, y, C.yellow);
          } else {
            dot(sctx, x, y, C.white);
          }
        } else if (r < 0.32) {
          dot(sctx, x, y, C.grassDeep, 1, 2);
          dot(sctx, x + 2, y, C.grassDeep, 1, 2);
          dot(sctx, x + 1, y + 1, C.grassDeep);
        } else if (r > 0.71 && near > 0.15) {
          dot(sctx, x - 2, y, C.stone, 5, 2);
          dot(sctx, x - 1, y - 1, C.stoneLight, 3, 1);
        }
      }
    }

    // Near trees, painted back to front
    const near = [];
    for (let k = Math.floor(-half / 25); k <= half / 25; k++) {
      const x = cx + k * 25 + Math.floor(rand(k, 21) * 15);
      const base = Math.round(horizon + ground * (0.24 + rand(k, 22) * 0.5));
      if (Math.abs(x - cabin.x) < 27 || onPath(x, base, 6)) continue;
      near.push({ x: x, base: base, k: k });
    }
    near.sort(function (a, b) { return a.base - b.base; });
    near.forEach(function (t) {
      const width = Math.round(5 + ((t.base - horizon) / ground) * 6);
      dot(sctx, t.x - width, t.base, C.grassDeep, width * 2 + 4, 2);
      trunk(t.x, t.base, width, (rand(t.k, 23) - 0.5) * 0.1, false, t.k + 300);
    });

    // Canopy: its bumpy top is the edge of the footer
    const layers = [
      { gap: 8, y: 0.15, r: 4, color: C.leafFar, seed: 60 },
      { gap: 9, y: 0.12, r: 5, color: C.leafMid, seed: 61 },
      { gap: 11, y: 0.1, r: 4, color: C.leaf, light: C.leafLight, seed: 62 }
    ];
    layers.forEach(function (l) {
      for (let k = Math.floor(-half / l.gap); k <= half / l.gap; k++) {
        const r = l.r + Math.floor(rand(k, l.seed) * 4);
        const x = Math.round(cx + k * l.gap + rand(k, l.seed + 20) * 4);
        let y = Math.round(H * l.y + 3 + (rand(k, l.seed + 10) - 0.5) * 8);
        if (Math.abs(x - cabin.x) < r + 8) y = Math.min(y, cabin.y - 14 - r); // never over the roof
        blob(x, Math.max(r + 1, y), r, l.color, l.light);
      }
    });

    flies = [];
    const count = Math.round(Math.min(26, 8 + W / 22));
    for (let i = 0; i < count; i++) {
      flies.push({
        x: rand(i, 201) * W,
        y: horizon - H * 0.12 + rand(i, 202) * ground * 0.8,
        ox: 0,
        oy: 0,
        p: rand(i, 203) * 6.28
      });
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(scene, 0, 0);

    for (let i = 0; i < 4; i++) { // chimney smoke
      const life = (time * 0.22 + i / 4) % 1;
      if (life > 0.85) continue;
      const size = life > 0.4 ? 2 : 1;
      dot(ctx, cabin.x + 3 + Math.sin(life * 5 + i) * 2 + life * 4, cabin.y - 14 - life * H * 0.16, C.smoke, size, size);
    }

    flies.forEach(function (f, i) {
      let tx = 0;
      let ty = 0;
      if (pointer && i % 2 === 0) {
        const dx = pointer.x - f.x;
        const dy = pointer.y - f.y;
        const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 110);
        tx = dx * Math.min(0.85, pull * 1.6);
        ty = dy * Math.min(0.85, pull * 1.6);
      }
      f.ox += (tx - f.ox) * 0.12;
      f.oy += (ty - f.oy) * 0.12;
      if (Math.sin(time * 1.5 + f.p * 3) < -0.25) return;
      const x = f.x + f.ox + Math.sin(time * 0.5 + f.p) * 6;
      const y = f.y + f.oy + Math.cos(time * 0.7 + f.p * 2) * 3;
      dot(ctx, x, y, C.firefly);
    });
  }

  function resize() {
    const width = footer.clientWidth;
    const height = footer.clientHeight;
    if (!width || !height) return;
    const nextW = Math.ceil(width / px);
    const nextH = Math.ceil(height / px);
    if (nextW === W && nextH === H) return;
    W = nextW;
    H = nextH;
    cx = Math.round(W / 2);
    horizon = Math.round(H * 0.5);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = W * px + 'px';
    canvas.style.height = H * px + 'px';
    buildScene();
    draw(clock);
  }

  let raf = 0;
  let last = 0;
  let clock = 0;
  let visible = false;

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    raf = requestAnimationFrame(tick);
    const elapsed = now - last;
    if (elapsed < FRAME_MS) return;
    last = now;
    const dt = Math.min(0.2, elapsed / 1000);
    clock += dt;
    draw(clock);
  }

  function start() {
    if (reduceMotion || raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  resize();
  new ResizeObserver(resize).observe(footer);

  if (reduceMotion) return;

  footer.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer = { x: (event.clientX - rect.left) / px, y: (event.clientY - rect.top) / px };
  });
  footer.addEventListener('pointerleave', function () { pointer = null; });

  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    start();
  }, { threshold: 0.35 }).observe(footer);

  document.addEventListener('visibilitychange', start);
})();
