// Все надписи сайта на трёх языках: русский, латышский, английский
export const LANGS = ['ru', 'lv', 'en'];
export const W = {
  me: ['Денис Эвин', 'Deniss Evins', 'Denis Evin'],
  // кто такой Денис: заголовок главной, описания главной и «Об авторе» в поиске, разметка для поисковиков. На самой странице этой строки нет (решение Дениса 31.12.2026)
  names: ['Deniss Evins, Denis Evin, deviniska', 'Denis Evin, Денис Эвин, deviniska', 'Deniss Evins, Денис Эвин, deviniska'],
  who: ['мультимедийный и междисциплинарный художник, актёр, автор текстов', 'multimediju un starpdisciplinārs mākslinieks, aktieris, tekstu autors', 'multimedia and interdisciplinary artist, actor, writer'],
  city: ['Рига', 'Rīga', 'Riga'],
  titleHome: ['Денис Эвин (deviniska), художник и актёр, Рига', 'Deniss Evins (deviniska), mākslinieks un aktieris, Rīga', 'Denis Evin (deviniska), artist and actor, Riga'],
  projects: ['Проекты', 'Projekti', 'Projects'],
  blog: ['Блог', 'Blogs', 'Blog'],
  about: ['Об авторе', 'Par autoru', 'About'],
  langs: ['Язык сайта', 'Vietnes valoda', 'Site language'],
  menu: ['Разделы', 'Sadaļas', 'Sections'],
  allProjects: ['Все проекты', 'Visi projekti', 'All projects'],
  since: ['с', 'kopš', 'since'],
  // что делать: мышью и пальцем, на главной и на странице проекта
  doHome: ['Наведите на круг или на картинку, чтобы узнать о проекте. Нажмите, чтобы его открыть.', 'Novietojiet kursoru uz apļa vai attēla, lai uzzinātu par projektu. Noklikšķiniet, lai to atvērtu.', 'Point at a circle or a picture to learn about the project. Click to open it.'],
  tapHome: ['Нажмите на круг, чтобы найти карточку проекта.', 'Pieskarieties aplim, lai atrastu projekta kartīti.', 'Tap a circle to find the project’s card.'],
  doPage: ['Наведите на круг, чтобы увидеть название. Нажмите, чтобы открыть проект.', 'Novietojiet kursoru uz apļa, lai redzētu nosaukumu. Noklikšķiniet, lai atvērtu projektu.', 'Point at a circle to see the name. Click to open the project.'],
  tapPage: ['Нажмите на круг, чтобы открыть проект.', 'Pieskarieties aplim, lai atvērtu projektu.', 'Tap a circle to open the project.'],
  press: ['Нажмите, чтобы прочитать больше', 'Noklikšķiniet, lai lasītu vairāk', 'Click to read more'],
  more: ['Читать больше', 'Lasīt vairāk', 'Read more'],
  mapProjects: ['Все проекты: строка это год, круг это проект', 'Visi projekti: rinda ir gads, aplis ir projekts', 'All projects: a row is a year, a circle is a project'],
  prev: ['Предыдущий', 'Iepriekšējais', 'Previous'],
  next: ['Следующий', 'Nākamais', 'Next'],
  of: ['из', 'no', 'of'],
  links: ['Ссылки', 'Saites', 'Links'],
  soon: ['Страница проекта сейчас', 'Projekta lapa pašlaik', 'The current project page'],
  // Google Analytics: вопрос, да, нет, и строка на странице «Об авторе»
  ask: [['Можно считать посещения через Google Analytics? Он сохранит cookies в вашем браузере.', 'Разрешить', 'Нет'], ['Vai drīkst skaitīt apmeklējumus ar Google Analytics? Tas saglabās sīkdatnes jūsu pārlūkā.', 'Atļaut', 'Nē'], ['May this site count visits with Google Analytics? It stores cookies in your browser.', 'Allow', 'No']],
  askAgain: ['Cookies: изменить выбор', 'Sīkdatnes: mainīt izvēli', 'Cookies: change your choice'],
  play: ['Смотреть видео', 'Skatīties video', 'Play video'],
  // вторая фраза из LinkedIn Дениса: «Existential trip into oneself by all possible means…»
  descHome: ['Денис Эвин, мультимедийный и междисциплинарный художник, актёр, автор текстов. Экзистенциальное путешествие в себя всеми возможными средствами: инсталляции, перформансы, видео и тексты.', 'Deniss Evins, multimediju un starpdisciplinārs mākslinieks, aktieris, tekstu autors. Eksistenciāls ceļojums sevī ar visiem iespējamiem līdzekļiem: instalācijas, performances, video un teksti.', 'Denis Evin, multimedia and interdisciplinary artist, actor, writer. Existential trip into oneself by all possible means of multimedia installations, performative arts, video and written media.'],
};
// Надписи блога. Блог один, поэтому они уходят в браузер и меняются там
export const BLOG = {
  projects: W.projects, blog: W.blog, about: W.about,
  find: ['Поиск по записям', 'Meklēt ierakstos', 'Search the posts'],
  clear: ['Очистить', 'Notīrīt', 'Clear'],
  reset: ['Сбросить', 'Atcelt', 'Reset'],
  prev: ['Предыдущая', 'Iepriekšējais', 'Previous'],
  next: ['Следующая', 'Nākamais', 'Next'],
  of: ['из', 'no', 'of'],
  prevPic: ['Предыдущий снимок', 'Iepriekšējais attēls', 'Previous picture'],
  nextPic: ['Следующий снимок', 'Nākamais attēls', 'Next picture'],
  closePic: ['Закрыть', 'Aizvērt', 'Close'],
  toList: [', к списку', ', uz sarakstu', ', back to list'],
  music: ['Музыка:', 'Mūzika:', 'Music:'],
  more: ['Показать ещё', 'Rādīt vēl', 'Show more'],
  act: ['Нажмите на круг, чтобы прочитать запись, или на год, чтобы увидеть все его записи.', 'Noklikšķiniet uz apļa, lai lasītu ierakstu, vai uz gada, lai redzētu visus tā ierakstus.', 'Click a circle to read the post, or a year to see all its posts.'],
  map: ['Все записи блога: строка это год, круг это запись', 'Visi bloga ieraksti: rinda ir gads, aplis ir ieraksts', 'All posts: a row is a year, a circle is a post'],
  original: ['Оригинал', 'Oriģināls', 'Original'],
  machine: ['Машинный перевод', 'Mašīntulkojums', 'Machine translation'],
  all: ['Все записи', 'Visi ieraksti', 'All posts'],
  backFound: ['К найденному', 'Uz atrasto', 'Back to results'],
  found: ['Найдено:', 'Atrasts:', 'Found:'],
  nothing: ['Ничего не найдено', 'Nekas nav atrasts', 'Nothing found'],
  loading: ['Загружаю тексты записей', 'Ielādēju ierakstu tekstus', 'Loading the posts'],
  untitled: ['Без названия', 'Bez nosaukuma', 'Untitled'],
  done: ['', 'Mašīntulkojums. Autors to nav pārbaudījis.', 'Machine translation. The author has not checked it.'],
  none: ['', 'Šī ieraksta tulkojums vēl nav gatavs, zemāk ir oriģināls.', 'This post is not translated yet, the original is below.'],
};
const M = [
  ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'],
  ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
];
export const MONTHS = M;
export const day = (iso, L) => { const [y, m, d] = iso.split('-').map(Number); return L === 0 ? `${d} ${M[0][m - 1]} ${y}` : L === 1 ? `${y}. gada ${d}. ${M[1][m - 1]}` : `${d} ${M[2][m - 1]} ${y}`; };
