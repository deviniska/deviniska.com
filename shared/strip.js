// Лента снимков в записи: стрелки, счёт «3 из 16» и крупный вид. Сама лента листается и без этого файла
(() => {
  const $ = (s, p = document) => p.querySelector(s), box = (s) => s.closest('.gal,.big'), figs = (s) => [...s.children];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // отступ, с которого начинается первый снимок: край колонки с текстом
  const pad = (s) => s.firstElementChild.getBoundingClientRect().left - s.getBoundingClientRect().left + s.scrollLeft;
  // какой снимок сейчас смотрят: тот, что стоит вровень с текстом. На последнем экране ленты взгляд уходит вправо, иначе счёт не дошёл бы до конца
  function at(s) {
    const max = s.scrollWidth - s.clientWidth, L = figs(s), r = s.getBoundingClientRect(), p = pad(s); if (max < 2) return 0;
    const x = r.left + p + (1 - Math.min(1, (max - s.scrollLeft) / Math.min(r.width, max))) * (r.width - 2 * p) + 4, k = L.findIndex((f) => f.getBoundingClientRect().right > x); return k < 0 ? L.length - 1 : k;
  }
  function fit(s) {
    const g = box(s), max = s.scrollWidth - s.clientWidth; if (!g) return;
    // если все снимки и так видны целиком, стрелки и счёт не нужны
    const on = max > 2 && s.lastElementChild.getBoundingClientRect().right - s.firstElementChild.getBoundingClientRect().left > s.clientWidth - pad(s);
    $('.pv', g).hidden = !on || s.scrollLeft < 2; $('.nx', g).hidden = !on || s.scrollLeft > max - 2; $('.cnt', g).hidden = !on || s.children.length < 2; $('.cnt b', g).textContent = at(s) + 1;
    // стрелки стоят посередине снимка, а не снимка вместе с подписью
    if (g.className === 'gal') { const i = s.querySelector('.zo,.yt'), y = i.getBoundingClientRect(); g.style.setProperty('--ay', Math.round(y.top - g.getBoundingClientRect().top + y.height / 2 - 26) + 'px'); }
  }
  const left = (s, f) => f.getBoundingClientRect().left - s.getBoundingClientRect().left - pad(s);
  const go = (s, f, now) => s.scrollBy({ left: left(s, f), behavior: now || calm.matches ? 'instant' : 'smooth' });
  function step(s, k) { const L = figs(s), f = k > 0 ? L.find((x) => left(s, x) > 4) : L.reverse().find((x) => left(s, x) < -4); if (f && L.length > 1) go(s, f); else s.scrollBy({ left: k * s.clientWidth * .8, behavior: calm.matches ? 'instant' : 'smooth' }); }

  // крупный вид. Если файл заметно больше, чем помещается на экране (газета, панорама), второе нажатие показывает его целиком, дальше он прокручивается
  const real = (f) => { const w = +getComputedStyle(f).getPropertyValue('--w'); return w < 1000 ? w * 1.6 : w; }, more = (f) => !f.classList.contains('full') && $('.zo', f) && real(f) > $('.zo', f).clientWidth * 1.25;
  const hint = (d) => d.querySelectorAll('figure').forEach((f) => $('.zo', f)?.classList.toggle('more', more(f)));
  function big(fig) {
    const gal = fig.closest('.gal'), from = gal && $('.strip', gal), k = from ? figs(from).indexOf(fig) : 0;
    const d = document.createElement('dialog'), c = document.createElement('button'); d.className = 'big';
    if (gal) d.append(...gal.cloneNode(true).children); else { const s = document.createElement('div'), n = fig.cloneNode(true); s.className = 'strip'; s.tabIndex = 0; n.className = ''; const i = $('img', n); n.style.setProperty('--k', i.getAttribute('width') / i.getAttribute('height')); s.append(n); d.append(s); }
    c.type = 'button'; c.className = 'cl'; c.textContent = window.BLOG_WORDS.closePic[{ lv: 1, en: 2 }[document.documentElement.lang] || 0]; d.append(c);
    const s = $('.strip', d); s.querySelectorAll('img').forEach((i) => { if (i.sizes && i.sizes !== '300vw') i.sizes = '100vw'; });
    document.body.append(d); document.documentElement.style.overflow = 'hidden'; d.showModal(); go(s, s.children[k], true); if (gal) watch(s); hint(d);
    let n = k; s.addEventListener('scroll', () => { if (d.open) n = at(s); }, { passive: true });
    d.addEventListener('close', () => { document.documentElement.style.overflow = ''; d.remove(); if (n !== k) go(from, from.children[n], true); });
    d.addEventListener('keydown', (e) => { const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (x && gal && !$('.full', d)) { e.preventDefault(); step(s, x); } });
    addEventListener('popstate', () => d.close(), { once: true });
  }
  function zoom(f, e) {
    const z = $('.zo', f), r = z.getBoundingClientRect(), x = (e.clientX - r.left) / r.width || .5, y = (e.clientY - r.top) / r.height || 0; f.style.setProperty('--full', real(f) + 'px'); f.classList.add('full');
    f.scrollTo(z.offsetLeft - f.offsetLeft + x * z.clientWidth - innerWidth / 2, y * z.clientHeight - innerHeight / 2); hint(f.closest('.big'));
  }

  document.addEventListener('scroll', (e) => { if (e.target.classList?.contains('strip')) fit(e.target); }, { capture: true, passive: true });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.ar,.zo,.cl,.big figure'); if (!b) return; const g = box(b), f = b.closest('figure');
    if (b.classList.contains('ar')) step($('.strip', g), b.classList.contains('nx') ? 1 : -1);
    else if (g?.tagName !== 'DIALOG') big(f);
    else if (b.classList.contains('zo') && f.classList.contains('full')) { f.classList.remove('full'); hint(g); }
    else if (b.classList.contains('zo') && more(f)) zoom(f, e);
    else if (!e.target.closest('.yt')) g.close();
  });
  // запись в блоге меняется без перезагрузки, поэтому новые ленты ловим сами
  const ro = new ResizeObserver((L) => L.forEach((x) => fit(x.target))), watch = (s) => { ro.observe(s); fit(s); };
  const all = () => document.querySelectorAll('.gal .strip').forEach(watch), sh = $('.sh'); if (sh) new MutationObserver(all).observe(sh, { childList: true }); all();
})();
