// Проекты: круги слева и плитки справа знают друг о друге. То же поле стоит на страницах проектов.
(function () {
  try { localStorage.lang = document.documentElement.lang; } catch (e) {}
  const D = JSON.parse(document.getElementById('data').textContent), P = D.items, box = document.querySelector('.fl'), words = document.querySelector('.dk');
  const tiles = P.map((p) => document.querySelector(`.tile[data-id="${p.id}"]`)), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let cur = -1, wait = 0;
  const f = new Field(box, { look: 'projects', name: D.map, from: D.from, to: D.to, cur: D.cur, items: P.map((p) => ({ date: p.at, size: p.size, waves: p.others ?? undefined, label: [p.years, p.name] })),
    hover: (i) => { clearTimeout(wait); if (i < 0) { if (D.cur >= 0) show(D.cur); return; } show(i); wait = setTimeout(() => bring(i), 280); },
    pick: (i, touch) => { if (touch && tiles[i]) { show(i); bring(i); } else location.href = P[i].href; } });
  function show(i) { cur = i; f.set(i); if (words) words.textContent = P[i].about; tiles.forEach((t, k) => t && t.classList.toggle('on', k === i)); }
  function bring(i) { const t = tiles[i]; if (!t) return; const b = t.getBoundingClientRect(), phone = innerWidth < 820, top = phone ? b.top - 14 : b.top - (innerHeight - b.height) / 2; scrollTo({ top: scrollY + top, behavior: calm.matches ? 'auto' : 'smooth' }); }
  tiles.forEach((t, i) => { if (!t) return; const see = () => { if (innerWidth >= 820 && matchMedia('(hover: hover)').matches) show(i); }; t.addEventListener('mouseenter', see); t.addEventListener('focus', see); });
  if (D.cur < 0 && innerWidth >= 820) { cur = D.first; f.set(cur, true); tiles[cur]?.classList.add('on'); }
  // видео с YouTube загружается только после нажатия
  document.addEventListener('click', (e) => { const a = e.target.closest('.yt'); if (!a || !a.dataset.id) return; e.preventDefault(); const v = document.createElement('iframe'); v.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1`; v.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; v.title = a.getAttribute('aria-label'); a.replaceChildren(v); a.removeAttribute('href'); delete a.dataset.id; });
})();
