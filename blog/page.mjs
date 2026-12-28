import { BLOG, W, day } from '../shared/words.mjs';
import { page, header, text, esc, paragraphs, plain, relink, rootOf, go, social } from '../shared/layout.mjs';
import { LEFT, RIGHT } from '../project/page.mjs';
import { img, player } from '../shared/pictures.mjs';
import { readFileSync, existsSync } from 'node:fs';
// описания снимков для тех, кто слушает страницу: имя файла → что на снимке
const ALT = existsSync('media/alt.json') ? JSON.parse(readFileSync('media/alt.json', 'utf8')) : {};
const t = (k, cls = '') => `<span data-t="${k}"${cls && ` class="${cls}"`}>${BLOG[k][0]}</span>`;
const switcher = '<div class="trl" role="group">' + social() + '<button type="button" data-tr="0" data-t="original" aria-pressed="true">' + BLOG.original[0] + '</button><span data-t="machine">' + BLOG.machine[0] + '</span><button type="button" data-tr="2" aria-pressed="false">English</button><button type="button" data-tr="1" aria-pressed="false">Latviski</button></div>';

// В старых записях строки оборваны посреди предложения: склеиваю, абзацы оставляю
export function tidy(s) {
  const rows = s.split('\n').map((x) => x.trim()).filter(Boolean);
  if (rows.length < 2 || s.length / rows.length <= 90) return s;
  return rows.reduce((p, x) => !p ? x : p + (/[\p{L},]$/u.test(p) && /^\p{Ll}/u.test(x) ? ' ' : '\n\n') + x, '');
}

export function article(p, i, root) {
  const pics = (p.files || []).map((f, k) => `<figure class="ph">${img(root, f, ALT[f.slice(6)] || p.cap?.[k] || p.title || day(p.date, 0), '(max-width: 819px) 92vw, 44vw', k)}${p.cap?.[k] ? `<figcaption>${text(p.cap[k])}</figcaption>` : ''}</figure>`).join('\n');
  const lead = plain(tidy(p.text)).replace(/\s+/g, ' ').slice(0, 260);
  // теги нажимаются и показывают все записи с таким же тегом, музыка просто написана: её находит поиск
  const marks = (p.tags || []).map((x) => `<a class="tag" href="${root}blog/?t=${encodeURIComponent(x)}" data-tag="${esc(x)}">${esc(x)}</a>`).join('') + (p.music ? `<span class="mus"><span class="vh" data-t="music">${BLOG.music[0]}</span><span aria-hidden="true">♪</span> ${esc(p.music)}</span>` : '');
  return `<article class="art" lang="ru" data-i="${i}">
<p class="dt"><time datetime="${p.date}">${day(p.date, 0)}</time>${marks}</p>
<h1>${p.title ? text(p.title) : BLOG.untitled[0]}</h1>
<p class="lead">${text(lead)}</p>
<div class="btns"><a href="${go(root, p.path)}">${t('read')}</a></div>
<div class="full">
<p class="nt" hidden></p>
${(p.video || []).map((u) => `<figure>${player(u, `${W.play[0]}: ${p.title || day(p.date, 0)}`)}</figure>`).join('\n')}${pics}
<div class="body">
${paragraphs(tidy(p.text))}
</div>
</div>
${Object.entries(p.tr || {}).filter(([, x]) => x.text).map(([l, x]) => `<template data-lang="${l}" data-title="${esc(x.title)}">${paragraphs(tidy(relink(x.text, p.text)))}</template>`).join('\n')}
</article>`;
}

export function post(B, i, site, home) {
  const p = B[i], path = home ? 'blog' : p.path, root = rootOf(path), prev = B[i - 1], next = B[i + 1], pos = `${i + 1} ${BLOG.of[0]} ${B.length}`;
  const nav = (q, k, a, b) => `<a data-go="${k}"${q ? ` href="${go(root, q.path)}"` : ' class="off"'}>${a}${t(k)}${b}</a>`;
  return page({ L: 0, root, site, at: path, cls: home ? 'blog blogHome' : 'blog read', title: home ? BLOG.blog[0] : p.title || day(p.date, 0), desc: plain(tidy(p.text)).replace(/\s+/g, ' ').slice(0, 180), image: p.files ? `${site.url}/${p.files[0]}` : '', scripts: ['shared/water.js', 'shared/field.js', 'shared/video.js', 'blog/words.js', 'blog/blog.js'], body: `<div class="sp">
<section class="pn">
${header({ L: 0, root, cur: 'blog', keys: true })}
${switcher}
<form class="fnd" role="search" action="${root}blog/"><svg width="19" height="19" viewBox="0 0 19 19" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12.7 12.7L18 18" stroke="currentColor" stroke-width="1.5"/></svg><input type="search" name="q" autocomplete="off" aria-label="${BLOG.find[0]}" placeholder="${BLOG.find[0]}"><button type="button" class="und" data-do="clear" hidden>${t('clear')}</button></form>
<div class="fl"></div>
<div class="gd"><p>${t('act')}</p></div>
<div class="pnbar"><button type="button" data-go="prev">${LEFT}${t('prev')}</button><span class="ps">${pos}</span><button type="button" data-go="next">${t('next')}${RIGHT}</button></div>
</section>
<main class="sh">
<div class="bk"><a data-do="back" href="${root}blog/">${LEFT}${t('all')}</a><span class="ps">${pos}</span></div>
${switcher}
<nav class="bar nav">${nav(prev, 'prev', LEFT, '')}<span class="ps">${pos}</span>${nav(next, 'next', '', RIGHT)}</nav>
<div class="bar found" aria-live="polite" hidden><span class="fc"></span><button type="button" class="und" data-do="clear">${t('reset')}</button></div>
${article(p, i, root)}
<div class="ls" hidden></div>
${social(' end')}
</main>
</div>` });
}
export const words = () => `window.BLOG_WORDS=${JSON.stringify(BLOG)};\n`;
