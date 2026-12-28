// Простая общая страница проекта. Работает, пока у проекта нет своей: projects/<папка>/index.html
import { W } from '../shared/words.mjs';
import { page, header, langbar, text, esc, paragraphs, rootOf, go, HOME } from '../shared/layout.mjs';
import { panel, fieldData } from '../home/home.mjs';

export const LEFT = '<svg width="10" height="18" viewBox="0 0 10 18" aria-hidden="true"><path d="M9 1L1 9l8 8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
export const RIGHT = '<svg width="10" height="18" viewBox="0 0 10 18" aria-hidden="true"><path d="M1 1l8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const cap = (m, L) => m.cap[L] ? `<figcaption>${text(m.cap[L])}</figcaption>` : '';
const video = (m, L, p) => `<figure><a class="yt" data-id="${esc(m.src)}" href="https://www.youtube.com/watch?v=${esc(m.src)}" aria-label="${W.play[L]}: ${esc(p.name[L])}"><img src="https://i.ytimg.com/vi/${esc(m.src)}/hqdefault.jpg" alt="" loading="lazy"><i></i></a>${cap(m, L)}</figure>`;
const photo = (m, L, p, root, cls = '') => `<figure${cls ? ` class="${cls}"` : ''}><img src="${/^https?:/.test(m.file) ? m.file : root + m.file}" alt="${esc(m.cap[L] || p.name[L])}"${cls ? '' : ' loading="lazy"'}>${cap(m, L)}</figure>`;
const label = (u) => { const h = new URL(u).hostname.replace(/^www\./, ''); return /\.pdf$/i.test(u) ? 'PDF: ' + decodeURIComponent(u.split('/').pop()).replace(/-[A-Za-z0-9]{16}(?=\.pdf)/, '') : h; };

export function project(p, i, P, L, site, now) {
  const root = rootOf(p.path[L]), langs = (cls) => langbar({ L, root, paths: p.path, cls }), lang = ['ru', 'lv', 'en'][L];
  const M = p.media.filter((m) => !m.langs.length || m.langs.includes(lang)), first = M[0], rest = M.slice(1), videos = rest.filter((m) => m.kind === 'video'), pics = rest.filter((m) => m.kind === 'photo');
  const t = p.text?.[lang] || { text: '', links: [] }, prev = P[i - 1], next = P[i + 1];
  const nav = (q, w, a, b) => q ? `<a href="${go(root, q.path[L])}" title="${esc(q.name[L])}">${a}<span>${w}</span>${b}</a>` : `<a class="off" aria-hidden="true">${a}<span>${w}</span>${b}</a>`;
  const body = `<article class="art">
<p class="dt">${text(p.genre[L])}, ${p.years[L]}</p>
<h1>${text(p.name[L])}</h1>
${first ? (first.kind === 'video' ? video(first, L, p) : photo(first, L, p, root, 'ph')) : `<figure class="ph"><img src="${root}${p.cover}" alt=""></figure>`}
<div class="body">
${t.text ? paragraphs(t.text) : `<p>${text(p.about[L])}</p>`}
</div>
${p.elsewhere ? `<p><a href="${site.url}/${p.path[L]}">${W.soon[L]}</a></p>` : ''}${videos.map((m) => video(m, L, p)).join('\n')}
${pics.length ? `<div class="pics">\n${pics.map((m) => photo(m, L, p, root)).join('\n')}\n</div>` : ''}
${t.links.length ? `<h2 class="vh">${W.links[L]}</h2><ul class="lk">${t.links.map((u) => `<li><a href="${esc(u)}">${esc(label(u))}</a></li>`).join('')}</ul>` : ''}
</article>`;
  return page({ L, root, site, cls: 'read', title: p.name[L], desc: p.about[L], image: `${site.url}/${p.cover}`, paths: p.path, data: fieldData(P, L, root, p.slug, now), scripts: ['shared/water.js', 'shared/field.js', 'home/home.js'], body: `<div class="sp">
<section class="pn" aria-label="${W.allProjects[L]}">
${header({ L, root, cur: 'projects' })}
${panel(P, L, p.slug)}
</section>
<main class="sh">
<div class="bk"><a href="${go(root, HOME[L])}">${LEFT}<span>${W.allProjects[L]}</span></a><span class="ps">${i + 1} ${W.of[L]} ${P.length}</span></div>
${langs('l1')}
<nav class="bar nav">${nav(prev, W.prev[L], LEFT, '')}<span class="ps">${i + 1} ${W.of[L]} ${P.length}</span>${nav(next, W.next[L], '', RIGHT)}</nav>
${body}
</main>
</div>` });
}
