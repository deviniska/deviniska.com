// Поле с кругами. Одно и то же для проектов и блога: строка это год (внизу первый, наверху нынешний), место в строке это дата.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const ring = (x, y, r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
  const el = (p, n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const dayOf = (s) => { const [y, m = 1, d = 15] = s.split('-').map(Number); return [y, Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5)]; };

  // o: items [{date, size, label: [строка, строка]}], from, to, look: 'blog' | 'projects', hover(i), pick(i), year(y), name
  window.Field = function (box, o) {
    const T = this, items = o.items.map((q) => { const [y, d] = dayOf(q.date); return { y, d, size: q.size, label: q.label, waves: q.waves }; });
    const pn = box.closest('.pn'), look = o.look; let g = null, cur = o.cur ?? -1, over = -1, lit = null, year = 0, water = null;
    box.textContent = '';
    const svg = el(box, 'svg', { role: 'img', 'aria-label': o.name });
    const waves = el(svg, 'g', { fill: 'none', stroke: o.look === 'blog' ? '#ffffff' : '#e7eeec' });
    const base = el(svg, 'path', o.look === 'blog' ? { fill: 'none', stroke: '#8fb5b3' } : { fill: '#0b1315', stroke: '#8fb5b3', 'stroke-width': 1.25 });
    const found = el(svg, 'path', { fill: 'none', stroke: '#d5e6e4', 'stroke-opacity': .95, 'stroke-width': 1.4 });
    const now = el(svg, 'path', { fill: o.look === 'blog' ? '#e7eeec2e' : '#29363a', stroke: '#fff', 'stroke-width': o.look === 'blog' ? 2.25 : 2 });
    const hov = el(svg, 'path', { fill: 'none', stroke: '#fff', 'stroke-width': 1.75 });
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
    const years = []; for (let y = o.to; y >= o.from; y--) { const b = document.createElement(o.year ? 'button' : 'span'); b.className = 'yr'; b.textContent = y; if (o.year) { b.type = 'button'; b.onclick = () => o.year(y); } box.appendChild(b); years.push(b); }
    box.appendChild(tip);

    function measure() {
      const w = Math.round(box.clientWidth), h = Math.round(box.clientHeight); if (w < 60 || h < 60 || (g && g.w === w && g.h === h)) return;
      const n = Math.max(1, o.to - o.from), small = w < 400, c = [];
      if (o.look === 'blog') {
        const pad = small ? 13 : 20, step = (h - 2 * pad) / n, s = Math.max(.34, Math.min(1, step / 48) * (small ? 1 : Math.min(1, w / 600))), left = small ? 12 : 22, right = small ? 56 : 78;
        items.forEach((q) => c.push([left + (w - left - right) * (q.d - 1) / 365, pad + step * (o.to - q.y), Math.max(1.6, (3 + Math.sqrt(q.size) * .36) * s)]));
        g = { w, h, pad, step, u: 28, c };
      } else {
        const pad = Math.min(30, h * .055), step = (h - 2 * pad) / n, u = Math.min(step, 46), R = (v) => u * (.13 + .034 * v), left = R(10) + 1, right = 58, wide = w - left - right, gap = u * .3, by = {};
        items.forEach((q, i) => { c.push([left + wide * q.d / 366, pad + step * (o.to - q.y), R(q.size)]); (by[q.y] = by[q.y] || []).push(c[i]); });
        // круги одного года не налезают друг на друга
        Object.values(by).forEach((L) => { L.sort((a, b) => a[0] - b[0]); for (let k = 0; k < 60; k++) { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], x = a[2] + b[2] + gap - (b[0] - a[0]); if (x > 0) { a[0] -= x / 2; b[0] += x / 2; } } L.forEach((q) => { q[0] = Math.max(q[2] + 1, Math.min(left + wide, q[0])); }); } });
        g = { w, h, pad, step, u, c };
      }
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      years.forEach((b, k) => { b.style.top = (g.pad + g.step * (k - .5)).toFixed(1) + 'px'; b.style.height = g.step.toFixed(1) + 'px'; b.classList.toggle('sm', g.step < 20); });
      draw(); flood();
    }
    const path = (L) => L.map((i) => ring(...g.c[i])).join('');
    function draw() {
      if (!g) return;
      const all = items.map((_, i) => i), show = cur >= 0 && !(lit && T.listing), wet = !!water;
      base.setAttribute('d', wet && look !== 'blog' ? '' : path(look === 'blog' ? all : all.filter((i) => i !== cur)));
      if (o.look === 'blog') base.setAttribute('stroke-opacity', lit ? .2 : .55);
      found.setAttribute('d', lit ? path(lit) : '');
      now.setAttribute('d', show && !(wet && look !== 'blog') ? ring(g.c[cur][0], g.c[cur][1], g.c[cur][2] + (o.look === 'blog' ? 1 : 0)) : '');
      hov.setAttribute('d', o.look === 'blog' && over >= 0 ? ring(g.c[over][0], g.c[over][1], g.c[over][2] + 1) : '');
      waves.textContent = '';
      if (wet && look !== 'blog') g.c.forEach(([x, y, r], i) => el(waves, 'circle', { cx: x, cy: y, r: (i === cur ? 2.6 : 1.8) + r * .04, fill: i === cur ? '#d5dedc' : '#8fa3a2', 'fill-opacity': i === cur ? .8 : .5, stroke: 'none' }));
      if (show && !wet) { const [x, y, r] = g.c[cur], n = items[cur].waves ?? 2, L = o.look === 'blog' ? [[r + 10, .42], [r + 21, .2]] : Array.from({ length: n }, (_, k) => [r + g.u * .2 * (k + 1), Math.max(.12, .5 - .055 * k)]); L.forEach(([q, a]) => el(waves, 'circle', { class: 'rp', cx: x, cy: y, r: q.toFixed(1), 'stroke-opacity': a })); }
      years.forEach((b, k) => { if (o.year) b.setAttribute('aria-pressed', o.to - k === year); });
      label();
    }
    function label() {
      const i = over; if (i < 0 || !g || box.clientWidth < 380) { tip.hidden = true; return; }
      const [x, y, r] = g.c[i]; tip.textContent = ''; const s = document.createElement('span'); s.textContent = items[i].label[0]; tip.append(s, items[i].label[1]);
      const low = y < 90; tip.hidden = false; tip.style.left = x + 'px'; tip.style.top = y + (low ? r + 10 : -r - 10) + 'px';
      tip.style.transform = `translate(${x < 140 ? '-20px' : x > g.w - 190 ? 'calc(-100% + 20px)' : '-50%'},${low ? '0' : '-100%'})`;
    }
    function near(e, max) {
      if (!g) return -1; const b = box.getBoundingClientRect(), x = (e.clientX - b.left) * g.w / b.width, y = (e.clientY - b.top) * g.h / b.height; let best = -1, bd = 1e9;
      g.c.forEach((c, i) => { const d = Math.hypot(c[0] - x, c[1] - y) + (T.listing && lit && !lit.includes(i) ? 6 : 0); if (d < bd) { bd = d; best = i; } });
      return best >= 0 && bd <= Math.max(max, g.c[best][2] + 3) ? best : -1;
    }
    // вода под полем: у проектов каждый круг это упавшая капля, в блоге волна идёт от открытой записи
    const at = () => { const a = pn.getBoundingClientRect(), b = box.getBoundingClientRect(); return [b.left - a.left, b.top - a.top, b.height]; };
    function flood() {
      if (!water || !g) return; const [dx, dy] = at(), show = cur >= 0 && !(lit && T.listing);
      if (look === 'blog') { water.set([show ? { x: dx + g.c[cur][0], y: dy + g.c[cur][1], r: g.c[cur][2] * 1.5 + 26, n: 2.6, a: .8 } : { x: -999, y: -999, r: 10, n: 1, a: 0 }]); return; }
      const k = Math.min(1, g.u / 46), order = items.map((q, i) => [q.y * 400 + q.d, i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
      water.set(items.map((q, i) => ({ x: dx + g.c[i][0], y: dy + g.c[i][1], r: (16 + q.size * 6.2) * k, n: 1.5 + q.size * .24 + (i * 37 % 10) * .07 + (q.waves || 0) * .22, a: .5 + q.size * .045, on: i === cur, wait: order.indexOf(i) * .13 })));
    }
    if (window.Water && pn) { water = Water(pn, { place: flood, lost: () => { water = null; draw(); }, calm: () => { const [, y, h] = at(); return [innerWidth < 900 ? y : 64, y + h + 10, .3, look === 'blog' ? .5 : .22]; } }); if (g) { draw(); flood(); } }
    const splash = (i, a) => { if (!water || !g) return; const [dx, dy] = at(), c = g.c[i]; water.drop(dx + c[0], dy + c[1], a, look === 'blog' ? 90 : 110 + c[2] * 3); };

    const mouse = () => matchMedia('(hover: hover)').matches;
    box.addEventListener('mousemove', (e) => { if (!mouse()) return; const i = e.target.closest('button') ? -1 : near(e, o.look === 'blog' ? 14 : 10); svg.classList.toggle('hit', i >= 0); if (i === over) return; over = i; if (i >= 0 && look !== 'blog') splash(i, .85); draw(); if (o.hover) o.hover(i); });
    box.addEventListener('mouseleave', () => { if (over < 0) return; over = -1; draw(); if (o.hover) o.hover(-1); });
    svg.addEventListener('click', (e) => { const i = near(e, mouse() ? (o.look === 'blog' ? 20 : 10) : (o.look === 'blog' ? 34 : 26)); if (i >= 0) o.pick(i, !mouse()); });
    T.listing = false;
    T.set = (i, quiet) => { if (cur === i) return; cur = i; draw(); flood(); if (i >= 0 && !quiet && over !== i) splash(i, look === 'blog' ? .8 : .7); };
    T.light = (L, y, listing) => { lit = L; year = y || 0; T.listing = !!listing; draw(); flood(); };
    new ResizeObserver(measure).observe(box); measure();
  };
})();
