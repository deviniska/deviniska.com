// Блог: круги, поиск, переходы, перевод. Без этого файла записи и ссылки «Предыдущая», «Следующая» всё равно работают.
(async function () {
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)], W = window.BLOG_WORDS;
  const ROOT = new URL(document.body.dataset.root, location.href).href, phone = () => innerWidth < 900;
  const get = (k) => { try { return localStorage[k]; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };
  $$('a[href],link[rel=icon]').forEach((a) => { a.href = a.href; });
  const I = await (await fetch(ROOT + 'blog/index.json' + document.body.dataset.v)).json(), N = I.length, byPath = new Map(I.map((p, i) => [p[0], i]));
  let texts = null, index = null, cur = +$('.art').dataset.i, q = '', y = 0, tag = '', listing = false, M = null, shown = 60, job = 0;
  // язык один на весь сайт: его запоминают страницы проектов и переключатель здесь. 0 это оригинал, 1 и 2 машинный перевод
  let tr = { lv: 1, en: 2 }[get('lang')] || 0;
  const L = () => tr, T = (k) => W[k][L()];
  const MON = [['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
  const day = (iso, l = L()) => { const [a, m, d] = iso.split('-').map(Number); return l === 1 ? `${a}. gada ${d}. ${MON[1][m - 1]}` : `${d} ${MON[l][m - 1]} ${a}`; };
  const name = (i) => I[i][2] || T('untitled');

  // поиск: слова ищутся с начала слова, русские окончания не важны
  const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
  const stem = (w) => { if (!/^[а-я]{5,}$/.test(w)) return w; const a = w.replace(/[аеиоуыэюяйь]{1,2}$/, ''), b = w.replace(/[аеиоуыэюяйь]$/, ''); return a.length > 3 ? a : b.length > 3 ? b : w; };
  const words = (s) => norm(s).split(/[\s,.;:!?«»"]+/).filter(Boolean).map(stem).map((x) => new RegExp('(^|[^\\p{L}\\d])' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u'));
  async function load() { if (texts) return; texts = await (await fetch(ROOT + 'blog/texts.json' + document.body.dataset.v)).json(); index = I.map((p, i) => norm([day(p[1], 0), p[2], ...(p[4] || []), p[5] || '', texts[i]].join('\n'))); }
  function match() { const w = words(q); if (!w.length && !y && !tag) return null; const m = []; for (let i = 0; i < N; i++) if ((!y || I[i][1].startsWith(y + '-')) && (!tag || (I[i][4] || []).includes(tag)) && w.every((r) => r.test(index ? index[i] : norm(I[i][2])))) m.push(i); return m; }
  function snip(i) {
    let src = (texts ? texts[i] : '').replace(/\s+/g, ' '), at = -1, len = 0;
    const look = (s) => { for (const r of words(q)) { const k = r.exec(norm(s)); if (k) { at = k.index + k[1].length; len = k[0].length - k[1].length; src = s; return true; } } return false; };
    look(src) || (I[i][5] && look('♪ ' + I[i][5])); // слово могло найтись в музыке, а не в тексте
    if (at < 0) return [src.length > 130 ? src.slice(0, 130).replace(/\s\S*$/, '') + '…' : src, '', ''];
    while (at + len < src.length && /[\p{L}\d]/u.test(src[at + len])) len++;
    const a = Math.max(0, at - 58), z = Math.min(src.length, at + len + 72); let pre = src.slice(a, at), post = src.slice(at + len, z);
    if (a > 0) pre = '…' + pre.replace(/^\S*\s/, ''); if (z < src.length) post = post.replace(/\s\S*$/, '') + '…'; return [pre, src.slice(at, at + len), post];
  }

  // адрес страницы и есть состояние: /blog/, /blog/?q=лодка, /blog/?y=2016, /blog/?t=photo, /запись/
  const url = (o) => o.i !== undefined ? ROOT + I[o.i][0] + '/' : ROOT + ('blog/?' + [o.q && 'q=' + encodeURIComponent(o.q), o.t && 't=' + encodeURIComponent(o.t), o.y && 'y=' + o.y].filter(Boolean).join('&')).replace(/\?$/, '');
  const here = () => decodeURI(location.href.slice(ROOT.length).split(/[?#]/)[0]).replace(/\/(index\.html)?$/, '');
  const now = () => ({ ...(q && { q }), ...(tag && { t: tag }), ...(y && { y }) });
  const to = (u, state, replace) => { history[replace ? 'replaceState' : 'pushState'](state || {}, '', u); return apply(true); };
  const list = () => (M && !listing ? M : null);
  const open = (i) => { const m = list() || (listing ? M : null), keep = m && m.includes(i) ? now() : {}; return document.body.classList.contains('blogHome') && phone() && !listing ? to(url({ i }), { ...keep, home: 1 }, true) : to(url({ i }), keep); };
  const step = (k) => { const m = list(), n = m ? m[m.indexOf(cur) + k] : cur + k; if (n >= 0 && n < N) open(n); };

  const f = new Field($('.fl'), { look: 'blog', name: T('map'), cur, from: +I[0][1].slice(0, 4), to: Math.max(new Date().getFullYear(), +I[N - 1][1].slice(0, 4)), items: I.map((p, i) => ({ date: p[1], size: p[3], get label() { return [day(p[1]), name(i)]; } })), pick: (i) => open(i), year: (k) => (y === k && listing ? leave() : to(url({ ...now(), y: k }), {}, listing)) });
  const leave = () => { q = tag = ''; y = 0; $('.fnd input').value = ''; return to(url({ i: cur }), phone() ? { home: 1 } : {}); };

  async function show(i) {
    if (+$('.art').dataset.i !== i) {
      const u = url({ i }), n = ++job, html = await (await fetch(u)).text(); if (n !== job) return false;
      const a = new DOMParser().parseFromString(html, 'text/html').querySelector('.art');
      a.querySelectorAll('[src],[href]').forEach((e) => { for (const k of ['src', 'href']) if (e.hasAttribute(k)) e.setAttribute(k, new URL(e.getAttribute(k), u).href); });
      a.querySelectorAll('[srcset]').forEach((e) => { e.srcset = e.getAttribute('srcset').split(', ').map((x) => { const [f, w] = x.split(' '); return new URL(f, u).href + ' ' + w; }).join(', '); });
      $('.art').replaceWith(document.adoptNode(a));
    }
    cur = i; return true;
  }
  function say() {
    document.documentElement.lang = ['ru', 'lv', 'en'][L()];
    $$('[data-t]').forEach((e) => { e.textContent = T(e.dataset.t); });
    $$('.hv a').forEach((a) => { const k = a.dataset.t; a.href = ROOT + (k === 'blog' ? 'blog/' : ['ru/', 'lv/', ''][L()] + (k === 'about' ? 'about/' : '')); });
    $$('[data-tr]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.tr === tr));
    const inp = $('.fnd input'); inp.placeholder = T('find'); inp.setAttribute('aria-label', T('find'));
    const a = $('.art'), h = $('h1', a), body = $('.body', a), nt = $('.nt', a);
    if (!a.orig) a.orig = { h: h.textContent, b: body.innerHTML };
    const t = tr ? $(`template[data-lang="${['', 'lv', 'en'][tr]}"]`, a) : null;
    h.textContent = t ? t.dataset.title || T('untitled') : I[cur][2] ? a.orig.h : T('untitled'); body.innerHTML = t ? t.innerHTML : a.orig.b;
    a.lang = t ? ['', 'lv', 'en'][tr] : 'ru'; $('time', a).textContent = day(I[cur][1]); nt.hidden = !tr; nt.textContent = tr ? T(t ? 'done' : 'none') : '';
    const m = list(), n = m ? m.indexOf(cur) : cur, len = m ? m.length : N;
    $$('.ps').forEach((e) => { const s = `${n + 1} ${T('of')} ${len}`; e.textContent = ''; if (m && e.closest('.nav')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'und'; b.dataset.do = 'list'; const x = document.createElement('span'); x.className = 'tl'; x.textContent = T('toList'); b.append(s, x); e.append(b); } else e.textContent = s; });
    $$('[data-go]').forEach((e) => { const k = e.dataset.go === 'prev' ? -1 : 1, i = m ? m[n + k] : cur + k, ok = i >= 0 && i < N; if (e.tagName === 'BUTTON') e.disabled = !ok; else { e.classList.toggle('off', !ok); if (ok) e.href = url({ i }); else e.removeAttribute('href'); } });
    const back = $('[data-do=back]'); back.lastElementChild.textContent = m ? T('backFound') : T('all'); back.href = m ? url(now()) : url({}); $('.up').textContent = T(m ? 'backFound' : 'all');
    document.title = `${listing || !byPath.has(here()) ? T('blog') : name(cur)} | ${T('me')}`;
  }
  function rows() {
    const box = $('.ls'); box.textContent = ''; const L2 = [...M].reverse();
    L2.slice(0, shown).forEach((i) => { const a = document.createElement('a'), s = snip(i); a.className = 'fd'; a.href = url({ i }); a.dataset.i = i; const d = document.createElement('small'), b = document.createElement('b'), t = document.createElement('span'), e = document.createElement('em'); d.textContent = day(I[i][1]); b.textContent = name(i); e.textContent = s[1]; t.append(s[0], e, s[2]); a.append(d, b, t); box.append(a); });
    if (L2.length > shown) { const b = document.createElement('button'); b.type = 'button'; b.className = 'und'; b.textContent = T('more'); b.onclick = () => { shown += 100; rows(); }; box.append(b); }
    const where = [tag, y].filter(Boolean).join(', '); $('.fc').textContent = M.length ? (where && !q ? where + ': ' : T('found') + ' ') + M.length + (where && q ? ` (${where})` : '') : T('nothing');
  }
  async function apply(top) {
    const u = new URL(location.href), s = history.state || {}, p = here(), home = !byPath.has(p) || !!(s.home && phone());
    q = u.searchParams.get('q') ?? s.q ?? ''; y = +(u.searchParams.get('y') ?? s.y ?? 0); tag = u.searchParams.get('t') ?? s.t ?? ''; listing = home && ['q', 'y', 't'].some((k) => u.searchParams.has(k)) && s.i === undefined && !!(q.trim() || y || tag);
    const i = listing ? cur : byPath.get(p) ?? s.i ?? N - 1, under = document.body.classList.contains('blogHome') && !document.body.classList.contains('list') && home && !listing && phone(), inp = $('.fnd input'); if (document.activeElement !== inp) inp.value = q; $('.fnd [data-do=clear]').hidden = !inp.value;
    if (q.trim() && !texts) { if (listing) $('.fc').textContent = T('loading'); await load(); if (u.href !== location.href) return; }
    M = match(); if (!listing && !(await show(i))) return;
    document.body.className = 'blog ' + (home ? 'blogHome' + (listing ? ' list' : '') : 'read');
    $('.art').hidden = $('.bar.nav').hidden = listing; $('.ls').hidden = $('.bar.found').hidden = !listing;
    if (listing) { shown = 60; rows(); }
    f.set(cur); f.light(M, y, listing); say(); if (!top) return;
    // под кругами: пока видны круги, страница стоит на месте, а во время чтения следующая запись открывается с начала
    const y0 = $('.sh').getBoundingClientRect().top; if (!under) scrollTo(0, 0); else if (y0 < innerHeight * .25) scrollTo(0, scrollY + y0);
  }

  document.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; const b = e.target.closest('[data-do],[data-go],[data-tr],.fd,.tag'); if (!b) return;
    if (b.dataset.go) { e.preventDefault(); if (!b.classList.contains('off')) step(b.dataset.go === 'prev' ? -1 : 1); }
    else if (b.dataset.tr) { tr = +b.dataset.tr; put('lang', ['ru', 'lv', 'en'][tr]); if (listing) rows(); say(); }
    else if (b.classList.contains('fd')) { e.preventDefault(); open(+b.dataset.i); }
    else if (b.classList.contains('tag')) { e.preventDefault(); to(url({ t: b.dataset.tag })); }
    else if (b.dataset.do === 'clear') leave(); else if (b.dataset.do === 'list') to(url(now()));
    else if (b.dataset.do === 'back' || b.dataset.do === 'up') { e.preventDefault(); const m = list(); if (m) to(url(now())); else if (document.body.classList.contains('blogHome')) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); else to(url({ i: cur }), { home: 1 }); }
  });
  const inp = $('.fnd input'); inp.addEventListener('focus', load, { once: true });
  inp.addEventListener('input', () => { const v = inp.value; $('.fnd [data-do=clear]').hidden = !v; if (words(v).length || y || tag) to(url({ ...now(), q: v }), {}, listing); else if (listing) leave(); });
  $('.fnd').addEventListener('submit', (e) => { e.preventDefault(); inp.blur(); });
  addEventListener('popstate', () => apply());
  apply();
})();
