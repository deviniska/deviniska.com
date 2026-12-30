/**
 * deviniska.com: таблица сайта → GitHub → сайт.
 *
 * Что делает:
 *   1. Запись из Google-формы сразу появляется в листе «Блог» и на сайте. Перевод делает Google.
 *   2. Меню «Site → Update site» отправляет на сайт всё, что изменено в таблице.
 *   3. Считает просмотры страниц проектов и раз в сутки переводит их в волны («Резонанс чужой»).
 *   4. Принимает карточки со страницы книги Le Pendu: лист «Карточки» и письмо.
 *
 * Скрипт живёт в таблице: Extensions → Apps Script. Ключ GitHub лежит не здесь, а в свойствах скрипта (GITHUB_TOKEN).
 * Рабочая копия этого файла: apps-script/Site.gs в репозитории.
 */
const REPO = 'deviniska/deviniska.com';
const BRANCH = 'main';
const SITE = 'https://deviniska.com/';
const ZONE = 'Europe/Riga';
const ASK = { date: 'Дата', title: 'Заголовок', text: 'Текст', photos: 'Фотографии', caps: 'Подписи к фотографиям', video: 'Видео', tags: 'Теги' }; // вопросы формы
const EXTRA = ['Видео', 'Подписи', 'Заголовок LV', 'Текст LV', 'Заголовок EN', 'Текст EN', 'Отпечаток', 'Фото в Drive', 'Теги', 'Музыка']; // колонки листа «Блог», которые пишет скрипт

// ─── Установка. Запустить один раз, повторный запуск ничего не испортит ───

