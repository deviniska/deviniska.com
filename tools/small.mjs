// Маленькие копии больших картинок для телефонов и для сетки на страницах проектов: node tools/small.mjs
// Их делает GitHub перед каждой сборкой, в репозитории они не хранятся. Если sharp не установлен, сайт соберётся и без них.
import { readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { size, SMALL } from '../shared/pictures.mjs';
let sharp; try { sharp = (await import('sharp')).default; } catch { console.log('sharp не установлен, обойдёмся большими картинками'); process.exit(0); }
const list = [];
for (const d of ['media', 'projects']) (function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f).replace(/\\/g, '/'); if (statSync(p).isDirectory()) walk(p); else if (/\.(jpe?g|png)$/i.test(f) && f !== 'cover.jpg') list.push(p); } })(d);
let n = 0; for (const f of list) { const z = size(f), to = SMALL + f; if (!z || z[0] <= 1200 || (existsSync(to) && statSync(to).mtimeMs > statSync(f).mtimeMs)) continue; mkdirSync(dirname(to), { recursive: true }); const s = sharp(f).resize({ width: 800 }); await (/png$/i.test(f) ? s.png({ compressionLevel: 9 }) : s.jpeg({ quality: 80, mozjpeg: true })).toFile(to); n++; }
console.log(`Маленьких копий сделано: ${n}, картинок всего: ${list.length}`);
