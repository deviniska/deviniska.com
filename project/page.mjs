// Простая общая страница проекта. Работает, пока у проекта нет своей: projects/<папка>/index.html
import { W } from '../shared/words.mjs';
import { page, header, langbar, social, text, esc, paragraphs, rootOf, go, HOME } from '../shared/layout.mjs';
import { panel, fieldData } from '../home/home.mjs';
import { img, player, box } from '../shared/pictures.mjs';

export const LEFT = '<svg width="10" height="18" viewBox="0 0 10 18" aria-hidden="true"><path d="M9 1L1 9l8 8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
export const RIGHT = '<svg width="10" height="18" viewBox="0 0 10 18" aria-hidden="true"><path d="M1 1l8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const cap = (m, L) => m.cap[L] ? `<figcaption>${text(m.cap[L])}</figcaption>` : '';
const video = (m, L, p) => `<figure>${player(/^[\w-]{11}$/.test(m.src) ? 'https://youtu.be/' + m.src : m.src, `${W.play[L]}: ${p.name[L]}`)}${cap(m, L)}</figure>`;
const photo = (m, L, p, root, cls = '') => `<figure${cls ? ` class="${cls}"${box(m.src)}` : ''}>${img(root, m.src, m.cap[L] || p.name[L], cls ? '(max-width: 899px) 92vw, 52vw' : '(max-width: 899px) 92vw, 28vw', !cls)}${cap(m, L)}</figure>`;
const label = (u) => /\.pdf$/i.test(u) ? 'PDF: ' + decodeURIComponent(u.split('/').pop()) : new URL(u).hostname.replace(/^www\./, '');

export function project(p, i, P, L, site, now) {
  const root = rootOf(p.path[L]), langs = (cls) => langbar({ L, root, paths: p.path, cls }), lang = ['ru', 'lv', 'en'][L];
  const M = p.media.filter((m) => !m.langs.length || m.langs.includes(lang)), first = M[0], rest = M.slice(1), videos = rest.filter((m) => m.kind === 'video'), pics = rest.filter((m) => m.kind === 'photo');
  const t = p.text?.[lang] || { text: '', links: [] }, prev = P[i - 1], next = P[i + 1];
  const nav = (q, w, a, b) => q ? `<a href="${go(root, q.path[L])}" title="${esc(q.name[L])}">${a}<span>${w}</span>${b}</a>` : `<a class="off" aria-hidden="true">${a}<span>${w}</span>${b}</a>`;
  const body = `<article class="art">
<p class="dt">${text(p.genre[L])}, ${p.years[L]}</p>
<h1>${text(p.name[L])}</h1>
${first ? (first.kind === 'video' ? video(first, L, p) : photo(first, L, p, root, 'ph')) : `<figure class="ph"${box(p.cover)}><img src="${root}${p.cover}" alt=""></figure>`}
<div class="body">
${t.text ? paragraphs(t.text) : `<p>${text(p.about[L])}</p>`}
</div>
${p.elsewhere ? `<p><a href="${site.url}/${p.path[L]}">${W.soon[L]}</a></p>` : ''}${videos.map((m) => video(m, L, p)).join('\n')}
${pics.length ? `<div class="pics">\n${pics.map((m) => photo(m, L, p, root)).join('\n')}\n</div>` : ''}
${t.links.length ? `<h2 class="vh">${W.links[L]}</h2><ul class="lk">${t.links.map((u) => `<li><a href="${/^https?:/.test(u) ? '' : root}${esc(u)}">${esc(label(u))}</a></li>`).join('')}</ul>` : ''}
</article>`;
  return page({ L, root, site, cls: 'read', title: p.name[L], desc: p.about[L], image: `${site.url}/${p.cover}`, paths: p.path, data: fieldData(P, L, root, p.slug, now), count: p.slug, scripts: ['shared/water.js', 'shared/field.js', 'shared/video.js', 'home/home.js'], body: `<div class="sp">
<section class="pn" aria-label="${W.allProjects[L]}">
${header({ L, root, cur: 'projects' })}
${panel(P, L, p.slug)}
</section>
<main class="sh">
<div class="bk"><a href="${go(root, HOME[L])}">${LEFT}<span>${W.allProjects[L]}</span></a>${langs('l2')}</div>
${langs('l1')}
<nav class="bar nav">${nav(prev, W.prev[L], LEFT, '')}<span class="mid"><a class="up" href="${go(root, HOME[L])}">${W.allProjects[L]}</a><span class="ps">${i + 1} ${W.of[L]} ${P.length}</span></span>${nav(next, W.next[L], '', RIGHT)}</nav>
${body}
${social(' end')}
</main>
</div>` });
}
