// Сборка сайта: node build.mjs  →  папка dist
// Слова лежат в data/ (их пишет таблица), код и картинки проектов в projects/<папка>/
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { W, LANGS } from './shared/words.mjs';
import { anchor, low, rootOf, go, HOME, ABOUT, esc, header, text, version, counter, analytics, links, plain, paragraphs } from './shared/layout.mjs';
import { home } from './home/home.mjs';
import { project } from './project/page.mjs';
import { about } from './about/about.mjs';
import { post, words, tidy } from './blog/page.mjs';
import { SMALL, size, img } from './shared/pictures.mjs';

const OUT = 'dist', json = (f) => JSON.parse(read(f, 'utf8')), site = json('data/settings.json'), NAMES = json('data/names.json'), pages = new Map();
const put = (f, s) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), s); };
const add = (path, html) => { if (pages.has(path)) throw new Error(`Два раза один адрес: /${path}/ (${pages.get(path)})`); pages.set(path, html.length); put(join(path, 'index.html'), html); };
const mark = createHash('sha256'), stamp = (d) => { for (const f of readdirSync(d).sort()) { const p = join(d, f); if (statSync(p).isDirectory()) stamp(p); else if (/\.(m?js|css|json)$/.test(f)) mark.update(read(p)); } };
['shared', 'home', 'project', 'blog', 'about', 'data'].forEach(stamp);
version.q = '?v=' + mark.digest('hex').slice(0, 8);
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);

// записи блога: все файлы из data/blog, в том числе новые из формы
const B = []; (function walk(d) { for (const f of readdirSync(d).sort()) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.json')) B.push(...[json(p)].flat()); } })('data/blog');
// запись с одним адресом в двух годах: дату в таблице перенесли, а файл старого года остался. Остаётся та, что в более полном файле, сайт из-за этого не стоит
const year = (p) => p.date.slice(0, 4), many = {}, one = new Map(); B.forEach((p) => { many[year(p)] = (many[year(p)] || 0) + 1; });
B.forEach((p) => { const q = one.get(p.path); if (q) console.warn(`Два раза один адрес: /${p.path}/ (${q.date} и ${p.date})`); if (!q || many[year(p)] > many[year(q)]) one.set(p.path, p); });
const posts = [...one.values()].filter((p) => p.show !== false).map((p, n) => [p, n]).sort(([a, x], [b, z]) => (a.date < b.date ? -1 : a.date > b.date ? 1 : x - z)).map(([p]) => p);
const now = Math.max(new Date().getFullYear(), +posts.at(-1).date.slice(0, 4));

// проекты: строка в data/projects.json и, если есть, папка projects/<папка>
const texts = json('data/texts.json'), media = json('data/media.json'), visits = existsSync('data/visits.json') ? json('data/visits.json') : {};
const there = (f, who) => existsSync(f) || (console.warn(`Нет картинки ${f} (${who}), страница выйдет без неё`), false);
const span = (a, b, L) => { const y = a.slice(0, 4), z = b.slice(0, 4); return b === 'now' ? `${W.since[L]} ${y}` : z && z !== y ? `${y}–${z}` : y; };
const last = (p) => p.end === 'now' ? '9999' : ((d) => d.length === 4 ? d + '-12' : d.slice(0, 7))(p.end || p.start);
// у проекта может быть несколько своих страниц: projects/<папка>/pages.json, имя файла и его адреса на трёх языках
const subpages = (d) => existsSync(`${d}/pages.json`) ? Object.fromEntries(Object.entries(json(`${d}/pages.json`)).map(([k, a]) => [k, LANGS.map((l) => a[l])])) : {};
const P = json('data/projects.json').filter((p) => p.show).map((p) => { const d = `projects/${p.slug}`; return { ...p, others: visits[p.slug] || null, last: last(p), at: p.start.length === 4 ? p.start + '-12-15' : p.start, years: LANGS.map((_, L) => span(p.start, p.end, L)), text: texts[p.slug], media: (media[p.slug] || []).filter((m) => m.kind === 'video' || there(m.src, p.slug)).map((m) => ({ ...m, file: m.src })), cover: existsSync(`${d}/cover.jpg`) ? `${d}/cover.jpg` : 'shared/icon.svg', own: existsSync(`${d}/index.html`), sub: subpages(d), elsewhere: !texts[p.slug] && !existsSync(`${d}/index.html`) }; });
// ширина круга: «Резонанс мой» из таблицы, а пока он пуст, объём страницы (текст и фотографии), как в блоге
const bulk = (p) => (p.text?.ru?.text.length || 0) + 350 * p.media.length, most = Math.max(...P.map(bulk));
P.forEach((p) => { p.size = p.mine || (p.elsewhere || p.own ? 8 : Math.round(20 * (1.5 + 8.5 * Math.sqrt(bulk(p) / most))) / 20); });
P.sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) * (site.order === 'old' ? -1 : 1) || (b.mine || 0) - (a.mine || 0) || a.n - b.n);

