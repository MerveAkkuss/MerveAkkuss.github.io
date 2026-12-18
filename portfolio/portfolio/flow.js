// Silindir etrafında potansiyel akış: parçacıklar hız alanını takip eder.
(() => {
  const c = document.getElementById('flow');
  const ctx = c.getContext('2d');
  const BG = [15, 27, 38];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, cx, cy, R, parts = [];

  function vel(x, y) {
    const dx = (x - cx) / R, dy = (y - cy) / R;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1) return null;
    const k = 1 / (r2 * r2);
    return [1 - (dx * dx - dy * dy) * k, -2 * dx * dy * k];
  }

  function spawn(p, anywhere) {
    p.x = anywhere ? Math.random() * W : -10;
    p.y = Math.random() * H;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = c.getBoundingClientRect();
    W = r.width; H = r.height;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * 0.17;
    cx = W < 700 ? W * 0.5 : W * 0.7;
    cy = H * 0.45;
    ctx.fillStyle = `rgb(${BG})`;
    ctx.fillRect(0, 0, W, H);
    const n = Math.round(Math.min(900, W * H / 1800));
    parts = Array.from({ length: n }, () => { const p = {}; spawn(p, true); return p; });
  }

  function color(s) {
    const t = Math.max(0, Math.min(1, (s - 0.3) / 1.7));
    const a = [76, 195, 232], b = [255, 122, 61];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;
  }

  function step() {
    ctx.fillStyle = `rgba(${BG},0.07)`;
    ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = 1.2;
    for (const p of parts) {
      const v = vel(p.x, p.y);
      if (!v || p.x > W + 20 || p.y < -20 || p.y > H + 20) { spawn(p, false); continue; }
      const nx = p.x + v[0] * 2.2, ny = p.y + v[1] * 2.2;
      ctx.strokeStyle = color(Math.hypot(v[0], v[1]));
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
      p.x = nx; p.y = ny;
    }
    ctx.fillStyle = `rgb(${BG})`;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  function loop() { step(); requestAnimationFrame(loop); }

  resize();
  if (reduce) { for (let i = 0; i < 260; i++) step(); }
  else loop();
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { resize(); if (reduce) for (let i = 0; i < 260; i++) step(); }, 150); });
})();
