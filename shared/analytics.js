// Google Analytics: номер стоит в data/settings.json. Включается только после согласия: до него ничего не загружается и cookies нет.
// Ответ хранится в браузере посетителя, поменять его можно на странице «Об авторе». На своих устройствах (?own) не спрашивает и не считает.
(function () {
  const s = document.currentScript, ID = s.dataset.id, words = JSON.parse(s.dataset.words), get = (k) => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage[k] = v; } catch (e) {} };
  const here = /(^|\.)deviniska\.com$/.test(location.hostname), own = get('own') || /[?&]own(&|$)/.test(location.search); let on = false, box = null;
  function start() {
    if (on || !here || own) return; on = true;
    window.dataLayer = window.dataLayer || []; const g = function () { window.dataLayer.push(arguments); }; g('js', new Date()); g('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const e = document.createElement('script'); e.async = true; e.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.append(e);
  }
  function stop() { window['ga-disable-' + ID] = true; for (const c of document.cookie.split('; ')) if (/^_ga/.test(c)) for (const d of ['', '; domain=.deviniska.com']) document.cookie = c.split('=')[0] + '=; path=/; max-age=0' + d; if (on) location.reload(); }
  function show() {
    if (box) return; const [ask, yes, no] = words[document.documentElement.lang] || words.en; box = document.createElement('div'); box.className = 'ask'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Google Analytics');
    const p = document.createElement('p'), a = document.createElement('button'), b = document.createElement('button'); p.textContent = ask; a.textContent = yes; b.textContent = no; a.type = b.type = 'button';
    const answer = (v) => { put('stats', v); box.remove(); box = null; if (v === 'yes') { delete window['ga-disable-' + ID]; start(); } else stop(); };
    a.onclick = () => answer('yes'); b.onclick = () => answer('no'); box.append(p, a, b); document.body.append(box);
  }
  const css = document.createElement('style'); css.textContent = '.ask{position:fixed;z-index:20;right:20px;bottom:20px;max-width:430px;box-sizing:border-box;padding:16px 20px 12px;background:var(--ask-bg,#13201f);color:var(--ask-ink,#e7eeec);font-size:15.5px;line-height:1.4}.ask p{margin:0 0 4px}.ask button{all:unset;cursor:pointer;min-height:44px;margin-right:28px;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.28em}.ask button:focus-visible{outline:1px solid currentColor;outline-offset:3px}@media(max-width:640px){.ask{left:0;right:0;bottom:0;max-width:none;padding:14px 16px 8px}}'; document.head.prepend(css);
  document.querySelectorAll('[data-ask]').forEach((b) => { b.hidden = false; b.onclick = show; });
  const was = get('stats'); if (was === 'yes') start(); else if (!was && here && !own) setTimeout(show, 2000);
})();
