/* 首次来访：如果浏览器语言不是中文，顶部提示一条"可读机器翻译"。只提示一次，可关闭，不强制跳转。 */
(function () {
  var btn = document.querySelector('.lang-toggle');
  if (!btn || typeof window.__siteTransHref !== 'function') return;
  if (/\.translate\.goog$/.test(location.hostname)) return;
  var KEY = 'langhint';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  var T = {
    en: ['This site is written in Chinese.', 'Read it in English (machine translation)'],
    ja: ['このサイトは中国語で書かれています。', '日本語の機械翻訳で読む'],
    ko: ['이 사이트는 중국어로 쓰여 있습니다.', '한국어 기계 번역으로 읽기'],
    fr: ['Ce site est rédigé en chinois.', 'Lire en français (traduction automatique)'],
    es: ['Este sitio está escrito en chino.', 'Leer en español (traducción automática)']
  };
  var forced = (location.hash.match(/^#hint-(en|ja|ko|fr|es)$/) || [])[1];
  var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'zh'];
  var pick = forced, zh = false;
  if (!pick) {
    for (var i = 0; i < langs.length; i++) {
      var p = String(langs[i]).toLowerCase().split('-')[0];
      if (p === 'zh') { zh = true; break; }
      if (T[p]) { pick = p; break; }
    }
    if (!pick && !zh) pick = 'en';
  }
  if (!pick || zh || (get() && !forced)) return;
  var bar = document.createElement('div');
  bar.className = 'lang-hint ignore-opencc';
  bar.setAttribute('role', 'region');
  var span = document.createElement('span'); span.textContent = T[pick][0];
  var a = document.createElement('a'); a.href = window.__siteTransHref(pick); a.textContent = T[pick][1];
  var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
  x.addEventListener('click', function () { set(); bar.remove(); });
  a.addEventListener('click', set);
  bar.appendChild(span); bar.appendChild(a); bar.appendChild(x);
  document.body.insertBefore(bar, document.body.firstChild);
})();
