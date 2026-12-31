import { BLOG, W, LANGS, day } from '../shared/words.mjs';
import { page, header, text, esc, paragraphs, plain, relink, rootOf, go, social, ORDER } from '../shared/layout.mjs';
import { LEFT, RIGHT } from '../project/page.mjs';
import { img, player, box, size } from '../shared/pictures.mjs';
import { readFileSync, existsSync } from 'node:fs';
// описания снимков для тех, кто слушает страницу: имя файла → что на снимке
const ALT = existsSync('media/alt.json') ? JSON.parse(readFileSync('media/alt.json', 'utf8')) : {};
const t = (k, cls = '') => `<span data-t="${k}"${cls && ` class="${cls}"`}>${BLOG[k][0]}</span>`;
// языки стоят там же, где на всём сайте: RU это оригинал, EN и LV машинный перевод, о нём сказано над текстом
const switcher = (cls) => `<div class="row ${cls}"><div class="lang" role="group" aria-label="${W.langs[0]}">${ORDER.map((l) => { const i = LANGS.indexOf(l); return `<button type="button" data-tr="${i}" lang="${l}" title="${BLOG[i ? 'machine' : 'original'][i]}" aria-pressed="${!i}"><span>${l.toUpperCase()}</span></button>`; }).join('')}</div></div>`;

// В старых записях строки оборваны посреди предложения: склеиваю, абзацы оставляю
export function tidy(s) {
  const rows = s.split('\n').map((x) => x.trim()).filter(Boolean);
  if (rows.length < 2 || s.length / rows.length <= 90) return s;
  return rows.reduce((p, x) => !p ? x : p + (/[\p{L},]$/u.test(p) && /^\p{Ll}/u.test(x) ? ' ' : '\n\n') + x, '');
}

const WIDE = 2.6; // такая панорама листается вбок сама по себе, иначе она станет узкой полоской
// Лента: снимки и ролики одной высоты, каждый в своих пропорциях. --k пропорция снимка, --r самого широкого в ленте, но не шире 16:9: панорама встанет во всю колонку и будет чуть ниже соседей. С роликом --r не меньше 1.6, тогда 16:9 помещается в колонку целиком Листается без скриптов, стрелки, счёт и крупный вид добавляет shared/strip.js
function strip(L) {
  const P = L.filter((x) => x[3]).map(([k]) => k), r = Math.min(16 / 9, Math.max(...P, P.length < L.length ? 1.6 : 0)), n = (x) => +x.toFixed(4);
  const arrow = (cls, key, icon) => `<button type="button" class="ar ${cls}" hidden>${icon}${t(key, 'vh')}</button>`;
  return `<div class="gal"><div class="strip${L.some((x) => x[2]) ? ' cp' : ''}" tabindex="0" style="--r:${n(r)}">${L.map(([k, x, c, b = '']) => `<figure${k > WIDE ? ' class="wd"' : ''} style="--k:${n(k)};${b.replace(/^ style="|"$/g, '')}">${x}${c}</figure>`).join('')}</div>${arrow('pv', 'prevPic', LEFT)}${arrow('nx', 'nextPic', RIGHT)}<p class="cnt" hidden><b>1</b> ${t('of')} ${L.length}</p></div>`;
}

