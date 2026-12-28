// Счётчик: если страницу проекта читали не меньше десяти секунд, сообщает таблице папку проекта, и только её.
// Нужен живой человек: хоть раз двинуть мышью, прокрутить, коснуться экрана или нажать клавишу. Программы, которые проверяют ссылки, этого не делают.
// Без cookies и без адресов посетителей. Обновление страницы и «назад» не считаются, роботы тоже.
// Своё устройство: открыть на нём сайт с ?own в конце адреса один раз. Вернуть обратно: ?own=0
(function () {
  const s = document.currentScript, m = location.search.match(/[?&]own(?:=(\d))?(?:&|$)/); let own = '';
  try { if (m) { if (m[1] === '0') delete localStorage.own; else localStorage.own = '1'; } own = localStorage.own || ''; } catch (e) {}
  if (m) { const p = document.createElement('p'); p.className = 'own'; p.textContent = own ? 'Посещения с этого устройства не считаются' : 'Посещения с этого устройства снова считаются'; document.body.append(p); }
  const nav = performance.getEntriesByType('navigation')[0];
  if (!s.dataset.slug || !s.dataset.to || own || navigator.webdriver || (nav && nav.type !== 'navigate') || /^(localhost|127\.|\[)/.test(location.hostname)) return;
  // страницы одного проекта и его языки: один приход, а не несколько. Если до десятой секунды перешли на соседнюю страницу проекта, он засчитывается сразу
  const path = (u) => { try { const x = new URL(u, location.href); return x.origin + x.pathname.replace(/\/$/, ''); } catch (e) { return ''; } }, all = (s.dataset.pages || '').split(' ').filter(Boolean).map(path), inside = (u) => !!u && all.includes(path(u));
  if (inside(document.referrer)) return;
  let t = 0, alive = false, sent = false; const E = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'], on = (e) => { if (!e.isTrusted) return; alive = true; E.forEach((k) => removeEventListener(k, on)); }; E.forEach((k) => addEventListener(k, on, { passive: true }));
  const tick = setInterval(() => { if (document.visibilityState === 'visible' && ++t >= 10 && alive) send(); }, 1000), send = () => { if (sent) return; sent = true; clearInterval(tick); navigator.sendBeacon(s.dataset.to, s.dataset.slug); };
  addEventListener('click', (e) => { const a = e.isTrusted && e.target.closest?.('a[href]'); if (a && inside(a.href)) send(); });
  addEventListener('blur', () => { if (document.activeElement?.tagName === 'IFRAME') alive = true; }); // нажали внутри чужого окна, например на карте Атласа
})();
