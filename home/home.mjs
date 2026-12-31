// Главная: круги и плитки. Список приходит готовым, здесь про отдельные проекты ничего нет
import { W, LANGS } from '../shared/words.mjs';
import { page, header, langbar, text, esc, rootOf, go, HOME, person } from '../shared/layout.mjs';

export const fieldData = (P, L, root, cur, now) => {
  const S = [...P].sort((a, b) => a.n - b.n);
  return { map: W.mapProjects[L], from: Math.min(...S.map((p) => +p.start.slice(0, 4))), to: now, cur: S.findIndex((p) => p.slug === cur), first: S.indexOf(P[0]),
    items: S.map((p) => ({ id: p.slug, at: p.at, size: p.size, others: p.others, years: p.years[L], name: p.name[L], about: p.about[L], href: go(root, p.path[L]) })) };
};
export const panel = (P, L, cur) => `<div class="fl"></div>
<div class="gd"><p class="ms">${cur ? W.doPage[L] : W.doHome[L]}</p><p class="tc">${cur ? W.tapPage[L] : W.tapHome[L]}</p></div>`;

const sign = (p) => { if (!p.mine && !p.others) return ''; const r = 5 + 2.6 * p.size; return `<svg class="sign" viewBox="-130 0 130 130" width="130" height="130" aria-hidden="true"><g fill="none" stroke="#6f9896"><circle r="${r}" stroke-width="2" stroke-opacity=".9"/>${Array.from({ length: p.others || 0 }, (_, i) => `<circle r="${r + 11 * (i + 1)}" stroke-opacity="${Math.max(.12, .7 - .055 * i).toFixed(2)}"/>`).join('')}</g></svg>`; };

export function home(P, L, site, now) {
  const path = HOME[L], root = rootOf(path), langs = (cls) => langbar({ L, root, paths: HOME, cls });
  const tiles = P.map((p, i) => `<a class="tile" data-id="${p.slug}" href="${go(root, p.path[L])}"><span class="im"><img src="${root}${p.cover}" alt="" width="1200" height="675"${i > 3 ? ' loading="lazy"' : ''}><span class="ov"><span>${text(p.about[L])}</span><span class="pr">${W.press[L]}</span></span></span><span class="tx">${sign(p)}<span class="tr"><span class="nm">${text(p.name[L])}</span><span class="y1">${p.years[L]}</span></span><span class="gn">${text(p.genre[L])}<span class="y2">, ${p.years[L]}</span></span><span class="ds">${text(p.about[L])}</span><span class="mr">${W.more[L]}</span></span></a>`).join('\n');
  return page({ L, root, site, cls: 'home', count: '', title: W.titleHome[L], sign: '', desc: W.descHome[L], ld: { '@type': 'WebSite', '@id': `${site.url}/#site`, name: 'deviniska', alternateName: ['deviniska.com', W.me[L]], url: `${site.url}/`, inLanguage: LANGS, author: person(site, L) }, image: `${site.url}/${P[0].cover}`, paths: HOME, data: fieldData(P, L, root, '', now), scripts: ['shared/water.js', 'shared/field.js', 'home/home.js'], body: `<div class="sp">
<section class="pn" aria-label="${W.allProjects[L]}">
${header({ L, root, cur: 'projects', langs: langs('l2') })}
${panel(P, L)}
</section>
<main class="sh">
<h1 class="vh">${W.projects[L]}</h1>
${langs('l1')}
<div class="grid">
${tiles}
</div>
</main>
</div>` });
}
