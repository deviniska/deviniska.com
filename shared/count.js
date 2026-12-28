// Счётчик: если страницу проекта читали не меньше десяти секунд, сообщает таблице папку проекта, и только её.
// Без cookies и без адресов посетителей. Обновление страницы и «назад» не считаются, роботы тоже.
// Своё устройство: открыть на нём сайт с ?own в конце адреса один раз. Вернуть обратно: ?own=0
(function () {
  const s = document.currentScript, m = location.search.match(/[?&]own(?:=(\d))?(?:&|$)/); let own = '';
  try { if (m) { if (m[1] === '0') delete localStorage.own; else localStorage.own = '1'; } own = localStorage.own || ''; } catch (e) {}
  if (m) { const p = document.createElement('p'); p.className = 'own'; p.textContent = own ? 'Посещения с этого устройства не считаются' : 'Посещения с этого устройства снова считаются'; document.body.append(p); }
  const nav = performance.getEntriesByType('navigation')[0];
  if (!s.dataset.slug || !s.dataset.to || own || navigator.webdriver || (nav && nav.type !== 'navigate') || /^(localhost|127\.|\[)/.test(location.hostname)) return;
  let t = 0; const tick = setInterval(() => { if (document.visibilityState === 'visible' && ++t >= 10) { clearInterval(tick); navigator.sendBeacon(s.dataset.to, s.dataset.slug); } }, 1000);
})();
