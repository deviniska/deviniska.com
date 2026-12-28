// Искусственный мицелий: трубы между снимками и текстами. Детали вырезаны из фотографии Дениса, лежат в pipes/.
// Каждая линия записана отрезками, фитинги ставятся сами: угол, тройник, крест, муфта или открытый конец.
// Опоры берутся у блоков страницы (data-n), поэтому сеть подстраивается под длину текста и ширину окна.
(function () {
  const page = document.getElementById('page'), from = document.currentScript.dataset.from, wide = matchMedia('(min-width: 1000px)');
  // точка опоры, ширина и высота детали в пикселях файла (вместе с тенью по краям)
  const PAD = 12, A = { elbow: [52, 50.5, 181, 153], tee: [87.5, 97, 165, 204], tee2: [111.5, 115.5, 198, 251], cross: [91.5, 96, 211, 216], cap: [57.5, 34, 135, 70], valve: [120, 351.5, 264, 435] };
  A.elbow2 = A.elbow; A.cross2 = A.cross; A.cap2 = A.cap;
  const T = .3, B = .21, S = .145; // магистраль, отвод, кончик: диаметр трубы 69 × число
  const net = document.createElement('div'); net.id = 'net'; net.setAttribute('aria-hidden', 'true'); page.prepend(net);
  let segs, extra;

  const seg = (m, k, a, b, c, d) => { [a, b, c, d] = [a, b, c, d].map(Math.round); if (a !== c || b !== d) segs.push(a + b * 1e5 <= c + d * 1e5 ? { m, k, a, b, c, d } : { m, k, a: c, b: d, c: a, d: b }); };
  // v: начинаем по вертикали, h: по горизонтали. Дальше по очереди: y, x, y… или x, y, x…
  const go = (vert) => (m, k, x, y, ...to) => { for (const t of to) { const nx = vert ? x : t, ny = vert ? t : y; seg(m, k, x, y, nx, ny); x = nx; y = ny; vert = !vert; } };
  const v = (...a) => go(true)(...a), h = (...a) => go(false)(...a);

  function draw() {
    const o = page.getBoundingClientRect(), Q = {}; segs = []; extra = [];
    for (const e of page.querySelectorAll('[data-n]')) { const r = e.getBoundingClientRect(), l = r.left - o.left, t = r.top - o.top; Q[e.dataset.n] = { e, l, t, r: l + r.width, b: t + r.height, w: r.width, h: r.height, cx: l + r.width / 2, cy: t + r.height / 2, photo: !!e.querySelector('.ph') }; }
    (wide.matches ? big : small)(Q, o.width, o.height);
    const out = [], N = new Map(), node = (x, y) => { const k = x + ',' + y; if (!N.has(k)) N.set(k, { x, y, d: {} }); return N.get(k); }, put = (n, d, g) => { if (!n.d[d] || n.d[d].k < g.k) n.d[d] = g; };
    for (const g of segs) { const hz = g.b === g.d; put(node(g.a, g.b), hz ? 'R' : 'D', g); put(node(g.c, g.d), hz ? 'L' : 'U', g); }
    // если линия проходит через чужой узел, там появляется тройник или крест
    for (const n of N.values()) for (const g of segs) { const hz = g.b === g.d; if (hz ? n.y === g.b && n.x > g.a && n.x < g.c : n.x === g.a && n.y > g.b && n.y < g.d) { put(n, hz ? 'R' : 'D', g); put(n, hz ? 'L' : 'U', g); } }
    for (const g of segs) { const hz = g.b === g.d, D = 69 * g.k, L = hz ? g.c - g.a : g.d - g.b; out.push(`<i class="pipe" style="left:${g.a - D / 2}px;top:${g.b}px;width:${D}px;height:${L}px;background-image:url(${from}${g.m}.webp);background-size:${D}px auto;transform-origin:${D / 2}px 0${hz ? ';transform:rotate(-90deg)' : ''}"></i>`); }
    const part = (n, x, y, k, t) => { const a = A[n], ax = a[0] + PAD, ay = a[1] + PAD; out.push(`<img src="${from}${n}.webp" alt="" style="left:${x - ax * k}px;top:${y - ay * k}px;width:${a[2] * k}px;transform-origin:${ax * k}px ${ay * k}px${t ? ';transform:' + t : ''}">`); };
    const TURN = { DR: '', DL: 'scaleX(-1)', UR: 'scaleY(-1)', UL: 'rotate(180deg)', UDL: '', UDR: 'scaleX(-1)', ULR: 'rotate(90deg)', DLR: 'rotate(-90deg)', U: '', D: 'rotate(180deg)', L: 'rotate(-90deg)', R: 'rotate(90deg)' };
    for (const n of N.values()) {
      const d = ['U', 'D', 'L', 'R'].filter((z) => n.d[z]), G = d.map((z) => n.d[z]), k = Math.max(...G.map((g) => g.k)) * 1.04, s = d.join(''), i = G.filter((g) => g.m === 'brass').length * 2 >= G.length ? '' : '2';
      if (d.length === 4) part('cross' + i, n.x, n.y, k, ''); else if (d.length === 3) part('tee' + i, n.x, n.y, k, TURN[s]);
      else if (s === 'UD' || s === 'LR') { if (G[0].m !== G[1].m || G[0].k !== G[1].k) part('cap', n.x, n.y, k, s === 'UD' ? '' : 'rotate(-90deg)'); }
      else if (d.length === 2) part('elbow' + i, n.x, n.y, k, TURN[s]); else if (n.x > -5 && n.y > -5) part('cap' + i, n.x, n.y, k, TURN[s]);
    }
    for (const [x, y, k] of extra) part('valve', Math.round(x), Math.round(y), k, '');
    net.innerHTML = out.join('');
  }

  // широкий экран: сеть записана вручную. В начале редкая, у культур самая густая, в конце одна труба
  function big(q, W) {
    const e = 5, mid = (a, b) => (a + b) / 2, hang = (m, k, y, ...L) => { for (const n of L) v(m, k, q[n].l + (q[n].photo ? q[n].w / 2 : 42), y, q[n].t - (q[n].photo ? e : 20)); };
    let x, y, z;
    // вступление
    const x0 = mid(q.intro.r, q.blue.l), y1 = q.t1.t - 92, x1 = q.b2.cx;
    v('brass', T, x0, -260, y1, x1, q.t2.t - 84); h('brass', B, x0, q.blue.t + q.blue.h * .27, q.blue.l - e); h('brass', S, x0, q.blue.t + q.blue.h * .74, x0 - 90, q.blue.t + q.blue.h * .74 + 56);
    // детали и первый текст
    h('brass', B, x0, y1, q.t1.l + 30, q.t1.t - 20); h('brass', B, x1, q.parts.t + q.parts.h * .4, q.parts.r + e); v('brass', S, q.parts.l + q.parts.w * .3, q.parts.b + e, q.parts.b + 62, x1); 
    // сборка: коллектор сверху, снимки висят на нём
    y = q.t2.t - 84; const x2 = mid(q.t2.r, q.b2.l); h('brass', T, x1, y, x2, q.b2.b + 60); h('brass', B, x1, y, q.b3.cx, q.b3.t - e); v('brass', B, q.b2.cx, y, q.b2.t - e); h('brass', S, x2, y, q.t2.l + 30, q.t2.t - 20);
    extra.push([mid(q.t2.l + 30, x2), y, .24]);
    z = mid(q.b2.r, q.b3.l); h('iron', S, q.b2.r + e, q.b3.t + 150, q.b3.l - e); h('iron', S, z, q.b3.t + 150, z, q.b2.b + 60, x2); v('iron', S, q.b3.cx, q.b3.b + e, q.b3.b + 50, q.b3.cx - 110);
    // культуры: чугун, самое густое место
    y = q.t3.t - 78; const x3 = mid(q.faces.r, q.macro.l), y4 = Math.round(q.macro.b + 52), xf = q.faces.l - 26;
    v('iron', T, x2, q.b2.b + 60, y, x3, y4, x3, q.chumak.b + 56); h('iron', B, x2, y, xf); h('brass', B, xf, y, q.t3.l + 30, q.t3.t - 20); v('brass', S, q.t3.l + 130, y, y - 60, q.t3.l + 200);
    v('iron', B, q.faces.cx, y, q.faces.t - e); h('iron', B, x3, y, q.macro.cx, q.macro.t - e); h('chrome', S, q.macro.cx, y, q.macro.r + 24, y4, q.macro.cx); v('iron', S, q.macro.cx, q.macro.b + e, y4);
    h('iron', S, x3, q.faces.t + q.faces.h * .5, q.faces.r + e); h('iron', S, x3, q.macro.t + q.macro.h * .6, q.macro.l - e); v('iron', S, xf, y, q.faces.b + 30, xf - 120, q.faces.b + 80); h('iron', S, xf, q.faces.t + 140, xf - 70);
    h('iron', B, x3, y4, q.c0.l + 42, q.c0.t - 20); h('iron', B, x3, y4, q.c5.l + 42, q.c5.t - 20); v('iron', B, q.chumak.l + q.chumak.w * .3, y4, q.chumak.t - e); h('iron', S, x3, q.chumak.t + q.chumak.h * .5, q.chumak.r + e);
    y = q.chumak.b + 56; x = x3; v('chrome', S, q.chumak.l + q.chumak.w * .3, q.chumak.b + e, y); v('iron', T, x, y, q.c1.t - 62); h('iron', B, x, y, q.t8s.cx, q.t8s.t - e); v('iron', B, q.t8r.cx, y, q.t8r.t - e); h('iron', B, x, y, q.alex.cx, q.alex.t - e); h('iron', S, q.alex.cx, y, q.alex.l + 60, y - 74, q.alex.l + 130);
    h('iron', S, x, q.t8r.t + 110, q.t8r.r + e); h('iron', S, x, q.t8s.t + 270, q.t8s.l - e); z = mid(q.alex.r, q.t8r.l); v('iron', S, z, y, q.alex.b + 40, z - 90); h('iron', S, z, q.alex.t + q.alex.h * .45, q.alex.r + e); h('iron', S, z, q.t8r.t + q.t8r.h * .72, q.t8r.l - e);
    // коллекторы с наклейками
    const r1 = q.c1.t - 62, r2 = q.c6.t - 62; v('iron', B, q.c1.l + 42, q.alex.b + e, r1); h('iron', B, q.c1.l + 42, r1, q.c4.l + 42, q.c4.t - 20); hang('iron', B, r1, 'c1', 'c2', 'c3'); v('chrome', S, q.t8s.cx, q.t8s.b + e, r1); h('iron', S, q.c4.l + 42, r1, W + 14);
    v('iron', S, W + 14, r1, r2); h('iron', B, q.c6.l + 42, r2, q.c9.l + 42, q.c9.t - 20); hang('iron', B, r2, 'c6', 'c7', 'c8'); h('iron', S, q.c9.l + 42, r2, W + 14);
    const xc = q.c2.r + (q.c3.l - q.c2.r) / 2; v('iron', T, xc, r1, r2);
    // электроника
    const y5 = q.t4.t - 88, x5 = mid(q.grib.r, q.t4.l); v('iron', T, xc, r2, y5, x5, q.grib.b + 60); v('brass', B, xc, y5, q.t4.t - 20); h('iron', B, x5, y5, q.grib.cx, q.grib.t - e); h('iron', S, x5, q.grib.t + q.grib.h * .62, q.grib.r + e); h('chrome', S, x5, q.grib.t + q.grib.h * .8, q.grib.r + e); v('iron', S, q.grib.cx - 90, q.grib.b + e, q.grib.b + 60, x5);
    // выставка
    const y6 = Math.min(q.t5.t, q.man.t) - 70, x6 = mid(q.red.r, q.hand.l), y7 = q.red.t - 62; v('iron', T, x5, q.grib.b + 60, y6, q.man.cx, q.man.t - e); h('brass', B, x5, y6, q.t5.l + 30, q.t5.t - 20); extra.push([mid(x5, q.man.cx), y6, .24]);
    z = mid(q.t5.r, q.man.l); h('iron', S, q.man.l - e, q.man.t + q.man.h * .5, z, y7); h('iron', S, z, q.man.t + q.man.h * .72, z - 120, q.man.t + q.man.h * .72 + 60);
    v('iron', T, x6, q.man.b + e, Math.max(q.red.b, q.hand.b) + 56); h('iron', B, x6, y7, q.red.cx, q.red.t - e); h('iron', B, x6, y7, q.hand.cx, q.hand.t - e); h('iron', S, x6, q.hand.t + q.hand.h * .5, q.hand.l - e); h('iron', S, x6, q.red.t + q.red.h * .3, q.red.r + e);
    y = Math.max(q.red.b, q.hand.b) + 56; h('iron', B, x6, y, q.rules.cx, q.rules.t - e); h('iron', B, q.rules.cx, y, q.lang.cx, q.lang.t - e); v('iron', S, q.red.cx, q.red.b + e, y); z = mid(q.lang.r, q.rules.l); h('iron', S, q.lang.r + e, q.lang.cy, q.rules.l - e); v('iron', S, z, q.lang.cy, q.lang.b + 40, z - 100);
    // «… но»: сеть редеет
    x = mid(q.rules.r, q.but.l); const y8 = Math.min(q.t6.t, q.brew.t) - 80, x8 = mid(q.t6.r, q.brew.l); h('iron', T, x6, y, x, y8, x8, q.brew.t + 180); h('iron', B, x, q.but.cy, q.but.l - 16); h('iron', S, x, q.rules.t + 110, q.rules.r + e);
    h('brass', B, x8, y8, q.t6.l + 30, q.t6.t - 20); h('iron', B, x8, q.brew.t + 180, q.brew.l - e);
    const y9 = Math.min(q.bott.t, q.box.t) - 66, x9 = mid(q.bott.r, q.box.l); v('iron', B, x8, q.brew.t + 180, y9, x9, q.box.t + q.box.h * .55, q.box.l - e); h('iron', B, x9, y9, q.bott.cx, q.bott.t - e);
    // последняя труба до него не доходит
    v('brass', B, q.evin.cx, q.bott.b + e, q.evin.t - 120);
  }

  // телефон: магистраль сбоку, от неё отводы к каждому блоку
  function small(q, W) {
    const t = .2, b = .15, s = .115, P = 5, secs = [...page.querySelectorAll('section')].slice(0, -1); let x = null, y = -4, n = 0;
    secs.forEach((el, i) => {
      const right = el.classList.contains('alt'), X = Math.round(right ? W - 17 : 17), L = [...el.querySelectorAll(':scope > [data-n]')].map((d) => q[d.dataset.n]).sort((a, c) => a.t - c.t), m = i < 3 ? 'brass' : 'iron', top = L[0].t;
      if (x === null) x = X; if (X !== x) { v(m, t, x, y, top - 52, X); x = X; y = top - 52; }
      for (const r of L) { n++; const ty = r.photo ? r.t + r.h * (n % 2 ? .3 : .45) : r.t + (r.e.classList.contains('cu') ? 15 : r.e.querySelector('h1') ? 24 : 18); h(m, r.photo ? b : s, X, ty, right ? r.r + P : r.l - (r.photo ? P : 9)); v(m, t, X, y, ty); y = Math.round(ty);
        if (r.photo && r.e.classList.contains('nar') && n % 2 && r !== L.at(-1)) { const by = r.b + 27; v(n % 3 ? m : 'chrome', s, right ? r.l + r.w * .3 : r.l + r.w * .7, r.b + P, by, X); v(m, t, X, y, by); y = Math.round(by); } }
      if (i === secs.length - 1) { const f = L.at(-1); v(m, t, X, y, f.b + 40); y = f.b + 40; h('brass', b, X, y, q.evin.cx, q.evin.t - 46); }
    });
  }

  let w = 0, hh = 0, id = 0; const again = () => { cancelAnimationFrame(id); id = requestAnimationFrame(() => { const r = page.getBoundingClientRect(); if (Math.abs(r.width - w) > .5 || Math.abs(r.height - hh) > .5) { w = r.width; hh = r.height; draw(); } }); };
  draw(); new ResizeObserver(again).observe(page);
  // сеть дошла до снимка, и он загорается
  const io = new IntersectionObserver((L) => { for (const e of L) if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -22% 0px', threshold: .05 });
  document.querySelectorAll('.ph').forEach((e) => io.observe(e));
})();
