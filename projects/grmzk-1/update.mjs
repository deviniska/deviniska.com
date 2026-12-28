// Тексты, записи журнала и снимки GRMZK-1: таблица «Реестр громозек» (листы Pages, Journal, Stages) и папка «GRMZK-1 photos» на Drive.
// GitHub запускает это перед каждой сборкой и раз в сутки. Если Google не ответил, на сайте остаётся то, что уже лежит в data/ и photos/.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), at = (...p) => join(HERE, ...p);
const FROM = 'https://script.google.com/macros/s/AKfycbwFpcSa0P3ZeaCv4buF37IGu3103luG7b7xjF5LoSfDrEjxjTEiICeUvJi9A-wVCS7j/exec?view=journal&fresh=1&lang=';
const get = async (u, kind) => { let why; for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(60000) }); if (r.ok && (!kind || String(r.headers.get('content-type')).startsWith(kind))) return Buffer.from(await r.arrayBuffer()); why = `${r.status} ${r.headers.get('content-type')}`; } catch (e) { why = e.message; } await new Promise((f) => setTimeout(f, 2000 * (i + 1))); } throw new Error(`${u.slice(0, 90)}: ${why}`); };
// из снимка убираются сведения о съёмке, сам он не меняется
const clean = (b) => { if (b[0] !== 255 || b[1] !== 216) return b; const keep = [b.subarray(0, 2)]; let i = 2; while (i + 4 < b.length && b[i] === 255 && b[i + 1] !== 218) { const e = i + 2 + b.readUInt16BE(i + 2); if (![225, 237, 254].includes(b[i + 1])) keep.push(b.subarray(i, e)); i = e; } keep.push(b.subarray(i)); return Buffer.concat(keep); };

try {
  const D = {}, ids = {};
  for (const l of ['en', 'ru', 'lv']) {
    const d = JSON.parse(await get(FROM + l)); if (!d.stages?.length || !d.entries?.length || !d.pages?.['grmzk1.text']) throw new Error(`в ответе на ${l} нет журнала или текстов`);
    // адрес снимка на Drive → имя файла: 2026-09-23.jpg, 2026-09-23b.jpg, grmzk1.jpg, grmzk1b.jpg
    const name = (base) => (u, k) => { const id = u.match(/\/d\/([\w-]+)/)?.[1], n = `${base}${k ? String.fromCharCode(97 + k) : ''}.jpg`; if (!id) throw new Error(`не понимаю адрес снимка ${u}`); ids[n] = id; return n; };
    D[l] = { stages: d.stages, entries: d.entries.map((e) => ({ ...e, photos: (e.photos || []).map(name(e.date)) })), pages: d.pages, photos: (d.photos?.grmzk1 || []).map(name('grmzk1')) };
  }
  const list = at('data', 'photos.json'), had = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {}; let n = 0;
  for (const d of ['photos', 'photos/small', 'data']) mkdirSync(at(d), { recursive: true });
  for (const [f, id] of Object.entries(ids)) {
    if (had[f] === id && existsSync(at('photos', f)) && existsSync(at('photos/small', f))) continue;
    const big = await get(`https://lh3.googleusercontent.com/d/${id}=w1600`, 'image/jpeg'), small = await get(`https://lh3.googleusercontent.com/d/${id}=w400`, 'image/jpeg'); writeFileSync(at('photos', f), clean(big)); writeFileSync(at('photos/small', f), clean(small)); n++;
  }
  for (const d of ['photos', 'photos/small']) for (const f of readdirSync(at(d))) if (f.endsWith('.jpg') && !ids[f]) rmSync(at(d, f));
  for (const l in D) writeFileSync(at('data', l + '.json'), JSON.stringify(D[l], null, 1));
  writeFileSync(list, JSON.stringify(Object.fromEntries(Object.entries(ids).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1));
  console.log(`GRMZK-1: записей ${D.en.entries.length}, снимков ${Object.keys(ids).length}, новых ${n}`);
} catch (e) { console.log(`GRMZK-1: обновить не получилось, остаётся прежнее. ${e.message}`); }