for (const L of [0, 1, 2]) {
  add(HOME[L], home(P, L, site, now));
  add(ABOUT[L], about(json('data/about.json'), L, site, posts.find((p) => p.path === site.keyPost)?.path));
  P.forEach((p, i) => add(p.path[L], p.own ? own(p, i, L) : project(p, i, P, L, site, now)));
  P.forEach((p, i) => { for (const [k, a] of Object.entries(p.sub)) if (a[L]) add(a[L], own(p, i, L, k, a)); });
}
// имена людей на трёх языках, по порядку ru, lv, en. Написания проверил Денис, источник: лист «Имена» в таблице задач
// своя страница проекта: любой html, что можно в нём писать, перечислено в README
function own(p, i, L, file = 'index', at = p.path) {
  const l = LANGS[L], f = `projects/${p.slug}/${file}.html`, root = rootOf(at[L]), words = `projects/${p.slug}/data/${l}.json`, D = existsSync(words) ? json(words) : null;
  const V = { lang: l, root, v: version.q, here: `${root}projects/${p.slug}/`, home: go(root, HOME[L]), site: site.url, me: esc(W.me[L]), title: esc(p.name[L]), about: esc(p.about[L]), years: p.years[L], genre: esc(p.genre[L]), post: esc(site.counter || ''), header: header({ L, root, cur: 'projects' }), anchor: anchor({ L, root, paths: at, up: file !== 'index' && at.every(Boolean) && { path: p.path[L], name: p.name[L] } }), text: text(p.text?.[l]?.text || ''), robots: site.noindex ? '<meta name="robots" content="noindex">' : '', json: JSON.stringify(D).replace(/</g, '\\u003c'),
    alternate: links(site, at[L], at.filter(Boolean).length > 1 ? at : []), data: JSON.stringify({ slug: p.slug, lang: l, name: p.name[L], media: p.media, prev: P[i - 1] && go(root, P[i - 1].path[L]), next: P[i + 1] && go(root, P[i + 1].path[L]), paths: at.map((x) => x && go(root, x)) }).replace(/</g, '\\u003c') };
  const F = { anchor: (k) => k === 'low' ? low({ L, root }) : undefined, to: (k, x = l) => { const a = k === 'index' ? p.path : p.sub[k] || P.find((q) => q.slug === k)?.path, u = a?.[LANGS.indexOf(x)]; return u && go(root, u); }, say: (k) => D ? esc(D.pages?.[k] || '') : undefined, name: (k) => NAMES[k] && esc(NAMES[k][L]), here: (x) => x === l ? ' aria-current="page"' : '',
    // {{par:0}} абзацы текста из таблицы, какие вместе, записано в data/<язык>.json, поле pars. {{pic:имя}} фотография из photos/, подпись из поля photos. {{pic:имя:now}} грузится сразу, для первого экрана
    par: (k) => paragraphs((D?.pars?.[k] || [k]).map((n) => (p.text?.[l]?.text || '').split(/\n\s*\n/)[n] || '').join('\n\n')),
    // {{cult:0}} наклейка и история из data/<язык>.json, поле cultures
    cult: (k) => { const [n, t, tea] = D.cultures[k]; return `<span class="tag">${esc(n)}</span><p>${text(t)}<small>${esc(tea)}</small></p>`; },
    // {{tale:story}} рассказ из data/<язык>.json, поле story, по абзацам. [слово|картинка] ставит вместо слова картинку из photos/, само слово остаётся в alt
    tale: (k) => D[k].map((s) => `<p>${text(s).replace(/\[([^\]|]+)\|([\w-]+)\]([.,!…»”]*)/g, (m, w, n, z) => `<span class="nb"><img src="${root}projects/${p.slug}/photos/${n}.webp" width="920" height="451" alt="${w}">${z}</span>`)}</p>`).join('\n'),
    pic: (k, now) => { const s = `projects/${p.slug}/photos/${k}.jpg`, z = there(s, p.slug) && size(s), alt = D?.photos?.[k]; if (alt === undefined) throw new Error(`${f}: нет подписи к ${k}`); return z ? `<a class="ph" href="${root}${s}" style="--r:${(z[0] / z[1]).toFixed(4)}">${img(root, s, alt, `(max-width: 999px) 86vw, 45vw`, !now).replace('<img ', now ? '<img fetchpriority="high" ' : '<img decoding="async" ')}</a>` : ''; } };
  const html = read(f, 'utf8').replace(/\{\{([\w-]+)((?::[\w.-]+)*)\}\}/g, (m, k, a) => { const r = a ? F[k]?.(...a.slice(1).split(':')) : V[k]; if (r === undefined) throw new Error(`${f}: не знаю ${m}`); return r; });
  // счётчик стоит на всех страницах проекта, у которых есть три языка, вход с выбором языка не считается
  return html.replace('</body>', () => (at.every(Boolean) ? counter(site, root, p.slug, [p.path, ...Object.values(p.sub).filter((a) => a.every(Boolean))].flat()) : '') + analytics(site, root) + '</body>');
}