function setup() {
  const book = SpreadsheetApp.getActive(), props = PropertiesService.getScriptProperties(), blog = book.getSheetByName('Блог');
  // колонки, которых ещё нет
  let head = blog.getRange(1, 1, 1, blog.getLastColumn()).getDisplayValues()[0];
  EXTRA.forEach((h) => { if (!head.includes(h)) { blog.getRange(1, head.length + 1).setValue(h).setFontWeight('bold'); head.push(h); } });
  if (!book.getSheetByName('Посещения')) { const s = book.insertSheet('Посещения', book.getNumSheets()); s.getRange(1, 1, 1, 3).setValues([['Дата', 'Папка', 'Просмотров']]).setFontWeight('bold'); s.setFrozenRows(1); s.getRange('A:A').setNumberFormat('@'); }
  fill_(); fillMarks_();
  // форма
  let form = props.getProperty('FORM_ID') && FormApp.openById(props.getProperty('FORM_ID'));
  if (!form) {
    form = FormApp.create('Новая запись в блог', true);
    form.addTextItem().setTitle(ASK.title);
    form.addParagraphTextItem().setTitle(ASK.text).setRequired(true);
    form.addParagraphTextItem().setTitle(ASK.caps).setHelpText('Можно не заполнять. По одной подписи в строке, в том же порядке, что и фотографии.');
    form.addTextItem().setTitle(ASK.video).setHelpText('Адрес на YouTube или Vimeo. Можно не заполнять.');
    form.addDateItem().setTitle(ASK.date).setHelpText('Пустая дата значит сегодня.');
    form.setCollectEmail(true);
    props.setProperty('FORM_ID', form.getId());
  }
  askTags_(form, table_('Блог'));
  form.setDescription('Запись сразу появится на deviniska.com. Опечатки потом правятся в таблице, меню «Site → Update site».').setConfirmationMessage(`Записано. Через две-три минуты запись будет здесь: ${SITE}blog/`);
  // события: ответ на форму и ежедневный пересчёт волн
  ScriptApp.getProjectTriggers().forEach((t) => { if (['onPost', 'countWaves'].includes(t.getHandlerFunction())) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('onPost').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('countWaves').timeBased().everyDays(1).atHour(5).inTimezone(ZONE).create();
  console.log('Готово. Форма для редактирования: ' + form.getEditUrl());
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Site')
    .addItem('Update site', 'updateSite')
    .addItem('Open post form', 'showForm')
    .addSeparator()
    .addItem('Check connection', 'check')
    .addToUi();
}

// Адреса и готовые переводы записываются в таблицу, чтобы правка заголовка не меняла адрес записи
function fill_() {
  const t = table_('Блог'), repo = {}; const years = [...new Set(t.rows.map((r) => year_(r)))];
  years.forEach((y) => { const r = UrlFetchApp.fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/data/blog/${y}.json`, { muteHttpExceptions: true }); if (r.getResponseCode() === 200) JSON.parse(r.getContentText()).forEach((p) => { repo[p.path] = p; }); });
  const all = posts_(t).all, put = (r, h, v) => { if (v && !r[h]) t.sheet.getRange(r.row, t.col[h]).setValue(v); };
  all.forEach(({ post, r }) => { put(r, 'Адрес сейчас', 'https://deviniska.com/' + post.path); const p = repo[post.path]; if (!p) return; put(r, 'Подписи', (p.cap || []).join('\n')); [['lv', 'LV'], ['en', 'EN']].forEach(([l, h]) => { const x = p.tr && p.tr[l]; if (x && x.text) { put(r, 'Заголовок ' + h, x.title); put(r, 'Текст ' + h, x.text); } }); });
}

// теги и музыка старых записей: один раз, из apps-script/archive-tags.json. Потом они правятся в таблице
function fillMarks_() {
  const props = PropertiesService.getScriptProperties(); if (props.getProperty('MARKS')) return;
  const r = UrlFetchApp.fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/apps-script/archive-tags.json`), old = JSON.parse(r.getContentText()), lock = LockService.getScriptLock(); lock.waitLock(120000);
  try {
    const t = table_('Блог'), at = (x) => old[path_(x['Адрес сейчас'])] || {};
    [['Теги', (x) => (at(x).tags || []).join(', ')], ['Музыка', (x) => at(x).music || '']].forEach(([h, get]) => t.sheet.getRange(2, t.col[h], t.rows.length, 1).setNumberFormat('@').setValues(t.rows.map((x) => [x[h] || get(x)])));
    SpreadsheetApp.flush(); props.setProperty('MARKS', 'да');
  } finally { lock.releaseLock(); }
}

// Вопрос «Теги» в форме: галочки со всеми тегами из таблицы, сначала недавние, и строка Other для новых
function askTags_(form, t) {
  const all = form.getItems(), had = all.find((i) => i.getTitle() === ASK.tags); if (had && had.getType() !== FormApp.ItemType.CHECKBOX) return; // вопрос другого вида: значит, его поставил ты
  let q = had && had.asCheckboxItem();
  if (!q) { q = form.addCheckboxItem().setTitle(ASK.tags).setHelpText('Можно не заполнять. Новый тег пиши в Other, несколько через запятую.').showOtherOption(true); const i = all.findIndex((x) => x.getTitle() === ASK.text); if (i >= 0) form.moveItem(q.getIndex(), i + 1); }
  const list = [...known_(t).values()]; if (list.length && list.join('\n') !== q.getChoices().map((c) => c.getValue()).join('\n')) q.setChoiceValues(list);
}

function showForm() {
  const id = PropertiesService.getScriptProperties().getProperty('FORM_ID'); if (!id) return say_('Сначала запусти setup в редакторе скрипта.');
  const f = FormApp.openById(id); say_(`Писать: ${f.getPublishedUrl()}\n\nМенять вопросы: ${f.getEditUrl()}`);
}

function check() {
  const out = [], test = (name, fn) => { try { out.push('✓ ' + name + (fn() || '')); } catch (e) { out.push('✗ ' + name + ': ' + e.message); } };
  test('Таблица читается', () => { const n = files_().n; return `: проектов ${n.projects}, записей ${n.posts}`; });
  test('Ключ GitHub', () => { const r = gh_('get', ''); if (!r.permissions || !r.permissions.push) throw new Error('репозиторий виден, но записывать в него нельзя. В ключе нужно право Contents: Read and write'); return ' работает'; });
  test('Форма', () => {
    const id = PropertiesService.getScriptProperties().getProperty('FORM_ID'); if (!id) throw new Error('ещё не создана, запусти setup');
    const f = FormApp.openById(id), q = f.getItems().map((i) => i.getTitle()), no = Object.values(ASK).filter((x) => !q.includes(x));
    if (no.length) throw new Error('нет вопроса ' + no.map((x) => `«${x}»`).join(', ')); if (!f.collectsEmail()) throw new Error('не собирает адреса, чужую запись не отличить от твоей'); return ' на месте';
  });
  test('Фотографии из Drive', () => { const it = DriveApp.searchFiles("mimeType = 'image/jpeg' and trashed = false"); if (!it.hasNext()) return ': проверить не на чем, снимков в Drive нет'; const b = photo_(it.next().getId()); return ` уменьшаются (${Math.round(b.getBytes().length / 1024)} КБ)`; });
  test('Перевод', () => ': ' + translate_('лодка', 'lv') + ', ' + translate_('лодка', 'en'));
  say_(out.join('\n'));
}

// ─── Запись из формы ───

function onPost(e) {
  const me = Session.getEffectiveUser().getEmail(), from = e.response.getRespondentEmail();
  if (from.toLowerCase() !== me.toLowerCase()) { mail_('Чужая запись не опубликована', `Кто-то заполнил форму блога (${from || 'адрес неизвестен'}). На сайт ничего не попало.\n\nЕсли это был ты, открой форму, Settings → Responses → Collect email addresses → Verified.`); return; }
  const a = {}; e.response.getItemResponses().forEach((x) => { a[x.getItem().getTitle()] = x.getResponse(); });
  const lock = LockService.getScriptLock(); lock.waitLock(120000);
  try {
    const today = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd'), date = /^\d{4}-\d\d-\d\d$/.test(a[ASK.date] || '') ? a[ASK.date] : today;
    const title = String(a[ASK.title] || '').trim(), text = String(a[ASK.text] || '').trim(), t = table_('Блог');
    const taken = new Set(posts_(t).all.map((x) => x.post.path)), base = 'blog/' + date + (slug_(title) ? '-' + slug_(title) : ''); let path = base; for (let k = 2; taken.has(path); k++) path = base + '-' + k;
    const ids = [].concat(a[ASK.photos] || []).filter(Boolean), stem = path.slice(5), video = String(a[ASK.video] || '').trim();
    const row = { 'Показывать': 'да', 'Дата': date.split('-').reverse().join('.'), 'Заголовок': title, 'Текст': text, 'Язык': 'RU', 'Адрес сейчас': 'https://deviniska.com/' + path, 'Видео': VIDEO.test(video) ? video : '', 'Подписи': String(a[ASK.caps] || '').trim(), 'Фото в Drive': ids.join(' '), 'Теги': same_([].concat(a[ASK.tags] || []).join(','), known_(t)).join(', ') };
    const problems = []; if (date > today) problems.push(`Дата записи в будущем: ${row['Дата']}. Пока она такая, запись стоит в блоге последней. Поправить: лист «Блог», колонки «Дата» и «Адрес сейчас», потом Site → Update site.`); if (video && !row['Видео']) problems.push(`Не понимаю адрес видео: ${video}`);
    const names = [], pics = {}; ids.forEach((id, k) => { try { const b = photo_(id), name = `${stem}-${k + 1}.${EXT[b.getContentType()]}`; names.push(name); pics['media/' + name] = b; } catch (err) { names.push(`${stem}-${k + 1}.jpg`); problems.push(`Фотография ${k + 1}: ${err.message}`); } });
    row['Картинки'] = names.join(' ');
    try { Object.assign(row, translated_(title, text)); } catch (err) { problems.push('Перевод: ' + err.message); }
    // строка встаёт по дате: новые сверху
    let at = t.rows.findIndex((r) => iso_(r['Дата']) <= date); at = at < 0 ? t.rows.length + 2 : t.rows[at].row; if (at > t.sheet.getMaxRows()) t.sheet.insertRowAfter(at - 1); else t.sheet.insertRowBefore(at);
    const line = Array(t.width).fill(''); Object.entries(row).forEach(([h, v]) => { line[t.col[h] - 1] = v; });
    const cells = t.sheet.getRange(at, 1, 1, t.width); cells.setNumberFormat('@'); cells.setValues([line]); SpreadsheetApp.flush();
    // на сайт уходит только эта запись, недописанные правки в таблице остаются в таблице
    const post = post_({ ...row, row: at }, path), file = `data/blog/${date.slice(0, 4)}.json`, list = (JSON.parse(raw_(file) || '[]')).filter((p) => p.path !== path);
    let i = list.findIndex((p) => p.date > date); list.splice(i < 0 ? list.length : i, 0, post);
    commit_({ [file]: JSON.stringify(list, null, 1), ...pics }, 'Запись: ' + (title || date));
    if (row['Теги']) try { askTags_(FormApp.openById(PropertiesService.getScriptProperties().getProperty('FORM_ID')), table_('Блог')); } catch (err) { problems.push('Список тегов в форме не обновился: ' + err.message); }
    if (problems.length) mail_('Запись опубликована, но не всё получилось', problems.join('\n') + `\n\n${SITE}${path}/`);
  } catch (err) {
    mail_('Запись не попала на сайт', `${err.message}\n\nТекст сохранён в ответах формы. Если запись уже стоит в листе «Блог», нажми в таблице «Site → Update site».`); throw err;
  } finally { lock.releaseLock(); }
}

// ─── Меню «Update site» ───

function updateSite() {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(30000)) return say_('Сейчас публикуется запись. Попробуй через минуту.'); let answer;
  // окно с ответом показывается после того, как замок снят: пока оно открыто, скрипт стоит
  try { answer = send_(); } catch (e) { answer = 'Не получилось: ' + e.message; } finally { lock.releaseLock(); }
  say_(answer);
}
function send_() {
  retranslate_();
  try { askTags_(FormApp.openById(PropertiesService.getScriptProperties().getProperty('FORM_ID')), table_('Блог')); } catch (e) { console.log('Теги в форме: ' + e.message); }
  const f = files_(); if (f.bad.length) return 'На сайт ничего не ушло. Поправь и нажми ещё раз:\n\n' + f.bad.slice(0, 12).join('\n') + (f.bad.length > 12 ? `\nи ещё ${f.bad.length - 12}` : '');
  // год, в котором записей больше нет: дату перенесли или запись скрыли
  gh_('get', `/contents/data/blog?ref=${BRANCH}`).forEach((x) => { if (/^\d{4}\.json$/.test(x.name) && !f.files['data/blog/' + x.name]) f.files['data/blog/' + x.name] = '[]'; });
  const s = JSON.parse(raw_('data/settings.json')); s.order = f.order; f.files['data/settings.json'] = JSON.stringify(s, null, 1);
  const late = late_(f.photos); Object.assign(f.files, late.files);
  const done = commit_(f.files, 'Правки из таблицы') ? `Отправлено. Через две-три минуты правки будут на сайте:\n${SITE}` : 'На сайте уже всё как в таблице.';
  return done + (late.bad.length ? '\n\nНе загрузились фотографии, остальное в порядке:\n' + late.bad.join('\n') : '');
}

// все листы → файлы для сайта
function files_() {
  const bad = [], files = {}, lang = ['RU', 'LV', 'EN'], num = (x) => (/^\d+$/.test(x) ? +x : null), J = (o) => JSON.stringify(o, null, 1);
  const projects = [], shown = new Set();
  table_('Проекты').rows.forEach((r) => {
    if (!r['Папка в коде'] || r['Показывать'] !== 'да') return; const w = `Проекты, строка ${r.row}: `, end = r['Конец'];
    if (!DATE.test(r['Начало'])) bad.push(w + `не понимаю начало «${r['Начало']}», нужно 2025 или 2025-07`); if (end && end !== 'сейчас' && !DATE.test(end)) bad.push(w + `не понимаю конец «${end}», нужно 2025, 2025-07 или «сейчас»`);
    if (shown.has(r['Папка в коде'])) bad.push(w + `папка «${r['Папка в коде']}» уже есть выше`); shown.add(r['Папка в коде']);
    const mine = num(r['Резонанс мой']); if (r['Резонанс мой'] && !(mine >= 1 && mine <= 10)) bad.push(w + 'резонанс это число от 1 до 10');
    projects.push({ n: num(r['№']) || projects.length + 1, slug: r['Папка в коде'], show: true, name: lang.map((l) => r['Название ' + l]), genre: lang.map((l) => r['Жанр на плитке ' + l]), start: r['Начало'], end: end === 'сейчас' ? 'now' : end, mine, about: lang.map((l) => r['Описание на плитке ' + l]), path: lang.map((l) => path_(r['Адрес ' + l])) });
  });
  const texts = {}, media = {}, about = {};
  table_('Тексты').rows.forEach((r) => { if (shown.has(r['Папка в коде'])) (texts[r['Папка в коде']] = texts[r['Папка в коде']] || {})[r['Язык'].toLowerCase()] = { text: r['Текст'], links: words_(r['Ссылки']) }; });
  const F = 'Файл в projects/<папка>/photos или YouTube';
  table_('Медиа').rows.forEach((r) => { const d = r['Папка в коде'], v = r['Вид'] === 'видео'; if (!shown.has(d) || !r[F]) return; (media[d] = media[d] || []).push({ kind: v ? 'video' : 'photo', src: v ? r[F] : `projects/${d}/photos/${r[F]}`, langs: words_(r['На страницах'].toLowerCase()), cap: lang.map((l) => r['Подпись ' + l]) }); });
  table_('Об авторе').rows.forEach((r) => { if (r['Язык']) about[r['Язык'].toLowerCase()] = r['Новый текст (править здесь)'].split(/\n\s*\n|\n/).filter((x) => x.trim()); });
  const P = posts_(table_('Блог')), years = {}, seen = {}, photos = []; bad.push(...P.bad);
  P.all.slice().reverse().forEach(({ post, r }) => {
    if (r['Показывать'] !== 'да') return; // скрытая запись не попадает и в открытый репозиторий
    if (seen[post.path]) bad.push(`Блог, строка ${r.row}: адрес /${post.path}/ уже занят строкой ${seen[post.path]}`); seen[post.path] = r.row;
    const y = post.date.slice(0, 4); (years[y] = years[y] || []).push(post); if (r['Фото в Drive']) photos.push({ ids: words_(r['Фото в Drive']), names: post.pics || [] });
  });
  Object.assign(files, { 'data/projects.json': J(projects), 'data/texts.json': J(texts), 'data/media.json': J(media), 'data/about.json': J(about) }); Object.keys(years).forEach((y) => { files[`data/blog/${y}.json`] = J(years[y]); });
  const order = table_('Настройки').rows.find((r) => r['Настройка'] === 'Порядок проектов');
  return { files, bad, photos, order: order && /стар/i.test(order['Значение']) ? 'old' : 'new', n: { projects: projects.length, posts: Object.values(years).reduce((s, x) => s + x.length, 0) } };
}

// строки листа «Блог» → записи. Адрес считается так же, как раньше: снизу вверх, повторы получают номер
function posts_(t) {
  const all = [], bad = [], seen = {};
  t.rows.slice().reverse().forEach((r) => {
    if (!r['Дата'] && !r['Текст'] && !r['Заголовок']) return; const d = iso_(r['Дата']); if (!d) { bad.push(`Блог, строка ${r.row}: не понимаю дату «${r['Дата']}», нужно 28.12.2026`); return; }
    const v = words_(r['Видео']).find((u) => !VIDEO.test(u)); if (v) bad.push(`Блог, строка ${r.row}: не понимаю адрес видео ${v}`);
    let p = path_(r['Адрес сейчас']); if (!p) { const s = slug_(title_(r)); p = 'blog/' + d + (s ? '-' + s : ''); if (seen[p]) p += '-' + (++seen[p]); else seen[p] = 1; }
    all.push({ post: post_(r, p), r });
  });
  return { all: all.reverse(), bad };
}
function post_(r, path) {
  const o = { date: iso_(r['Дата']), title: title_(r), path, text: String(r['Текст']).replace(/\u200b/g, '').trim() }, pics = words_(r['Картинки']), video = words_(r['Видео']), cap = lines_(r['Подписи']), tr = {};
  if (pics.length) o.pics = pics; if (video.length) o.video = video; if (cap.length) o.cap = cap;
  const tags = marks_(r['Теги']), music = String(r['Музыка'] || '').trim(); if (tags.length) o.tags = tags; if (music) o.music = music;
  [['lv', 'LV'], ['en', 'EN']].forEach(([l, h]) => { if (r['Текст ' + h]) tr[l] = { title: r['Заголовок ' + h] || '', text: r['Текст ' + h] }; }); if (Object.keys(tr).length) o.tr = tr;
  return o;
}

// ─── Перевод ───

function translate_(s, to) {
  if (!s.trim()) return ''; const from = /[а-яё]/i.test(s) ? 'ru' : ''; let out = '', part = '';
  const flush = () => { if (part.trim()) out += LanguageApp.translate(part, from, to); else out += part; part = ''; };
  s.split(/(\n+)/).forEach((x) => { if (/^\n+$/.test(x)) { flush(); out += x; return; } x.split(/(?<=[.!?…])\s+/).forEach((q) => { if (part.length + q.length > 4500) { flush(); out += ' '; } part += (part ? ' ' : '') + q; }); }); flush(); return out;
}
const print_ = (title, text) => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, title + '\n' + text, Utilities.Charset.UTF_8)).slice(0, 12);
const translated_ = (title, text) => ({ 'Заголовок LV': translate_(title, 'lv'), 'Текст LV': translate_(text, 'lv'), 'Заголовок EN': translate_(title, 'en'), 'Текст EN': translate_(text, 'en'), 'Отпечаток': print_(title, text) });
// если в записи из формы поправлен русский текст, перевод делается заново. Записи без отпечатка (архив) не трогаются
function retranslate_() {
  const t = table_('Блог'); t.rows.forEach((r) => { if (!r['Отпечаток'] || r['Отпечаток'] === print_(title_(r), r['Текст'].trim())) return; Object.entries(translated_(title_(r), r['Текст'].trim())).forEach(([h, v]) => t.sheet.getRange(r.row, t.col[h]).setNumberFormat('@').setValue(v)); }); SpreadsheetApp.flush();
}