export function article(p, i, root) {
  const F = p.files || [], V = p.video || [], N = F.length + V.length, name = p.title || day(p.date, 0);
  const alt = (f, k) => ALT[f.slice(6)] || p.cap?.[k] || name + (F.length > 1 ? `, ${k + 1}` : ''), cap = (k) => p.cap?.[k] ? `<figcaption>${text(p.cap[k])}</figcaption>` : '', film = (u) => player(u, `${W.play[0]}: ${name}`);
  // один снимок или ролик стоит во всю колонку, несколько собираются в ленту
  const ratio = (f) => { const z = size(f); return z[0] / z[1]; };
  const pics = N > 1 || (F.length && ratio(F[0]) > WIDE) ? strip([...V.map((u) => [16 / 9, film(u), '']), ...F.map((f, k) => [ratio(f), `<button type="button" class="zo">${img(root, f, alt(f, k), ratio(f) > WIDE ? '300vw' : '(max-width: 899px) 90vw, 40vw', V.length + k > 1)}</button>`, cap(k), box(f)])])
    : V.map((u) => `<figure>${film(u)}</figure>`).join('') + F.map((f, k) => `<figure class="ph"${box(f)}><button type="button" class="zo">${img(root, f, alt(f, k), '(max-width: 899px) 92vw, 52vw')}</button>${cap(k)}</figure>`).join('');
  // теги нажимаются и показывают все записи с таким же тегом, музыка просто написана: её находит поиск
  const marks = (p.tags || []).map((x) => `<a class="tag" href="${root}blog/?t=${encodeURIComponent(x)}" data-tag="${esc(x)}">${esc(x)}</a>`).join('') + (p.music ? `<span class="mus"><span class="vh" data-t="music">${BLOG.music[0]}</span><span aria-hidden="true">♪</span> ${esc(p.music)}</span>` : '');
  return `<article class="art" lang="ru" data-i="${i}">
<p class="dt"><time datetime="${p.date}">${day(p.date, 0)}</time>${marks}</p>
<h1>${p.title ? text(p.title) : BLOG.untitled[0]}</h1>
<div class="full">
<p class="nt" hidden></p>
${pics}
<div class="body">
${paragraphs(tidy(p.text))}
</div>
</div>
${Object.entries(p.tr || {}).filter(([, x]) => x.text).map(([l, x]) => `<template data-lang="${l}" data-title="${esc(x.title)}">${paragraphs(tidy(relink(x.text, p.text)))}</template>`).join('\n')}
</article>`;
}

// описание для поиска: до 155 знаков, по целому слову. Длиннее поисковики всё равно обрезают
const brief = (s) => s.length <= 155 ? s : `${s.slice(0, 154).replace(/\s+\S*$/, '')}…`;

export function post(B, i, site, home) {
  const p = B[i], path = home ? 'blog' : p.path, root = rootOf(path), prev = B[i - 1], next = B[i + 1], pos = `${i + 1} ${BLOG.of[0]} ${B.length}`;
  const nav = (q, k, a, b) => `<a data-go="${k}"${q ? ` href="${go(root, q.path)}"` : ' class="off"'}>${a}${t(k)}${b}</a>`;
  return page({ L: 0, root, site, sign: 'deviniska', at: path, cls: home ? 'blog blogHome' : 'blog read', title: home ? BLOG.blog[0] : p.title || day(p.date, 0), desc: brief(plain(tidy(p.text)).replace(/\s+/g, ' ').trim()), image: p.files ? `${site.url}/${p.files[0]}` : '', scripts: ['shared/water.js', 'shared/field.js', 'shared/video.js', 'shared/strip.js', 'blog/words.js', 'blog/blog.js'], body: `<div class="sp">
<section class="pn">
${header({ L: 0, root, cur: 'blog', keys: true, langs: switcher('l2') })}
<form class="fnd" role="search" action="${root}blog/"><svg width="19" height="19" viewBox="0 0 19 19" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12.7 12.7L18 18" stroke="currentColor" stroke-width="1.5"/></svg><input type="search" name="q" autocomplete="off" aria-label="${BLOG.find[0]}" placeholder="${BLOG.find[0]}"><button type="button" class="und" data-do="clear" hidden>${t('clear')}</button></form>
<div class="fl"></div>
<div class="gd"><p>${t('act')}</p></div>
</section>
<main class="sh">
<div class="bk"><a data-do="back" href="${root}blog/">${LEFT}${t('all')}</a>${switcher('l2')}</div>
${switcher('l1')}
<nav class="bar nav">${nav(prev, 'prev', LEFT, '')}<span class="mid"><button type="button" class="up" data-do="up">${t('all')}</button><span class="ps">${pos}</span></span>${nav(next, 'next', '', RIGHT)}</nav>
<div class="bar found" aria-live="polite" hidden><span class="fc"></span><button type="button" class="und" data-do="clear">${t('reset')}</button></div>
${article(p, i, root)}
<div class="ls" hidden></div>
${social(' end')}
</main>
</div>` });
}
export const words = () => `window.BLOG_WORDS=${JSON.stringify(BLOG)};\n`;