posts.forEach((p) => { if (p.pics) { const f = p.pics.map((x) => 'media/' + x).filter((x) => there(x, p.path)); if (f.length) p.files = f; } });
// один и тот же тег с большой и с маленькой буквы это один тег, пишется так, как в первый раз
const tags = {}; posts.forEach((p) => { if (p.tags) p.tags = [...new Set(p.tags.map((x) => tags[x.toLowerCase()] = tags[x.toLowerCase()] || x))]; });
posts.forEach((p, i) => add(p.path, post(posts, i, site)));
add('blog', post(posts, posts.length - 1, site, true));
for (const l of ['ru', 'lv']) put(`${l}/blog/index.html`, `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../../blog/"><meta name="robots" content="noindex"><a href="../../blog/">Blog</a>`);
put('blog/index.json', JSON.stringify(posts.map((p) => [p.path, p.date, p.title, plain(p.text).length, ...(p.tags || p.music ? [p.tags || [], p.music || ''] : [])])));
put('blog/texts.json', JSON.stringify(posts.map((p) => plain([p.text, ...(p.cap || [])].join('\n')))));
put('blog/words.js', words());

// адреса, которые уже напечатаны или разошлись по ссылкам, а страница переехала: data/moved.json, откуда и куда
for (const [from, to] of Object.entries(json('data/moved.json'))) {
  if (pages.has(from) || !pages.has(to)) throw new Error(`data/moved.json: /${from} → /${to}/, такого перехода не сделать`);
  const u = `${rootOf(from.endsWith('.html') ? '' : from)}${to}/`;
  put(from.endsWith('.html') ? from : `${from}/index.html`, `<!doctype html><html lang="${to.slice(0, 2)}"><meta charset="utf-8"><title>${site.url.replace(/^https?:\/\//, '')}</title><link rel="canonical" href="${site.url}/${to}/"><meta http-equiv="refresh" content="0;url=${u}"><script>location.replace('${u}')</script><a href="${u}">${site.url}/${to}/</a>`);
}

// файлы как есть
const files = (d, ok = () => true) => existsSync(d) && cpSync(d, join(OUT, d), { recursive: true, filter: (f) => statSync(f).isDirectory() || ok(f) });
files('shared', (f) => !f.endsWith('.mjs')); files('media', (f) => !f.endsWith('.json')); if (existsSync(SMALL)) cpSync(SMALL, join(OUT, 'small'), { recursive: true }); files('about/img'); files('projects', (f) => !/projects\/[^/]+\/([^/]+\.(html|mjs|md)|pages\.json|data(\/.*)?)$/.test(f.replace(/\\/g, '/')));
for (const f of ['home/home.js', 'about/about.js', 'blog/blog.js']) put(f, read(f));
put('.nojekyll', '');
put('404.html', `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>404</title><link rel="stylesheet" href="/shared/fonts/onest.css"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;background:#0b1315;color:#e7eeec;font:18px/1.55 Onest,Arial,sans-serif}a{color:inherit}</style><body><p>This page does not exist. Šādas lapas nav. Такой страницы нет.</p><p><a id="h" href="/">deviniska.com</a></p><script>// записи раньше открывались и по адресам /ru/… и /lv/…: блог теперь один
var m=location.pathname.match(/^(.*?)\\/(ru|lv)\\/([^/]+)\\/?$/),b=location.hostname.endsWith('github.io')?'/'+location.pathname.split('/')[1]+'/':'/';document.getElementById('h').href=b;if(m){var u=m[1]+'/'+m[3]+'/';fetch(u,{method:'HEAD'}).then(function(r){if(r.ok)location.replace(u)})}
// записи были дважды, осталось по одной
if(/\\/bez-zagolovka-23-7-2014\\/?$/.test(location.pathname))location.replace(b+'znayu/')
if(/\\/2007-06-16-ya-bryus-uillis\\/?$/.test(location.pathname))location.replace(b+'03-03-2007/')</script></body></html>`);
put('robots.txt', site.noindex ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
if (!site.noindex) put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages.keys()].map((p) => `<url><loc>${site.url}/${p ? p + '/' : ''}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Готово: страниц ${pages.size}, проектов ${P.length}, записей ${posts.length}`);
