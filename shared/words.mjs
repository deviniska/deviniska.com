// Все надписи сайта на трёх языках: русский, латышский, английский
export const LANGS = ['ru', 'lv', 'en'];
export const W = {
  me: ['Денис Эвин', 'Deniss Evins', 'Denis Evin'],
  projects: ['Проекты', 'Projekti', 'Projects'],
  blog: ['Блог', 'Blogs', 'Blog'],
  about: ['Об авторе', 'Par autoru', 'About'],
  langs: ['Язык сайта', 'Vietnes valoda', 'Site language'],
  menu: ['Разделы', 'Sadaļas', 'Sections'],
  allProjects: ['Все проекты', 'Visi projekti', 'All projects'],
  since: ['с', 'kopš', 'since'],
  how: ['Строка это год, круг это проект.', 'Rinda ir gads, aplis ir projekts.', 'A row is a year, a circle is a project.'],
  howBulk: ['Больше материала, шире круг.', 'Vairāk materiāla, platāks aplis.', 'More material, wider circle.'],
  howMine: ['Шире круг, важнее мне.', 'Platāks aplis, svarīgāks man.', 'Wider circle, matters more to me.'],
  howOthers: ['Больше волн, важнее другим.', 'Vairāk viļņu, svarīgāks citiem.', 'More waves, matters more to others.'],
  mapProjects: ['Все проекты: строка это год, круг это проект', 'Visi projekti: rinda ir gads, aplis ir projekts', 'All projects: a row is a year, a circle is a project'],
  prev: ['Предыдущий', 'Iepriekšējais', 'Previous'],
  next: ['Следующий', 'Nākamais', 'Next'],
  of: ['из', 'no', 'of'],
  links: ['Ссылки', 'Saites', 'Links'],
  soon: ['Страница проекта сейчас', 'Projekta lapa pašlaik', 'The current project page'],
  play: ['Смотреть видео', 'Skatīties video', 'Play video'],
  descHome: ['Архив проектов: инсталляции, перформансы, видео, тексты', 'Projektu arhīvs: instalācijas, performances, video, teksti', 'Project archive: installations, performances, video, texts'],
};
// Надписи блога. Блог один, поэтому они уходят в браузер и меняются там
export const BLOG = {
  me: W.me, projects: W.projects, blog: W.blog, about: W.about,
  find: ['Поиск по записям', 'Meklēt ierakstos', 'Search the posts'],
  clear: ['Очистить', 'Notīrīt', 'Clear'],
  reset: ['Сбросить', 'Atcelt', 'Reset'],
  prev: ['Предыдущая', 'Iepriekšējais', 'Previous'],
  next: ['Следующая', 'Nākamais', 'Next'],
  of: ['из', 'no', 'of'],
  toList: [', к списку', ', uz sarakstu', ', back to list'],
  any: ['Случайная запись', 'Nejaušs ieraksts', 'Random post'],
  read: ['Читать', 'Lasīt', 'Read'],
  more: ['Показать ещё', 'Rādīt vēl', 'Show more'],
  how: ['Строка это год, круг это запись. Длиннее текст, шире круг.', 'Rinda ir gads, aplis ir ieraksts. Garāks teksts, platāks aplis.', 'A row is a year, a circle is a post. Longer text, wider circle.'],
  map: ['Все записи блога: строка это год, круг это запись', 'Visi bloga ieraksti: rinda ir gads, aplis ir ieraksts', 'All posts: a row is a year, a circle is a post'],
  original: ['Оригинал', 'Oriģināls', 'Original'],
  machine: ['Машинный перевод:', 'Mašīntulkojums:', 'Machine translation:'],
  all: ['Все записи', 'Visi ieraksti', 'All posts'],
  backFound: ['К найденному', 'Uz atrasto', 'Back to results'],
  found: ['Найдено:', 'Atrasts:', 'Found:'],
  nothing: ['Ничего не найдено', 'Nekas nav atrasts', 'Nothing found'],
  loading: ['Загружаю тексты записей', 'Ielādēju ierakstu tekstus', 'Loading the posts'],
  untitled: ['Без названия', 'Bez nosaukuma', 'Untitled'],
  done: ['', 'Mašīntulkojums. Autors to nav pārbaudījis.', 'Machine translation. The author has not checked it.'],
  none: ['', 'Šī ieraksta tulkojums vēl nav gatavs, zemāk ir oriģināls.', 'This post is not translated yet, the original is below.'],
  photo: ['К этой записи есть фотографии, они ещё не перенесены.', 'Šim ierakstam ir fotogrāfijas, tās vēl nav pārnestas.', 'This post has photos, they have not been moved yet.'],
};
const M = [
  ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'],
  ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
];
export const MONTHS = M;
export const day = (iso, L) => { const [y, m, d] = iso.split('-').map(Number); return L === 0 ? `${d} ${M[0][m - 1]} ${y}` : L === 1 ? `${y}. gada ${d}. ${M[1][m - 1]}` : `${d} ${M[2][m - 1]} ${y}`; };
