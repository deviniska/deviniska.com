import { W } from '../shared/words.mjs';
import { page, header, langbar, text, esc, rootOf, go, ABOUT, person } from '../shared/layout.mjs';
// эти слова в первой фразе ведут на запись «Чувак в лодке», ключевую для сайта
const KEY = ['чуваки в лодке', 'čaļi laivā', 'dudes in a boat'];
const ALT = ['Денис Эвин на пляже: свитер натянут на лицо, поверх него круглые очки', 'Deniss Evins sašķiebtās apaļās tumšās brillēs, aiz viņa portrets rāmī', 'Denis Evin: half a pair of glasses, the other eye is covered with two strips of tape'];

export function about(A, L, site, boat) {
  const path = ABOUT[L], root = rootOf(path), langs = (cls) => langbar({ L, root, paths: ABOUT, cls }), T = A[['ru', 'lv', 'en'][L]];
  const lead = text(T[0]).replace(KEY[L], (k) => boat ? `<a href="${go(root, boat)}">${k}</a>` : k);
  return page({ L, root, site, cls: 'about', title: W.about[L], desc: `${W.me[L]} (${W.names[L]}): ${W.who[L]}. ${W.city[L]}.`, ld: { '@type': 'ProfilePage', url: `${site.url}/${path}/`, inLanguage: ['ru', 'lv', 'en'][L], mainEntity: person(site, L) }, image: `${site.url}/about/img/${['ru', 'lv', 'en'][L]}.jpg`, paths: ABOUT, scripts: ['shared/water.js', 'about/about.js'], body: `<div class="sp">
<section class="pn">
${header({ L, root, cur: 'about', langs: langs('l2') })}
<div class="mx"><img src="${root}about/img/${['ru', 'lv', 'en'][L]}.jpg" alt="${ALT[L]}" width="900" height="900"></div>
</section>
<main class="sh">
<h1 class="vh">${W.about[L]}</h1>
${langs('l1')}
<article>
<p class="ld">${lead}</p>
${T.slice(1).map((p) => `<p>${text(p)}</p>`).join('\n')}
</article>
${site.analytics ? `<button type="button" class="again" data-ask hidden>${W.askAgain[L]}</button>` : ''}
</main>
</div>` });
}
