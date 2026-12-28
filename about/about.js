// Кольца вокруг портрета: одно кольцо это год блога, чем больше записей, тем кольцо ярче
(function () {
  try { localStorage.lang = document.documentElement.lang; } catch (e) {}
  const D = JSON.parse(document.getElementById('data').textContent), pn = document.querySelector('.pn'), me = document.querySelector('.mx img'), svg = document.querySelector('.rings'), top = Math.max(...D);
  function draw() {
    const p = pn.getBoundingClientRect(), a = me.getBoundingClientRect(); if (!p.width || !a.width) return;
    const x = a.left - p.left + a.width / 2, y = a.top - p.top + a.height / 2, r0 = a.width / 2 * 1.1, far = Math.hypot(p.width / 2, Math.max(y, p.height - y)), st = (far * .985 - r0) / Math.max(1, D.length - 1);
    svg.setAttribute('viewBox', `0 0 ${p.width} ${p.height}`);
    svg.innerHTML = D.map((n, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r0 + st * i).toFixed(1)}" fill="none" stroke="#8fb5b3" stroke-width="1.15" stroke-opacity="${(.18 + .66 * n / top).toFixed(2)}"/>`).join('');
  }
  new ResizeObserver(draw).observe(pn); me.addEventListener('load', draw); draw();
})();