// ─── Фотографии ───

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
// Drive сам отдаёт уменьшенную копию: до 2000 точек, повёрнутую как надо. Снимки с iPhone (HEIC) приходят как JPEG
function photo_(id) {
  const f = DriveApp.getFileById(id); if (f.getMimeType() === 'image/gif') return f.getBlob(); let why = '';
  for (let i = 0; i < 6; i++) { const r = UrlFetchApp.fetch(`https://drive.google.com/thumbnail?id=${id}&sz=w2000-h2000`, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true }), b = r.getBlob(); if (r.getResponseCode() === 200 && EXT[b.getContentType()] && b.getBytes().length > 1000) return clean_(b); why = `ответ ${r.getResponseCode()}, ${b.getContentType()}`; Utilities.sleep(4000); }
  throw new Error(`Drive не отдал уменьшенную копию «${f.getName()}» (${why})`);
}
// репозиторий открытый, поэтому из JPEG убираются все сведения о съёмке: дата, камера, координаты. Сам снимок не пережимается
function clean_(blob) {
  if (blob.getContentType() !== 'image/jpeg') return blob; const b = blob.getBytes(), at = (i) => b[i] & 255, keep = [[0, 2]]; let i = 2;
  while (i + 4 < b.length && at(i) === 255 && at(i + 1) !== 218) { const m = at(i + 1), end = i + 2 + at(i + 2) * 256 + at(i + 3); if (!(m === 225 || m === 237 || m === 254)) keep.push([i, end]); i = end; } // APP1 (EXIF, XMP), APP13, комментарий
  if (at(i) !== 255) return blob; keep.push([i, b.length]); return Utilities.newBlob([].concat(...keep.map(([x, y]) => b.slice(x, y))), 'image/jpeg', blob.getName());
}
// снимки, которые не доехали в прошлый раз
function late_(list) {
  const out = {}, bad = []; if (!list.length) return { files: out, bad }; const have = new Set(gh_('get', `/git/trees/${BRANCH}%3Amedia`).tree.map((x) => x.path));
  list.forEach(({ ids, names }) => names.forEach((n, k) => { if (ids[k] && !have.has(n)) try { out['media/' + n] = photo_(ids[k]); } catch (e) { bad.push(`${n}: ${e.message}`); } })); return { files: out, bad };
}

