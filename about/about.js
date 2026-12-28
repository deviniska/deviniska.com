// Об авторе: портрет лежит в воде, волны от нескольких капель проходят поверх него. Мышь и палец тоже оставляют круги.
(function () {
  try { localStorage.lang = document.documentElement.lang; } catch (e) {}
  const pn = document.querySelector('.pn'), me = document.querySelector('.mx img'); let last = [0, 0], w;
  const place = () => {
    const p = pn.getBoundingClientRect(), a = me.getBoundingClientRect(); if (!w || !p.width || !a.width) return;
    const k = a.width / 424, x = a.left - p.left + a.width / 2, y = a.top - p.top + a.height / 2;
    if (me.complete && w.float(me, a.left - p.left, a.top - p.top, a.width, a.height)) pn.classList.add('afloat');
    w.set([{ x: x - 14 * k, y: y + 20 * k, r: 430 * k, n: 6, a: .75, wait: .2 }, { x: x + 46 * k, y: y - 30 * k, r: 330 * k, n: 4, a: .5, wait: 1.1 }, { x: x - 60 * k, y: y - 50 * k, r: 560 * k, n: 7, a: .4 }]);
  };
  w = window.Water && Water(pn, { place, lost: () => pn.classList.remove('afloat'), calm: () => [innerWidth < 900 ? 180 : 64, 1e5, .25, 1] }); if (!w) return; place(); me.addEventListener('load', place); if (document.fonts) document.fonts.ready.then(place);
  const at = (e) => { const p = pn.getBoundingClientRect(); return [e.clientX - p.left, e.clientY - p.top]; };
  pn.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const q = at(e); if (Math.hypot(q[0] - last[0], q[1] - last[1]) < 46) return; last = q; w.drop(q[0], q[1], .3, 60, .8); });
  pn.addEventListener('pointerdown', (e) => { if (!e.target.closest('a')) w.drop(...at(e), 1, 170, 1.5); });
})();
