// Проекты: круги слева и плитки справа знают друг о друге. То же поле стоит на страницах проектов.
(function () {
  try { localStorage.lang = document.documentElement.lang; } catch (e) {}
  const D = JSON.parse(document.getElementById('data').textContent), P = D.items, box = document.querySelector('.fl');
  const tiles = P.map((p) => document.querySelector(`.tile[data-id="${p.id}"]`)), calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = () => innerWidth >= 820 && matchMedia('(hover: hover)').matches;
  let wait = 0, now = null;
  const f = new Field(box, { look: 'projects', name: D.map, from: D.from, to: D.to, cur: D.cur, items: P.map((p) => ({ date: p.at, size: p.size, waves: p.others ?? undefined, label: [p.years, p.name] })),
    hover: (i) => { clearTimeout(wait); if (i < 0) { if (D.cur >= 0) show(D.cur); return; } show(i); if (tiles[i]) wait = setTimeout(() => { bring(i); open(tiles[i]); }, 280); },
    pick: (i, touch) => { if (touch && tiles[i]) { show(i); bring(i); } else location.href = P[i].href; } });
  function show(i) { f.set(i); tiles.forEach((t, k) => t && t.classList.toggle('on', k === i)); }
  function bring(i) { const b = tiles[i].getBoundingClientRect(), top = innerWidth < 820 ? b.top - 14 : b.top - (innerHeight - b.height) / 2; scrollTo({ top: scrollY + top, behavior: calm.matches ? 'auto' : 'smooth' }); }

  // Карточка под мышью: картинка уходит под воду и темнеет, сверху описание. Вода на две карточки: одна открывается, другая ещё гаснет.
  const pool = [];
  function dive(t, x, y) {
    const im = t.querySelector('.im'), img = im.querySelector('img'), size = P[tiles.indexOf(t)].size; if (!window.Water || !img.complete || !img.naturalWidth) return;
    let v = pool.find((q) => q.tile === t);
    if (!v) {
      v = pool.find((q) => !q.tile) || (pool.length < 2 ? null : pool.find((q) => q.tile !== now && q.tile !== t));
      if (!v) { const el = document.createElement('span'); el.className = 'wv'; im.append(el); const w = Water(el); if (!w) { el.remove(); return; } v = { el, w }; pool.push(v); }
      if (v.tile) v.tile.classList.remove('sea'); clearTimeout(v.off); im.append(v.el); v.tile = t; v.w.size(); v.w.picture(img);
    }
    clearTimeout(v.off); t.classList.add('sea'); const b = im.getBoundingClientRect(), k = b.width / 400; if (x === undefined) { x = b.width * .72; y = b.height * .4; }
    v.w.set([{ x, y, r: (60 + size * 14) * k, n: 2.4 + size * .28, a: .55 + size * .03 }]); v.w.drop(x, y, .9, 190 * k, 1.4); v.w.deep(1); v.last = [x, y];
  }
  function open(t, x, y) { if (now && now !== t) close(now); now = t; t.classList.add('open'); dive(t, x, y); }
  function close(t) { t.classList.remove('open'); if (now === t) now = null; const v = pool.find((q) => q.tile === t); if (!v) return; v.w.deep(0); clearTimeout(v.off); v.off = setTimeout(() => { t.classList.remove('sea'); v.tile = null; v.el.remove(); }, 900); }
  tiles.forEach((t, i) => {
    if (!t) return; const im = t.querySelector('.im'), at = (e) => { const b = im.getBoundingClientRect(); return [e.clientX - b.left, Math.min(b.height, e.clientY - b.top)]; };
    t.addEventListener('mouseenter', (e) => { if (!mouse()) return; clearTimeout(wait); show(i); open(t, ...at(e)); });
    t.addEventListener('mousemove', (e) => { const v = pool.find((q) => q.tile === t); if (!v || now !== t) return; const q = at(e); if (Math.hypot(q[0] - v.last[0], q[1] - v.last[1]) < 40) return; v.last = q; v.w.drop(q[0], q[1], .32, 60, .8); });
    t.addEventListener('mouseleave', () => close(t));
    t.addEventListener('focus', () => { if (mouse() && t.matches(':focus-visible')) { show(i); open(t); } }); t.addEventListener('blur', () => close(t));
  });
  addEventListener('resize', () => { if (now) close(now); });
  if (D.cur < 0 && innerWidth >= 820) { f.set(D.first, true); tiles[D.first]?.classList.add('on'); }
  // видео с YouTube загружается только после нажатия
  document.addEventListener('click', (e) => { const a = e.target.closest('.yt'); if (!a || !a.dataset.id) return; e.preventDefault(); const v = document.createElement('iframe'); v.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1`; v.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; v.title = a.getAttribute('aria-label'); a.replaceChildren(v); a.removeAttribute('href'); delete a.dataset.id; });
})();