// ─── Посещения ───

// сайт сообщает папку проекта, когда страницу читали не меньше десяти секунд. Ни адресов, ни cookies здесь нет
function doPost(e) {
  const slug = String((e && e.postData && e.postData.contents) || '').trim(), cache = CacheService.getScriptCache();
  if (slug[0] === '{') return ContentService.createTextOutput(card_(slug, cache) ? 'card' : 'no'); // страница говорит «отправлено» только в ответ на «card»
  let list = cache.get('slugs'); if (!list) { list = table_('Проекты').rows.map((r) => r['Папка в коде']).filter(Boolean).join(' '); cache.put('slugs', list, 21600); }
  if (list.split(' ').includes(slug)) {
    const lock = LockService.getScriptLock(); if (lock.tryLock(20000)) try {
      const key = 'h-' + slug, n = +(cache.get(key) || 0); // не больше ста просмотров одного проекта в час: защита от накрутки
      if (n < 100) {
        cache.put(key, String(n + 1), 3600); const s = SpreadsheetApp.getActive().getSheetByName('Посещения'), day = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd'), end = s.getLastRow(), from = Math.max(2, end - 60), v = end > 1 ? s.getRange(from, 1, end - from + 1, 3).getDisplayValues() : [], i = v.findIndex((r) => r[0] === day && r[1] === slug);
        if (i < 0) s.getRange(end + 1, 1, 1, 3).setValues([[day, slug, 1]]); else s.getRange(from + i, 3).setValue(+v[i][2] + 1); SpreadsheetApp.flush();
      }
    } finally { lock.releaseLock(); }
  }
  return ContentService.createTextOutput('ok');
}
// карточка со страницы книги Le Pendu: текст, язык страницы и минута. Имени и адреса нет. Видит её только хозяин таблицы: лист «Карточки» и письмо
function card_(raw, cache) {
  let c; try { c = JSON.parse(raw); } catch (e) { return false; } const text = String(c.card || '').trim().slice(0, 600), lang = ['en', 'lv', 'ru'].includes(c.lang) ? c.lang : ''; if (!text) return false;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return false; let ok = false; try {
    const n = +(cache.get('cards') || 0); if (n >= 30) return false; cache.put('cards', String(n + 1), 3600); // не больше тридцати карточек в час
    const book = SpreadsheetApp.getActive(); let s = book.getSheetByName('Карточки');
    if (!s) { s = book.insertSheet('Карточки', book.getNumSheets()); s.getRange(1, 1, 1, 4).setValues([['Когда', 'Текст', 'Язык страницы', 'Берём']]).setFontWeight('bold'); s.setFrozenRows(1); }
    // формат «простой текст» ставится до записи: строка, которая начинается с «=», не станет формулой
    s.getRange(s.getLastRow() + 1, 1, 1, 4).setNumberFormat('@').setValues([[Utilities.formatDate(new Date(), ZONE, 'dd/MM/yyyy EEE HH:mm'), text, lang, '']]); SpreadsheetApp.flush(); ok = true;
  } finally { lock.releaseLock(); }
  if (ok) try { mail_('карточка Le Pendu', text); } catch (e) { console.log(e.message); } // письмо не дошло, но карточка уже в таблице
  return ok;
}
function doGet() { return ContentService.createTextOutput('Счётчик и карточки deviniska.com работают'); }

