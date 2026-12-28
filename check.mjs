// Проверка перед выкладкой: каждая внутренняя ссылка и каждый файл на месте. Если нет, новая версия не выкладывается.
import { readFileSync as read, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
const OUT = resolve('dist'), bad = new Set(); let n = 0, html = 0;
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { walk(p); continue; } if (!f.endsWith('.html') || f === '404.html') continue; html++;
  const s = read(p, 'utf8').replace(/<script[\s\S]*?<\/script>/g, (x) => x.startsWith('<script src') ? x : '');
  if (/\{\{|undefined|\[object/.test(s.replace(/<(article|template)[\s\S]*?<\/\1>/g, ''))) bad.add(`${p.slice(OUT.length)}: в странице остался мусор`);
  for (const [, u] of s.matchAll(/(?:href|src)="([^"]+)"/g)) { if (/zyrosite\.com/.test(u)) bad.add(`${p.slice(OUT.length)}: картинка всё ещё на Hostinger, ${u}`); if (/^(https?:|mailto:|tel:|#|data:)/.test(u)) continue; n++; const t = join(dirname(p), decodeURIComponent(u.split(/[?#]/)[0].replace(/&amp;/g, '&'))), q = u.split(/[?#]/)[0].endsWith('/') ? join(t, 'index.html') : t; if (!existsSync(q)) bad.add(`${p.slice(OUT.length)} → ${u}`); } } })(OUT);
if (bad.size) { console.error([...bad].slice(0, 40).join('\n')); console.error(`Ошибок: ${bad.size}`); process.exit(1); }
console.log(`Проверено страниц ${html}, внутренних ссылок и файлов ${n}: всё на месте`);
