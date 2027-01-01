// Вода: тёмная поверхность, на которую светят сбоку. Рисуются не кольца, а свет на склонах волн.
// Волна от капли считается по формуле Коши и Пуассона: у центра волны короткие и быстро гаснут, к краю длиннее.
// Капли падают, волны расходятся и замирают. Дальше кадры не рисуются, пока ничего не происходит.
(function () {
  const MAX = 40, LIVE = 10;
  const V = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const F = `precision highp float;
uniform vec2 uS;uniform float uD,uT;uniform vec4 uCalm;uniform int uN;uniform vec4 uA[${MAX}];uniform vec2 uB[${MAX}];uniform sampler2D uI;uniform vec3 uK;uniform vec4 uR;
vec2 bend(vec2 p){return vec2(sin(p.y/61.+1.3*sin(p.x/97.)+uT*.21)+.6*sin(p.x/43.-p.y/71.+2.+uT*.17),sin(p.x/67.+1.1*sin(p.y/83.+1.)-uT*.19)+.6*sin(p.y/39.+p.x/88.+4.-uT*.15));}
vec2 swell(vec2 p){return vec2(.914,.406)*cos(dot(p,vec2(.9,.4))/19.+1.7*sin(p.y/57.)+uT*.5)*.5+vec2(.287,.958)*cos(dot(p,vec2(.3,1.))/13.+1.9*sin(p.x/71.)-uT*.4)*.35+vec2(-.659,.753)*cos(dot(p,vec2(-.7,.8))/31.+1.2*sin(p.x/49.+p.y/90.)+uT*.3)*.6;}
float cloud(vec2 p){return .5+.25*sin(p.x/173.+1.4*sin(p.y/211.)+.6)+.25*sin(p.y/149.-p.x/320.+1.2*sin(p.x/131.)+2.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uS.y*uD-gl_FragCoord.y)/uD,P=p+bend(p)*2.2,G=vec2(0.);
  for(int i=0;i<${MAX};i++){
    if(i>=uN)break;
    vec4 a=uA[i];float T=uB[i].x;vec2 d=P-a.xy;float r=length(d),q=r/a.z;
    if(q>T*1.7||T<.5||a.w<.004)continue;
    q=max(q,.02);float k=T*T/(4.*q*q);
    G+=d/max(r,.001)*a.w*2.718*k*exp(-k-pow(q/(T*1.05),4.))*sin(T*T/(4.*q)+uB[i].y);
  }
  float c=cloud(p),quiet=mix(uCalm.z,1.,smoothstep(uCalm.x*.45,uCalm.x*1.3,p.y))*mix(1.,uCalm.w,smoothstep(uCalm.y-34.,uCalm.y+22.,p.y));
  G=(G+swell(p)*.055*(.4+c));
  float s=dot(G,vec2(-.503,-.864)),f=(.35+.95*c)*quiet;
  vec3 col=mix(vec3(.036,.064,.072),vec3(.05,.085,.094),c)*(1.-.6*quiet*smoothstep(0.,.8,-s));
  col+=vec3(.561,.71,.702)*smoothstep(.03,1.,s)*.5*f+vec3(.906,.933,.925)*pow(clamp(s,0.,1.15),3.5)*.6*f;
  if(uR.z>1.){ // снимок под той же водой: края карточки ровные, а волны идут поверх неё и дальше за её границы
    vec2 m=(p-uR.xy)/uR.zw,t=1.-abs(1.-abs(m+G*uK.y/uR.zw));float e=min(min(m.x,1.-m.x)*uR.z,min(m.y,1.-m.y)*uR.w);
    if(e>-1.){vec3 pic=texture2D(uI,t).rgb;
      pic=mix(pic,pic*.35+vec3(.02,.075,.095),uK.z*smoothstep(0.,.75,-s))+vec3(.561,.71,.702)*smoothstep(.03,1.,s)*.3+vec3(.906,.933,.925)*pow(clamp(s,0.,1.15),2.)*.5;
      col=mix(col,pic,smoothstep(-.6,.6,e));}
  }else if(uK.x>.5){ // картинка под водой: волны её преломляют, глубина затемняет
    vec2 t=clamp((p+G*16.*uK.y)/uS,0.,1.);vec3 pic=texture2D(uI,t).rgb;
    vec3 deep=pic*uK.z*vec3(.92,1.,1.02)+vec3(.018,.034,.038);
    col=mix(pic,deep*(1.-.5*smoothstep(0.,.8,-s))+vec3(.561,.71,.702)*smoothstep(.05,1.,s)*.3+vec3(.906,.933,.925)*pow(clamp(s,0.,1.1),3.5)*.3,uK.y);
  }
  gl_FragColor=vec4(col,1.);
}`;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const seed = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // то же искажение, что bend в шейдере. Рябь сдвигает всю воду на несколько точек, до пяти, поэтому середину волны ставим с поправкой: она остаётся точно там, где упала капля
  const bend = (x, y, t) => [Math.sin(y / 61 + 1.3 * Math.sin(x / 97) + t * .21) + .6 * Math.sin(x / 43 - y / 71 + 2 + t * .17), Math.sin(x / 67 + 1.1 * Math.sin(y / 83 + 1) - t * .19) + .6 * Math.sin(y / 39 + x / 88 + 4 - t * .15)];

  // o: calm() → [верх, низ, яркость наверху, яркость внизу]. Вернёт null, если WebGL нет: тогда остаётся рисунок линиями
  window.Water = function (panel, o = {}) {
    const cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return null;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, P = g.createProgram();
    g.attachShader(P, sh(g.VERTEX_SHADER, V)); g.attachShader(P, sh(g.FRAGMENT_SHADER, F)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null;
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const at = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const u = {}; for (const n of ['uS', 'uD', 'uT', 'uCalm', 'uN', 'uA', 'uB', 'uI', 'uK', 'uR']) u[n] = g.getUniformLocation(P, n);
    cv.className = 'water'; cv.setAttribute('aria-hidden', 'true'); panel.prepend(cv); panel.classList.add('wet');

    let W = 0, H = 0, D = 1, rest = [], live = [], time = 0, prev = 0, raf = 0, seen = true, wake = 0, born = false, dead = false, pic = 0, dark = 0, goal = 0, dim = .2, part = null;
    const T = { cv };
    function size() {
      const w = panel.clientWidth, h = panel.clientHeight; if (!w || !h) return;
      const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.7e6 / (w * h))); if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.viewport(0, 0, cv.width, cv.height); }
      if (o.place) o.place(); stir(.1);
    }
    function draw() {
      if (!W || dead) return; const A = [], B = [], put = (q, a) => { const b = bend(q.x, q.y, time); A.push(q.x + b[0] * 2.2, q.y + b[1] * 2.2, q.s, a); };
      for (const q of live) { put(q, q.a * q.fade); B.push(q.T, q.p); }
      for (const q of rest) { put(q, q.a * q.up); B.push(q.T, q.p); }
      const n = Math.min(MAX, A.length / 4), c = o.calm ? o.calm() : [0, 1e5, 1, 1];
      while (A.length < MAX * 4) A.push(0); while (B.length < MAX * 2) B.push(0);
      g.uniform2f(u.uS, W, H); g.uniform1f(u.uD, D); g.uniform1f(u.uT, time); g.uniform4f(u.uCalm, ...c); g.uniform1i(u.uN, n); g.uniform4f(u.uR, ...(part ? part.box : [0, 0, 0, 0])); if (part) g.uniform3f(u.uK, 0, 7, .62); else g.uniform3f(u.uK, pic, dark, dim); g.uniform4fv(u.uA, A.slice(0, MAX * 4)); g.uniform2fv(u.uB, B.slice(0, MAX * 2)); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    function frame(t) {
      raf = 0; const dt = Math.min(.05, (t - prev) / 1000 || .016); prev = t; wake = Math.max(0, wake - dt);
      const ease = Math.min(1, wake / 1.5); time += dt * ease;
      for (const q of rest) { q.wait -= dt; if (q.wait < 0) q.T += (q.end - q.T) * (1 - Math.exp(-dt / 1.15)); q.up += ((q.on ? 1.7 : 1) - q.up) * (1 - Math.exp(-dt / .35)); }
      for (const q of live) { q.t += dt; q.T = q.rate * Math.pow(q.t, .85); q.fade = Math.exp(-q.t / q.life) * Math.min(1, q.t * 6); }
      live = live.filter((q) => q.t < q.life * 4);
      dark += (goal - dark) * (1 - Math.exp(-dt / .17));
      draw(); if (wake > 0 && seen && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function stir(sec) { if (still.matches) { rest.forEach((q) => { q.T = q.end; q.up = q.on ? 1.7 : 1; }); live = []; dark = goal; draw(); return; } wake = Math.max(wake, sec); if (!raf && seen && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame); } }

    // свет идёт сбоку, поэтому гребень виден слева вверху, а впадина справа внизу. Фаза p ставит самый высокий гребень посередине волны: свет с двух сторон уравновешен, и круг не кажется сдвинутым
    // постоянные круги: x, y, r радиус в пикселях, n сколько волн, a сила, on выбран
    T.set = (L) => { rest = L.map((q, i) => { const old = rest[i], end = q.n * 8.7; return { x: q.x, y: q.y, s: q.r / (.9 * end), a: q.a, on: !!q.on, end, T: old ? Math.min(old.T, end) : 0, up: old ? old.up : 1, p: Math.PI * (.5 + Math.round(seed(i + 1))) - end / 2, wait: old ? old.wait : q.wait || 0 }; }); if (!born) { born = true; stir(Math.max(0, ...rest.map((q) => q.wait)) + 7); } else stir(1.6); };
    // капля: падает, расходится и исчезает
    T.drop = (x, y, a = .9, r = 150, life = 1.3) => { if (still.matches) return; if (live.length >= LIVE) live.shift(); live.push({ x, y, a, s: r / 60, rate: 26, t: 0, T: 0, life, p: Math.random() * 6.28, fade: 0 }); stir(life * 4 + 1); };
    T.size = size;
    // картинка под водой: img вписывается как object-fit: cover. deep(1) затемнить, deep(0) вернуть
    const tex = () => { if (T.tex) return; T.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T.tex); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); g.uniform1i(u.uI, 0); };
    T.picture = (img) => {
      const c = document.createElement('canvas'), k = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k; c.width = cv.width; c.height = cv.height;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      tex();
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, c); pic = 1;
      // светлую картинку гасим сильнее, тёмную слабее: текст читается одинаково
      x.drawImage(c, 0, 0, 16, 9); const px = x.getImageData(0, 0, 16, 9).data; let sum = 0; for (let i = 0; i < px.length; i += 4) sum += px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11; dim = Math.max(.12, Math.min(.42, .085 / Math.max(.01, sum / 144 / 255)));
      dark = goal = 0; rest = []; live = []; born = false; draw();
    };
    // снимок в воде: img лежит на своём месте панели, волны идут поверх него
    T.float = (img, x, y, w, h) => {
      const a = Math.round(w * D), b = Math.round(h * D); if (!img.naturalWidth || !a || !b) return false;
      if (!part || part.a !== a || part.b !== b) {
        const c = document.createElement('canvas'), k = Math.max(a / img.naturalWidth, b / img.naturalHeight), W2 = img.naturalWidth * k, H2 = img.naturalHeight * k; c.width = a; c.height = b;
        const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(img, (a - W2) / 2, (b - H2) / 2, W2, H2); tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, c);
      }
      part = { a, b, box: [x, y, w, h] }; draw(); return W > 0;
    };
    T.deep = (v) => { goal = v; stir(1.2); };
    new ResizeObserver(size).observe(panel);
    new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) stir(.1); }).observe(panel);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) stir(.1); });
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; cv.remove(); panel.classList.remove('wet'); if (o.lost) o.lost(); });
    return T;
  };
})();