// просмотр теряет половину веса за десять дней, через месяц его почти не видно. Самый читаемый проект получает 10
function waves_(rows, today) {
  const sum = {}; rows.forEach(([d, slug, n]) => { const age = (Date.parse(today) - Date.parse(d)) / 864e5; if (slug && age >= 0 && age < 90) sum[slug] = (sum[slug] || 0) + +n * Math.pow(.5, age / 10); });
  const top = Math.max(20, ...Object.values(sum)), out = {}; Object.keys(sum).sort().forEach((s) => { const w = Math.round(10 * Math.sqrt(sum[s] / top)); if (w) out[s] = w; }); return out;
}
function countWaves() {
  const s = SpreadsheetApp.getActive().getSheetByName('Посещения'), end = s.getLastRow(), w = waves_(end > 1 ? s.getRange(2, 1, end - 1, 3).getDisplayValues() : [], Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd'));
  const t = table_('Проекты'); t.rows.forEach((r) => { const v = w[r['Папка в коде']] || ''; if (r['Папка в коде'] && String(v) !== r['Резонанс чужой']) t.sheet.getRange(r.row, t.col['Резонанс чужой']).setValue(v); });
  const lock = LockService.getScriptLock(); lock.waitLock(120000); try { commit_({ 'data/visits.json': JSON.stringify(w, null, 1) }, 'Посещения'); } finally { lock.releaseLock(); }
}

// ─── GitHub ───

function gh_(method, path, body, accept) {
  const key = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN'); if (!key) throw new Error('нет ключа GITHUB_TOKEN в свойствах скрипта');
  const o = { method, headers: { Authorization: 'Bearer ' + key.trim(), Accept: accept || 'application/vnd.github+json' }, muteHttpExceptions: true }; if (body) Object.assign(o, { contentType: 'application/json', payload: JSON.stringify(body) });
  const r = UrlFetchApp.fetch(`https://api.github.com/repos/${REPO}${path}`, o), c = r.getResponseCode(), s = r.getContentText();
  if (c >= 300) { const e = new Error(c === 401 ? 'GitHub не принял ключ: он неверный или истёк' : `GitHub ответил ${c}: ${(s.match(/"message":\s*"([^"]+)"/) || [])[1] || s.slice(0, 200)}`); e.code = c; throw e; }
  return accept ? s : JSON.parse(s);
}
function raw_(file) { try { return gh_('get', `/contents/${file}?ref=${BRANCH}`, null, 'application/vnd.github.raw+json'); } catch (e) { if (e.code === 404) return ''; throw e; } }
// все файлы одной правкой. false, если менять нечего
function commit_(files, message) {
  const tree = Object.entries(files).map(([path, x]) => ({ path, mode: '100644', type: 'blob', ...(typeof x === 'string' ? { content: x } : { sha: gh_('post', '/git/blobs', { encoding: 'base64', content: Utilities.base64Encode(x.getBytes()) }).sha }) }));
  for (let i = 0; ; i++) {
    const head = gh_('get', `/git/ref/heads/${BRANCH}`).object.sha, base = gh_('get', `/git/commits/${head}`).tree.sha, next = gh_('post', '/git/trees', { base_tree: base, tree }).sha; if (next === base) return false;
    const c = gh_('post', '/git/commits', { message, tree: next, parents: [head] }).sha;
    try { gh_('patch', `/git/refs/heads/${BRANCH}`, { sha: c }); return true; } catch (e) { if (e.code !== 422 || i > 2) throw e; Utilities.sleep(1500); }
  }
}

// ─── Мелочи ───

const DATE = /^\d{4}(-(0[1-9]|1[0-2]))?(-\d\d)?$/, VIDEO = /^https?:\/\/(www\.|m\.)?((youtu\.be\/|youtube\.com\/(watch\?v=|embed\/))[\w-]{11}|vimeo\.com\/(video\/)?\d+)/;
// лист → строки с именами колонок: колонки можно переставлять, переименовывать нельзя
function table_(name) {
  const sheet = SpreadsheetApp.getActive().getSheetByName(name); if (!sheet) throw new Error(`Нет листа «${name}»`);
  const v = sheet.getDataRange().getDisplayValues(), head = v[0].map((h) => h.trim()), col = {}; head.forEach((h, i) => { if (h && !(h in col)) col[h] = i + 1; });
  const need = { 'Проекты': ['Папка в коде', 'Показывать', 'Начало', 'Конец', 'Название RU', 'Описание на плитке RU', 'Адрес RU'], 'Блог': ['Показывать', 'Дата', 'Заголовок', 'Текст', 'Картинки', 'Адрес сейчас'], 'Тексты': ['Папка в коде', 'Язык', 'Текст', 'Ссылки'], 'Медиа': ['Папка в коде', 'Вид', 'Файл в projects/<папка>/photos или YouTube', 'На страницах'], 'Об авторе': ['Язык', 'Новый текст (править здесь)'], 'Настройки': ['Настройка', 'Значение'] }[name] || [];
  const no = need.filter((h) => !(h in col)); if (no.length) throw new Error(`В листе «${name}» нет колонки ${no.map((h) => `«${h}»`).join(', ')}`);
  const rows = v.slice(1).map((r, i) => { const o = { row: i + 2 }; Object.keys(col).forEach((h) => { o[h] = r[col[h] - 1].trim(); }); return o; });
  if (name === 'Блог') rows.forEach((o) => EXTRA.forEach((h) => { if (!(h in o)) o[h] = ''; }));
  return { sheet, col, rows, width: head.length };
}
const words_ = (s) => String(s || '').split(/\s+/).filter(Boolean), lines_ = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
// «photo, #Мета» → ['photo', 'Мета'], без повторов
const marks_ = (s) => { const m = new Map(); String(s || '').split(/[,;\n]+/).map((x) => x.replace(/^[\s#]+|\s+$/g, '').replace(/\s+/g, ' ')).filter(Boolean).forEach((x) => { if (!m.has(x.toLowerCase())) m.set(x.toLowerCase(), x); }); return [...m.values()]; };
const known_ = (t) => { const m = new Map(); t.rows.forEach((r) => marks_(r['Теги']).forEach((x) => { if (!m.has(x.toLowerCase())) m.set(x.toLowerCase(), x); })); return m; }, same_ = (s, known) => marks_(s).map((x) => known.get(x.toLowerCase()) || x);
const path_ = (u) => u.replace(/^https?:\/\/deviniska\.com\/?/, '').replace(/^\/+|\/+$/g, '');
const iso_ = (d) => { const m = String(d).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); return m && +m[2] <= 12 && +m[1] <= 31 ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const year_ = (r) => iso_(r['Дата']).slice(0, 4), title_ = (r) => (/^\(без заголовка\)/.test(r['Заголовок']) ? '' : r['Заголовок']);
const ABC = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ā: 'a', č: 'c', ē: 'e', ģ: 'g', ī: 'i', ķ: 'k', ļ: 'l', ņ: 'n', š: 's', ū: 'u', ž: 'z', õ: 'o' };
const slug_ = (s) => [...s.toLowerCase()].map((c) => (c in ABC ? ABC[c] : c)).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
function say_(s) { console.log(s); try { SpreadsheetApp.getUi().alert(s); } catch (e) { /* запущено из редактора: ответ в журнале */ } }
function mail_(subject, body) { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'deviniska.com: ' + subject, body); }
