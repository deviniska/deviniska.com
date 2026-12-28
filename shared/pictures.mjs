// Картинки и видео на страницах. Размеры читаются из самих файлов, маленькие копии делает tools/small.mjs перед сборкой
import { existsSync, openSync, readSync, closeSync } from 'node:fs';
import { esc } from './layout.mjs';
export const SMALL = '.small/';
const memo = new Map();
export function size(f) {
  if (memo.has(f)) return memo.get(f);
  let r = null; const d = openSync(f, 'r'), b = Buffer.alloc(262144), n = readSync(d, b, 0, b.length, 0); closeSync(d);
  if (b.toString('latin1', 1, 4) === 'PNG') r = [b.readUInt32BE(16), b.readUInt32BE(20)];
  else if (b.toString('latin1', 0, 3) === 'GIF') r = [b.readUInt16LE(6), b.readUInt16LE(8)];
  else if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i + 9 < n;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m === 0xff) { i++; continue; } if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { r = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; } i += 2 + (m >= 0xd0 && m <= 0xd9 ? 0 : b.readUInt16BE(i + 2)); }
  memo.set(f, r); return r;
}
// ширина снимка: вся колонка, но не выше окна и не больше чем в 1,3 раза крупнее самого файла, иначе видны точки
export const box = (f) => { const z = existsSync(f) && size(f); return z ? ` style="--w:${z[0]};--h:${z[1]}"` : ''; };
// file: путь в репозитории. sizes: какую часть окна занимает картинка, браузер сам возьмёт маленькую или большую
export function img(root, file, alt, sizes, lazy) {
  const z = existsSync(file) && size(file), s = z && existsSync(SMALL + file) && size(SMALL + file);
  return `<img src="${root}${esc(encodeURI(file))}"${s ? ` srcset="${root}small/${esc(encodeURI(file))} ${s[0]}w, ${root}${esc(encodeURI(file))} ${z[0]}w" sizes="${sizes}"` : ''}${z ? ` width="${z[0]}" height="${z[1]}"` : ''} alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''}>`;
}
// адрес видео с YouTube или Vimeo → плеер, который загружается только после нажатия (shared/video.js)
export function player(url, label) {
  const y = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/), v = url.match(/vimeo\.com\/(?:video\/)?(\d+)/); if (!y && !v) throw new Error(`Не понимаю адрес видео: ${url}`);
  return `<a class="yt" data-src="${y ? `https://www.youtube-nocookie.com/embed/${y[1]}?autoplay=1` : `https://player.vimeo.com/video/${v[1]}?autoplay=1`}" href="${esc(url)}" aria-label="${esc(label)}">${y ? `<img src="https://i.ytimg.com/vi/${y[1]}/hqdefault.jpg" alt="" loading="lazy">` : ''}<i></i></a>`;
}
