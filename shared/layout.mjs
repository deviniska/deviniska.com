import { W, LANGS } from './words.mjs';
// номер версии в адресе стилей и скриптов: браузер не смешает новую страницу со старыми файлами из кэша
export const version = { q: '' };
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const text = (s) => esc(s).replace(/ — /g, '\u00a0— ');
// Ссылки в тексте: [слова](https://адрес) или просто адрес. Пробел между скобками прощается: его может вставить переводчик
const MARK = /\[([^[\]\n]+)\] ?\( ?((?:https?:\/\/|mailto:)?[^\s()<>"]+\.(?:[^\s()<>"]|\([^\s()<>"]*\))+) ?\)/g, URLS = /https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]]/g;
const to = (u) => /^(https?:\/\/|mailto:)/.test(u) ? u : 'https://' + u;
const bare = (s) => { let out = '', at = 0; for (const m of s.matchAll(URLS)) { out += text(s.slice(at, m.index)) + `<a href="${esc(m[0])}">${esc(m[0])}</a>`; at = m.index + m[0].length; } return out + text(s.slice(at)); };
export const linked = (s) => { let out = '', at = 0; for (const m of s.matchAll(MARK)) { out += bare(s.slice(at, m.index)) + `<a href="${esc(to(m[2]))}">${text(m[1].trim())}</a>`; at = m.index + m[0].length; } return out + bare(s.slice(at)); };
// тот же текст без скобок и адресов: для начала записи, поиска и поисковиков
export const plain = (s) => s.replace(MARK, '$1');
// в переводе адреса ставятся из оригинала: машинный переводчик может их испортить
const LOOSE = /\[([^[\]\n]+)\]\s*\(\s*(?:https?:|mailto:|[^\s()]+\.)[^()\n]*(?:\([^()\n]*\)[^()\n]*)*\)/gi;
export const relink = (s, from) => { const a = [...from.matchAll(MARK)], b = [...s.matchAll(LOOSE)]; let k = 0; return a.length && a.length === b.length ? s.replace(LOOSE, (m, w) => `[${w}](${a[k++][2]})`) : s; };
export const paragraphs = (s) => s.split(/\n\s*\n/).filter((x) => x.trim()).map((p) => `<p>${linked(p.trim()).replace(/\n/g, '<br>')}</p>`).join('\n');
// Ссылки относительные: сайт одинаково работает на github.io, на своём домене и на малинке
export const rootOf = (path) => '../'.repeat(path ? path.split('/').length : 0) || './';
export const go = (root, path) => root + (path ? path + '/' : '');
export const HOME = ['ru', 'lv', '']; export const ABOUT = ['ru/about', 'lv/about', 'about'];

// страницы Дениса в сетях: две буквы слева в шапке, на телефоне ещё и под записью, где шапки нет
export const SOCIAL = { fb: ['Facebook', 'https://www.facebook.com/violet.evin'], ig: ['Instagram', 'https://www.instagram.com/violet.evin'] };
// другие его страницы: только для поисковиков, на сайте их не видно
export const PROFILES = ['https://www.instagram.com/evin.nichego/', 'https://www.linkedin.com/in/denis-evin-6647571b/', 'https://www.youtube.com/channel/UC8bzdEEHuheaqODzE-OFz0Q', 'https://follow.art/card/deviniska'];
export const social = (cls = '') => `<div class="soc${cls}">${Object.entries(SOCIAL).map(([k, [n, u]]) => `<a href="${u}" rel="me" title="${n}" aria-label="${n}">${k}</a>`).join('')}</div>`;

export function header({ L, root, cur, langs = '', keys = false }) {
  const a = (k, path, w) => `<a href="${go(root, path)}"${cur === k ? ' aria-current="page"' : ''}${keys ? ` data-t="${k}"` : ''}>${W[w][L]}</a>`;
  return `<header class="hd">${social()}<nav class="hv" aria-label="${W.menu[L]}">${a('projects', HOME[L], 'projects')}${a('blog', 'blog', 'blog')}${a('about', ABOUT[L], 'about')}</nav>${langs}</header>`;
}
// языки справа в верхней строке листа. Порядок один на весь сайт: EN, LV, RU
export const ORDER = ['en', 'lv', 'ru'];
const langs = (L, root, paths) => `<div class="lang" role="group" aria-label="${W.langs[L]}">${ORDER.map((l) => { const i = LANGS.indexOf(l); return `<a href="${go(root, paths[i])}" lang="${l}" hreflang="${l}"${i === L ? ' aria-current="true"' : ''}><span>${l.toUpperCase()}</span></a>`; }).join('')}</div>`;
export const langbar = ({ L, root, paths, cls }) => `<div class="row ${cls}">${langs(L, root, paths)}</div>`;
// то же на своих страницах проектов: слева возврат, справа языки. Место задаёт shared/anchor.css, up это первая страница проекта, если мы внутри него
const back = (L, root) => `<a class="back" href="${go(root, HOME[L])}"><i aria-hidden="true">←</i>deviniska.com</a>`;
// в самом низу страницы проекта возврат стоит ещё раз
export const low = ({ L, root }) => `<div class="anchor low"><div class="out">${back(L, root)}</div></div>`;
export const anchor = ({ L, root, paths, up }) => `<div class="anchor"><div class="out">${back(L, root)}${up ? `<a class="up" href="${go(root, up.path)}">${esc(up.name)}</a>` : ''}</div>${paths.every(Boolean) ? langs(L, root, paths) : ''}</div>`;

// счётчик посещений: адрес стоит в data/settings.json, пока его нет, на странице ничего не появляется
export const counter = (site, root, slug, paths = []) => site.counter ? `<script src="${root}shared/count.js${version.q}" data-to="${esc(site.counter)}"${slug ? ` data-slug="${slug}" data-pages="${paths.map((p) => go(root, p)).join(' ')}"` : ''} defer></script>\n` : '';

// Google Analytics с вопросом посетителю: shared/analytics.js. Нет номера в data/settings.json, нет и вопроса
export const analytics = (site, root) => site.analytics ? `<script src="${root}shared/analytics.js${version.q}" data-id="${esc(site.analytics)}" data-words="${esc(JSON.stringify(Object.fromEntries(LANGS.map((l, i) => [l, W.ask[i]]))))}" defer></script>\n` : '';

// главный адрес страницы и её другие языки, для поисковиков
export const links = (site, at, paths) => [`<link rel="canonical" href="${site.url}/${at ? at + '/' : ''}">`, ...(paths || []).map((p, i) => p === undefined ? '' : `<link rel="alternate" hreflang="${LANGS[i]}" href="${site.url}/${p ? p + '/' : ''}">`)].filter(Boolean).join('\n') + '\n';

// кто автор сайта, для поисковиков и AI: на главной и в «Об авторе». Только имена и его страницы: чем он занимается, добавить сюда вместе с CV, когда это будет написано на самой странице. На страницах GRMZK этого нет: в самом проекте лишних отсылок к автору не ставим
export const person = (site, L) => ({ '@type': 'Person', '@id': `${site.url}/#denis`, name: W.me[L], alternateName: W.names[L].split(', '), url: `${site.url}/${go('', ABOUT[L])}`, image: `${site.url}/about/img/${LANGS[L]}.jpg`, sameAs: [...Object.values(SOCIAL).map(([, u]) => u), ...PROFILES] });

export function page({ L, root, title, desc, image, paths, at = paths[L], body, cls, scripts = [], site, data, count, sign = W.me[L], ld }) {
  const full = title ? sign ? `${title} | ${sign}` : title : sign;
  return `<!doctype html>
<html lang="${LANGS[L]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${site.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
${image ? `<meta property="og:image" content="${esc(image)}">\n` : ''}${links(site, at, paths)}<link rel="icon" href="${root}shared/icon.svg" type="image/svg+xml">
${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...ld }).replace(/</g, '\\u003c')}</script>\n` : ''}<link rel="preload" href="${root}shared/fonts/onest-${L ? 'latin' : 'cyrillic'}-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}shared/fonts/onest.css${version.q}"><link rel="stylesheet" href="${root}shared/anchor.css${version.q}"><link rel="stylesheet" href="${root}shared/site.css${version.q}">
</head>
<body class="${cls}" data-root="${root}" data-v="${version.q}">
${body}
${data ? `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n` : ''}${scripts.map((s) => `<script src="${root}${s}${version.q}" defer></script>`).join('\n')}
${count === undefined ? '' : counter(site, root, count, paths)}${analytics(site, root)}</body>
</html>
`;
}
