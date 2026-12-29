// Искусственный мицелий: трубы между снимками и текстами. Детали из набора Дениса (сделан в ChatGPT), лежат в pipes/.
// Линия записана отрезками под углами, кратными 45°. Фитинги ставятся сами: угол, тройник, вилка, крест, муфта, переход, колпачок.
// Трубы с наружной резьбой входят внутрь фитингов. Опоры берутся у блоков страницы (data-n), поэтому сеть сама
// подстраивается под длину текста и ширину окна. Тесные стыки и углы без подходящей детали видны в window.NETLOG.
(function () {
  const page = document.getElementById('page'), from = document.currentScript.dataset.from, wide = matchMedia('(min-width: 1000px)');
  // деталь: ширина, высота, центр x, y, потом входы: x, y от центра и угол (по часовой стрелке, −90 вверх)
  const A = {"brass-elbow":[265,271,75.0,193.0,[0.0,-187.0,-90],[184.0,0.0,0]],"brass-bend45":[266,347,75.0,193.0,[0.0,148.0,90],[140.0,-140.0,-45]],"brass-tee":[227,333,75.0,162.0,[0.0,-156.0,-90],[1.0,165.0,90],[146.0,0.0,0]],"brass-cross":[342,340,171.0,170.0,[0.0,-164.0,-90],[0.0,164.0,90],[-165.0,0.0,180],[165.0,0.0,0]],"brass-fork":[417,372,210.0,203.0,[0.0,163.0,90],[154.0,-154.0,-45],[-161.0,-151.0,-135]],"brass-lateral":[309,377,76.0,240.0,[0.0,131.0,90],[187.0,-187.0,-45],[-2.0,-234.0,-90]],"brass-cap":[149,157,75,151,[0,0,90]],"brass-socket":[149,252,75.0,126.0,[0.0,-120.0,-90],[0.0,120.0,90]],"brass-union":[192,255,96.5,127.5,[0.5,-121.5,-90],[-0.5,121.5,90]],"brass-valve":[242,382,127.5,306.0,[-102.5,0.0,180],[102.5,0.0,0]],"brass-gauge":[457,565,231,559,[0,0,90]],"brass-r1":[218,246,109.0,123.0,[0.0,-117.0,-90],[0.0,117.0,90]],"brass-r112":[285,290,143.0,145.0,[0.0,-139.0,-90],[0.0,139.0,90]],"brass-r34":[185,224,93.0,112.0,[0.0,-106.0,-90],[0.0,106.0,90]],"iron-elbow":[219,230,74.0,157.0,[0.0,-151.0,-90],[139.0,0.0,0]],"iron-bend45":[257,321,74.0,155.0,[0.0,160.0,90],[117.0,-117.0,-45]],"iron-tee":[212,269,74.0,133.0,[0.0,-127.0,-90],[1.0,130.0,90],[132.0,0.0,0]],"iron-cross":[294,298,147.0,149.0,[0.0,-143.0,-90],[0.0,143.0,90],[-141.0,0.0,180],[141.0,0.0,0]],"iron-fork":[388,342,195.0,188.0,[0.0,148.0,90],[137.0,-137.0,-45],[-140.0,-136.0,-135]],"iron-lateral":[303,356,75.0,216.0,[0.0,134.0,90],[174.0,-174.0,-45],[-2.0,-210.0,-90]],"iron-cap":[148,126,74,120,[0,0,90]],"iron-socket":[149,189,74.0,94.5,[0.0,-88.5,-90],[0.0,88.5,90]],"iron-union":[211,234,106.0,117.0,[0.0,-111.0,-90],[0.0,111.0,90]],"iron-r1":[218,246,109.0,123.0,[0.0,-117.0,-90],[0.0,117.0,90]],"iron-r112":[285,290,143.0,145.0,[0.0,-139.0,-90],[0.0,139.0,90]],"iron-r34":[185,224,93.0,112.0,[0.0,-106.0,-90],[0.0,106.0,90]],"zinc-elbow":[238,230,74.0,157.0,[0.0,-151.0,-90],[158.0,0.0,0]],"zinc-bend45":[262,340,74.0,173.0,[0.0,161.0,90],[128.0,-128.0,-45]],"zinc-tee":[221,278,75.0,138.0,[0.0,-132.0,-90],[0.0,134.0,90],[140.0,0.0,0]],"zinc-cross":[300,295,150.0,148.0,[0.0,-142.0,-90],[0.0,141.0,90],[-144.0,0.0,180],[144.0,0.0,0]],"zinc-fork":[379,347,190.0,191.0,[0.0,150.0,90],[139.0,-139.0,-45],[-142.0,-137.0,-135]],"zinc-lateral":[292,378,75.0,221.0,[0.0,151.0,90],[166.0,-166.0,-45],[1.0,-215.0,-90]],"zinc-cap":[148,122,74,116,[0,0,90]],"zinc-socket":[149,191,75.0,95.5,[0.0,-89.5,-90],[0.0,89.5,90]],"zinc-union":[165,221,82.5,110.5,[0.5,-104.5,-90],[-0.5,104.5,90]],"zinc-r1":[218,246,109.0,123.0,[0.0,-117.0,-90],[0.0,117.0,90]],"zinc-r112":[285,290,143.0,145.0,[0.0,-139.0,-90],[0.0,139.0,90]],"zinc-r34":[185,224,93.0,112.0,[0.0,-106.0,-90],[0.0,106.0,90]]};
  // два размера трубы: 0 тонкая ½″, 1 толстая 1″. Длина резьбы, ширина картинки
  const Z = [1, 1.583], TH = [74, 112], WD = [96, 152], SH = ['elbow', 'bend45', 'tee', 'fork', 'lateral', 'cross'];
  const rad = Math.PI / 180, norm = (a) => ((Math.round(a) % 360) + 360) % 360, cos = (a) => Math.cos(a * rad), sin = (a) => Math.sin(a * rad);
  const turn = (x, y, f, a) => { if (f) x = -x; return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]; };
  const net = document.createElement('div'); net.id = 'net'; net.setAttribute('aria-hidden', 'true'); page.prepend(net);
  let s, L, spec, arrow = null;

  // линия: v вертикально до y, h горизонтально до x, d наискосок до x (sy: 1 вниз, −1 вверх), end чем кончается
  const P = (m, z, x, y) => {
    x = Math.round(x); y = Math.round(y);
    const to = (a, b) => { a = Math.round(a); b = Math.round(b); L.push({ m, z, x1: x, y1: y, x2: a, y2: b }); x = a; y = b; return o; };
    const o = { v: (b) => to(x, b), h: (a) => to(a, y), d: (a, sy) => to(a, y + sy * Math.abs(Math.round(a) - x)), end: (t) => { spec[x + ',' + y] = t; return o; } };
    return o;
  };
  const on = (x, y, t) => { spec[Math.round(x) + ',' + Math.round(y)] = t; };

  function draw() {
    const o = page.getBoundingClientRect(), q = {}, box = (e) => { const r = e.getBoundingClientRect(), l = r.left - o.left, t = r.top - o.top; return { e, l, t, r: l + r.width, b: t + r.height, w: r.width, h: r.height, cx: l + r.width / 2, cy: t + r.height / 2 }; };
    for (const e of page.querySelectorAll('[data-n]')) { q[e.dataset.n] = box(e); q[e.dataset.n].photo = !!e.querySelector('.ph'); const g = e.querySelector('.tag'); if (g) q[e.dataset.n].tag = box(g); }
    L = []; spec = {}; const u = wide.matches ? Math.min(1, o.width / 1144) : .875; s = u / 6;
    (wide.matches ? big : small)(q, o.width, (n) => Math.round(n * u));

    const N = new Map(), E = [], pipes = [], male = [], parts = [], bad = [], nip = 9 * u;
    const nd = (x, y) => { const k = x + ',' + y; if (!N.has(k)) N.set(k, { x, y, k, e: [], port: {} }); return N.get(k); };
    for (const g of L) { nd(g.x1, g.y1); nd(g.x2, g.y2); } for (const k in spec) nd(...k.split(',').map(Number));
    // узел на чужой линии делит её: там появится тройник или вилка
    for (const g of L) {
      const dx = Math.sign(g.x2 - g.x1), dy = Math.sign(g.y2 - g.y1), len = Math.max(Math.abs(g.x2 - g.x1), Math.abs(g.y2 - g.y1)); if (!len) continue;
      const c = [...N.values()].map((n) => ({ n, t: dx ? (n.x - g.x1) * dx : (n.y - g.y1) * dy })).filter(({ n, t }) => t >= 0 && t <= len && n.x === g.x1 + dx * t && n.y === g.y1 + dy * t).sort((a, b) => a.t - b.t);
      for (let i = 1; i < c.length; i++) { const e = { a: c[i - 1].n, b: c[i].n, ang: norm(Math.atan2(dy, dx) / rad), z: g.z, m: g.m }; E.push(e); e.a.e.push({ ang: e.ang, z: g.z, m: g.m }); e.b.e.push({ ang: norm(e.ang + 180), z: g.z, m: g.m }); }
    }
    const put = (name, x, y, z, f, a, to = parts) => { if (A[name]) to.push({ name, x, y, k: s * Z[z], f, a }); else bad.push('нет детали ' + name); };
    for (const n of N.values()) {
      if (!n.e.length) { bad.push('узел без трубы ' + n.k); continue; }
      const t = spec[n.k], D = [...new Set(n.e.map((e) => e.ang))], sizes = n.e.map((e) => e.z), z = Math.max(...sizes), M = n.e.every((e) => e.m === 'brass') ? 'brass' : 'iron', far = (a, d) => [n.x + cos(a) * d, n.y + sin(a) * d];
      if (D.length === 1) {
        const a = D[0];
        if (t === 'photo' || t === 'text') { const nm = M + (t === 'photo' ? '-r112' : '-r34'), h = A[nm][5][1] * s * Z[z]; put(nm, ...far(a, h), z, 0, a - 90); n.port[a] = far(a, h * 2); }
        else if (t === 'bare' || t === 'in') { n.port[a] = [n.x, n.y]; n.bare = true; } else { put((t || M) + '-cap', n.x, n.y, z, 0, a - 90); n.port[a] = [n.x, n.y]; }
        continue;
      }
      if (t === 'gauge') D.push(270);
      if (D.length === 2 && norm(D[0] - D[1]) === 180) {
        const small = n.e.find((e) => e.z < z);
        if (small) { const h = A[M + '-r1'][5][1] * s; put(M + '-r1', n.x, n.y, 0, 0, small.ang - 90); for (const d of D) n.port[d] = far(d, h); continue; }
        const v = t === 'valve', nm = v ? 'brass-valve' : M + '-' + (t || 'socket'), f = A[nm], h = Math.hypot(f[4][0], f[4][1]) * s * Z[z]; put(nm, n.x, n.y, z, 0, v ? 0 : D[0] + 90); for (const d of D) n.port[d] = far(d, h); continue;
      }
      const key = D.slice().sort((a, b) => a - b).join(); let ok = false;
      fit: for (const sh of SH) { const I = A[M + '-' + sh].slice(4); if (I.length !== D.length) continue; for (const f of [0, 1]) for (let r = 0; r < 360; r += 45) {
        const S = I.map((p) => norm((f ? 180 - p[2] : p[2]) + r)); if (S.slice().sort((a, b) => a - b).join() !== key) continue;
        put(M + '-' + sh, n.x, n.y, z, f, r); I.forEach((p, i) => { n.port[S[i]] = far(S[i], Math.hypot(...turn(p[0], p[1], f, r)) * s * Z[z]); }); ok = true; break fit; } }
      if (!ok) bad.push('нет узла ' + key + ' в ' + n.k);
      if (t === 'gauge') { const p = n.port[270]; put('brass-gauge', p[0], p[1] + 18 * s, 0, 0, 0, male); n.gauge = 1; }
      // тонкая труба от толстого фитинга: короткий ниппель и переходная муфта, широким концом к толстому
      for (const e of n.e) if (e.z < z && n.port[e.ang]) { const p = n.port[e.ang], c = cos(e.ang), i = sin(e.ang), h = A[M + '-r1'][5][1] * s; pipes.push({ x: p[0], y: p[1], ang: e.ang, len: nip, z: 1, m: M === 'brass' ? 'brass' : 'zinc' }); put(M + '-r1', p[0] + c * (nip + h), p[1] + i * (nip + h), 0, 0, e.ang - 90); n.port[e.ang] = [p[0] + c * (nip + 2 * h), p[1] + i * (nip + 2 * h)]; }
    }
    let run = 0;
    for (const e of E) {
      const a = e.a.port[e.ang], b = e.b.port[norm(e.ang + 180)]; if (!a || !b) continue;
      const c = cos(e.ang), i = sin(e.ang), len = (b[0] - a[0]) * c + (b[1] - a[1]) * i; if (len < 3) bad.push('тесно ' + Math.round(len) + ': ' + e.a.k + ' → ' + e.b.k);
      // длинный участок собран из нескольких труб, между ними муфта или сгон
      const n = Math.floor(len / ((e.z ? 330 : 250) * u)), M = e.m === 'brass' ? 'brass' : 'iron', J = M + (run++ % 2 ? '-union' : '-socket'), h = A[J][5][1] * s * Z[e.z], one = (len - n * 2 * h) / (n + 1); let p = 0;
      for (let j = 0; j <= n; j++) { pipes.push({ x: a[0] + c * p, y: a[1] + i * p, ang: e.ang, len: one, z: e.z, m: e.m, b0: j === 0 && e.a.bare, b1: j === n && e.b.bare }); p += one; if (j < n) { put(J, a[0] + c * (p + h), a[1] + i * (p + h), e.z, 0, e.ang + 90); p += 2 * h; } }
    }
    const out = [], img = (p) => { const [w, h, cx, cy] = A[p.name]; return `<img alt="" src="${from}${p.name}.webp" style="left:${p.x - cx * p.k}px;top:${p.y - cy * p.k}px;width:${w * p.k}px;transform-origin:${cx * p.k}px ${cy * p.k}px${p.a || p.f ? `;transform:rotate(${p.a}deg)${p.f ? ' scaleX(-1)' : ''}` : ''}">`; };
    for (const p of pipes) {
      const ins = 22 * s * Z[p.z], i0 = p.b0 ? 0 : ins, x = p.x - cos(p.ang) * i0, y = p.y - sin(p.ang) * i0, len = p.len + i0 + (p.b1 ? 0 : ins), w = WD[p.z] * s, th = Math.min(TH[p.z] * s, len / 2), f = `${from}${p.m}-p${p.z ? '1' : '12'}`;
      out.push(`<i style="left:${x - w / 2}px;top:${y}px;width:${w}px;height:${len}px;transform-origin:50% 0;transform:rotate(${p.ang - 90}deg);background:url(${f}a.webp) 0 0/100% ${th}px no-repeat,url(${f}b.webp) 0 100%/100% ${th}px no-repeat,url(${f}m.webp) 0 ${th - .3}px/100% ${Math.max(0, len - 2 * th + .6)}px no-repeat"></i>`);
    }
    arrow = null;
    for (const p of male) { out.push(img(p)); const x = p.x + (233 - A[p.name][2]) * p.k, y = p.y + (226 - A[p.name][3]) * p.k, w = 178 * p.k; arrow = { x, y }; out.push(`<i class="arrow" style="left:${x}px;top:${y - 1.5}px;width:${w}px;height:3px;transform-origin:0 50%;transform:rotate(135deg)"></i><i style="left:${x - 4.5}px;top:${y - 4.5}px;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#777,#1b1b1b 60%)"></i>`); }
    for (const p of parts) out.push(img(p));
    net.innerHTML = out.join(''); if (arrow) arrow.e = net.querySelector('.arrow'); window.NETLOG = { bad, parts: parts.length, pipes: pipes.length };
  }

  // свободные концы, все разные: один отросток, рогатка, ветка из трёх
  const tip = (m, x, y, sx, sy, c, U) => P(m, 0, x, y).d(x + sx * U(58), sy).v(y + sy * U(102)).end(c);
  const stub = (m, x, y, sx, sy, c, U) => P(m, 0, x, y).d(x + sx * U(94), sy).end(c); // прямо от толстой трубы
  const horn = (m, x, y, sx, sy, c, U) => { const a = x + sx * U(70), b = y + sy * U(70); P(m, 0, x, y).d(a, sy).v(b + sy * U(46)).end(c); P(m, 0, a, b).h(a + sx * U(52)); };
  const twig = (m, x, y, sx, sy, c, U) => { const a = x + sx * U(70), b = y + sy * U(70); P(m, 0, x, y).d(a, sy).h(a + sx * U(70)).d(a + sx * U(124), sy).end(c); P(m, 0, a, b).v(b + sy * U(48)); };

  // широкий экран: сеть записана вручную. В начале латунь, у культур оцинковка с чугуном и самое густое место, в конце одна труба
  function big(q, W, U) {
    const R = Math.round, mid = (a, b) => R((a + b) / 2), B = 'brass', C = 'zinc', hang = (n) => q[n].l + U(q[n].photo ? 0 : 62);
    let x, y, a, z;
    // вступление: первый снимок висит на магистрали
    const x0 = mid(q.intro.r, q.blue.l), x1 = R(q.b2.cx), yA = R(Math.min(q.t1.t - U(182), q.parts.t - U(197))), yF = yA + x1 - x0;
    P(B, 1, x0, -320).v(yA).d(x1, 1); P(B, 0, x0, q.blue.t - U(92)).h(q.blue.cx).v(q.blue.t).end('photo'); on(mid(x0 + U(100), q.blue.cx - U(30)), q.blue.t - U(92), 'valve');
    y = R(q.blue.t + q.blue.h * .5); P(B, 1, x0, y); stub(B, x0, y, -1, 1, null, U);
    // детали и первый текст
    P(B, 0, x0, yA).d(x0 - U(108), 1).h(q.parts.cx).v(q.parts.t).end('photo'); horn(B, x0 - U(172), yA + U(108), -1, -1, null, U);
    P(B, 0, x1, yF).h(q.t1.l + U(118)).v(q.t1.t - U(14)).end('text');
    // сборка
    const yB = R(q.t2.t - U(168)), yR = yB - U(98), x2 = mid(q.t2.r, q.b2.l), yh2 = q.t2.t - U(86), dx = R(q.faces.cx) - x2, Y = R(q.faces.t - U(166));
    P(B, 1, x1, yF).v(yB).d(x2, 1).v(Y - dx).d(q.faces.cx, 1);
    P(C, 0, x1, yB).v(q.b2.t).end('photo'); P(C, 0, x1, yR).d(x1 + U(108), 1).h(q.b3.cx).v(q.b3.t).end('photo'); y = yR + U(108); P(C, 0, R(q.b3.cx), y).h(R(q.b3.cx) + U(56)).d(R(q.b3.cx) + U(108), -1).end(B);
    a = R(yh2) - yB; P(B, 0, x1 - a, yh2).h(q.t2.l + U(110)).v(q.t2.t - U(14)).end('text'); on(q.t2.l + U(235), yh2, 'valve');
    y = R(q.b2.b + U(40)); stub(C, x2, y, 1, 1, B, U);
    // культуры: развилка, дальше чугун и оцинковка
    const xf = R(q.faces.cx), x3 = mid(q.faces.r, q.macro.l), yP = R(q.faces.b - U(10)), x4 = mid(q.chumak.r, q.c5.l), xm = R(q.macro.cx);
    P(B, 0, x2, Y - dx).d(x2 - U(108), 1).h(q.t3.l + U(170)).d(q.t3.l + U(110), 1).v(q.t3.t - U(14)).end('text'); tip(B, q.t3.l + U(300), Y - dx + U(108), -1, -1, null, U);
    P(C, 1, xf, Y).h(x3 - U(120)).d(x3, 1).v(yP).d(x4, 1); P(C, 0, xf, Y).v(q.faces.t).end('photo');
    P(C, 0, x3, Y + U(120)).h(xm).v(q.macro.t).end('photo'); P(C, 0, xm, Y + U(120)).d(xm + U(64), -1).v(Y + U(6)).end(B);
    y = R(q.faces.t + q.faces.h * .42);
    // магистраль уходит наискосок под снимком, от неё ветки к ČUMAKS и к подписи
    a = U(92); y = yP + a; P(C, 0, x3 - a, y).h(q.chumak.cx).v(q.chumak.t).end('photo'); on(q.chumak.cx + U(120), y, 'valve'); twig(C, R(q.chumak.cx), y, -1, -1, B, U);
    a = x3 - R(q.c5.l + U(62)); P(C, 0, x3 - a, yP + a).v(q.c5.t - U(14)).end('text');
    // от снимка дальше к T-800
    x = R(q.c0.l + U(62)); y = R(q.macro.b + U(76)); P(C, 0, xm, q.macro.b).end('photo').v(y).d(x, 1).v(q.c0.t - U(14)).end('text'); P(C, 0, xm, y).d(xm + U(62), 1).end(null);
    // ALEX и T-800
    const yQ = R(Math.max(q.chumak.b - U(15), q.c5.b - U(24), q.c0.b - U(85))), x5 = mid(q.t8r.r, q.t8s.l), yS = R(q.t8s.b - U(20)), x6 = mid(q.c2.r, q.c3.l);
    P(C, 1, x4, yP + x3 - x4).v(yQ).d(x5, 1).v(yS).d(x6, 1);
    a = U(110); P(C, 0, x4, yQ).d(x4 - a, 1).h(q.alex.cx).v(q.alex.t).end('photo'); P(C, 0, q.alex.cx, yQ + a).v(q.chumak.b).end('photo'); // нити срастаются
    a = R(q.t8r.cx) - x4; P(C, 0, x4 + a, yQ + a).v(q.t8r.t).end('photo'); a += U(82); P(C, 0, x4 + a, yQ + a).h(q.t8s.cx).v(q.t8s.t).end('photo'); tip(C, R(q.t8s.cx), yQ + a, 1, -1, B, U);
    // остальные культуры: каждая наклейка на своей ветке
    x = R(q.c4.l + U(56)); P(C, 0, x5, yS).d(x, 1).v(q.c4.t - U(14)).end('text');
    a = U(82); y = yS + a; P(C, 0, x5 - a, y).h(hang('c1')).v(q.c1.t - U(14)).end('text'); P(C, 0, hang('c2'), y).v(q.c2.t - U(14)).end('text'); on(mid(hang('c2'), x5 - a - U(100)), y, 'union'); P(C, 0, mid(hang('c1'), hang('c2')), y).v(y - U(44)).end(B);
    a = x5 - R(q.c3.l + U(40)); P(C, 0, x5 - a, yS + a).v(q.c3.t - U(14)).end('text');
    const yU = R(q.c6.t - U(86)), yW = yU - U(94), xg = mid(q.grib.r, q.t4.l), yG = R(Math.min(q.t4.t - U(186), q.grib.t - U(202)));
    P(C, 1, x6, yS + x5 - x6).v(yG).d(xg, 1); P(C, 0, x6, yU).h(hang('c6')).v(q.c6.t - U(14)).end('text'); P(C, 0, hang('c7'), yU).v(q.c7.t - U(14)).end('text'); on(hang('c7') - U(110), yU, 'valve');
    a = U(108); P(C, 0, x6, yW).d(x6 + a, 1).h(q.c9.l + U(62)).v(q.c9.t - U(14)).end('text'); P(C, 0, x6 + a, yW + a).v(q.c8.t - U(14)).end('text'); 
    P(C, 0, hang('c6'), yU).h(q.c6.l + U(8));
    // электроника
    P(C, 0, x6, yG).d(x6 + a, 1).v(q.t4.t - U(14)).end('text'); P(C, 0, xg, yG + x6 - xg).h(q.grib.cx).v(q.grib.t).end('photo'); P(C, 0, q.grib.cx, yG + x6 - xg).d(R(q.grib.cx) - U(70), -1).end(B);
    // выставка: магистраль входит в большой снимок и выходит под ним
    const y6 = R(Math.min(q.man.t - U(274), q.t5.t - U(192))), x7 = xg + U(147), x8 = mid(q.red.r, q.hand.l), y7 = R(q.man.b + U(120)), yK = R(Math.max(q.red.b, q.hand.b) - U(25)), xq = mid(q.rules.r, q.but.l);
    P(C, 1, xg, yG + x6 - xg).v(y6).d(x7, 1).v(q.man.t).end('photo'); P(C, 0, xg, y6).d(xg - a, 1).h(q.t5.l + U(110)).v(q.t5.t - U(14)).end('text');
    P(C, 1, x8, q.man.b).end('photo').v(yK).d(xq, 1); P(C, 0, x8, y7).h(q.red.cx).v(q.red.t).end('photo'); P(C, 0, x8, y7).h(q.hand.cx).v(q.hand.t).end('photo'); horn(C, R(q.red.cx), y7, -1, -1, B, U); on(mid(x8 + U(80), q.hand.cx), y7, 'valve');
    P(C, 0, x8, yK).d(x8 - a, 1).v(q.rules.t).end('photo'); P(C, 0, x8 - a, yK + a).h(q.lang.cx).v(q.lang.t).end('photo');
    // «… но»: сеть редеет
    y = yK + xq - x8; P(C, 0, xq, y).h(q.but.l + U(62)).v(q.but.t - U(14)).end('text');
    const yM = R(q.brew.t - U(202)), x9 = mid(q.t6.r, q.brew.l), yN = R(Math.min(q.bott.t - U(206), q.box.t - U(186))), xe = mid(q.bott.r, q.box.l), yO = R(q.evin.t - U(330));
    P(C, 1, xq, y).v(yM).d(x9, 1).v(yN).d(xe, 1); P(C, 0, xq, yM).d(xq + a, 1).v(q.brew.t).end('photo');
    // манометр над «Кто над кем экспериментирует?»
    z = U(150); y = yM + z; P(B, 0, xq - z, y).h(q.t6.l + U(110)).v(q.t6.t - U(14)).end('text'); on(q.t6.l + U(330), y, 'gauge');
    P(C, 0, x9, yN).d(x9 + a, 1).v(q.box.t).end('photo'); P(C, 0, xe, yN + x9 - xe).h(q.bott.cx).v(q.bott.t).end('photo');
    // последняя труба до него не доходит: голая резьба
    x = R(q.evin.cx); P(C, 0, xe, yN + x9 - xe).v(yO); P(B, 0, xe, yO).d(x, 1).v(q.evin.t - U(64)).end('bare');
  }

  // телефон: тонкая магистраль сбоку, меняет сторону от раздела к разделу
  function small(q, W, U) {
    const B = 'brass', C = 'zinc', X1 = 17, X2 = Math.round(W - 17), secs = [...page.querySelectorAll('section')], c = 40; let x = null, y = 8, n = 0;
    secs.forEach((el, i) => {
      const last = i === secs.length - 1, right = el.classList.contains('alt'), X = right ? X2 : X1, m = i < 3 ? B : C, k = (r) => (right ? -1 : 1);
      const K = [...el.querySelectorAll(':scope > [data-n]')].map((d) => q[d.dataset.n]).sort((p, r) => p.t - r.t), top = K[0].t;
      if (x === null) x = X;
      if (last) { const e = q.evin, h = Math.round(e.t - 116), s = Math.sign(e.cx - x); P(m, 0, x, y).v(h - c).d(x + s * c, 1).h(e.cx - s * c); P(B, 0, e.cx - s * c, h).d(e.cx, 1).v(e.t - 34).end('bare'); return; }
      if (X !== x) { // переход на другую сторону, по дороге отвод к заголовку или снимку
        const h = Math.round(top - (K[0].photo ? 70 : 72)), s = Math.sign(X - x), g = el.contains(q.t6.e); P(m, 0, x, y).v(h - c).d(x + s * c, 1).h(X - s * c).d(X, 1); y = h + c; x = X;
        const p = Math.round(K[0].photo ? K[0].cx : K[0].l + (right ? 110 : 66)); P(m, 0, p, h).v(top - (K[0].photo ? 0 : 10)).end(K[0].photo ? 'photo' : 'text');
        if (g) on(p + 104, h, 'gauge'); else if (i % 2) on(p + (p > W / 2 ? -72 : 72), h, 'valve'); else P(m, 0, p + (p > W / 2 ? -66 : 66), h).v(h - 32).end(B);
      }
      K.forEach((r, j) => {
        if (r.photo && !(j === 0 && r.t === top && el.contains(q.grib.e) && r === q.grib)) { n++; const ty = Math.round(r.t + r.h * (n % 2 ? .34 : .5)); P(m, 0, X, y).v(ty); P(m, 0, X, ty).h(right ? r.r - 6 : r.l + 6).end('in'); y = ty; }
        else if (r.tag) { const ty = Math.round(r.tag.cy); P(m, 0, X, y).v(ty); P(m, 0, X, ty).h(right ? r.tag.r - 6 : r.tag.l + 6).end('in'); y = ty; }
        const nx = K[j + 1]; if (nx && r.photo && nx.t - r.b > 60) { const ty = Math.round(r.b + 7); P(m, 0, X, y).v(ty); P(m, 0, X, ty).d(X + k() * 36, 1).end(n % 2 ? B : null); y = ty; }
      });
    });
  }

  let w = 0, hh = 0, id = 0; const again = () => { cancelAnimationFrame(id); id = requestAnimationFrame(() => { const r = page.getBoundingClientRect(); if (Math.abs(r.width - w) > .5 || Math.abs(r.height - hh) > .5) { w = r.width; hh = r.height; draw(); } }); };
  draw(); new ResizeObserver(again).observe(page);
  // манометр: чем ближе посетитель, тем выше давление. На телефоне считается расстояние до середины экрана
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let last = 0; const press = (dx, dy) => { const now = performance.now(); if (!arrow || now - last < 70) return; last = now; const k = Math.max(0, 1 - Math.hypot(dx, dy) / 420); arrow.e.style.transform = `rotate(${135 + k * k * 215 + (k ? (Math.random() - .5) * 26 * k : 0)}deg)`; };
    addEventListener('pointermove', (e) => { if (!arrow || e.pointerType === 'touch') return; const r = page.getBoundingClientRect(); press(e.clientX - r.left - arrow.x, e.clientY - r.top - arrow.y); }, { passive: true });
    if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => { if (arrow) press(0, page.getBoundingClientRect().top + arrow.y - innerHeight / 2); }, { passive: true });
  }
  // сеть дошла до снимка, и он загорается
  const io = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -22% 0px', threshold: .05 });
  document.querySelectorAll('.ph').forEach((e) => io.observe(e));
})();
