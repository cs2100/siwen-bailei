/* 明暗主题 */
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var cur = root.getAttribute('data-theme');
    if (!cur) cur = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

/* 简体 ⇄ 正体（繁体）：在浏览器里用 OpenCC 实时转换，文章只需写简体。
   转换库 1MB 左右，点了"繁"才会下载；选择记在浏览器里，换页保持。 */
(function () {
  var btn = document.querySelector('.lang-toggle');
  if (!btn) return;
  var root = document.documentElement, KEY = 'lang', conv = null;
  var ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];
  var ATTR_SEL = ATTRS.map(function (a) { return '[' + a + ']'; }).join(',');

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }

  function skip(node) {
    for (var e = node.parentElement; e; e = e.parentElement) {
      if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName) || e.classList.contains('ignore-opencc')) return true;
    }
    return false;
  }
  function convText(n) {
    if (!n.nodeValue.trim() || skip(n)) return;
    var v = conv(n.nodeValue);
    if (v !== n.nodeValue) n.nodeValue = v;
  }
  function convAttrs(el) {
    if (el.classList.contains('ignore-opencc')) return;
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a);
      if (v) { var c = conv(v); if (c !== v) el.setAttribute(a, c); }
    });
  }
  function convTree(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) convText(n);
    if (el.matches && el.matches(ATTR_SEL)) convAttrs(el);
    el.querySelectorAll(ATTR_SEL).forEach(convAttrs);
  }
  function addNode(n) {
    if (n.nodeType === 3) convText(n);
    else if (n.nodeType === 1) convTree(n);
  }

  function load(done) {
    if (window.OpenCC) return done();
    var s = document.createElement('script');
    s.src = btn.getAttribute('data-src');
    s.onload = done;
    s.onerror = function () { root.classList.remove('zh-wait'); set(null); };
    document.head.appendChild(s);
  }
  function enable() {
    load(function () {
      conv = OpenCC.Converter({ from: 'cn', to: btn.getAttribute('data-variant') || 'tw' });
      root.lang = 'zh-TW';
      convTree(document.body);
      document.title = conv(document.title);
      btn.textContent = '繁';
      new MutationObserver(function (ms) {
        ms.forEach(function (m) { m.addedNodes.forEach(addNode); });
      }).observe(document.body, { childList: true, subtree: true });
      root.classList.remove('zh-wait');
    });
  }

  /* ---- 语言菜单：简体 / 正體 在本页转换；其余语言跳转到谷歌翻译（机器翻译） ---- */
  var LANGS = [['en', 'English'], ['ja', '日本語'], ['ko', '한국어'], ['fr', 'Français'], ['es', 'Español']];
  var baseHost = '', baseOrigin = '';
  try { var bu = new URL(btn.getAttribute('data-base') || location.href); baseHost = bu.hostname; baseOrigin = bu.origin; } catch (e) {}
  function cleanSearch() {
    var q = location.search.replace(/^\?/, '').split('&').filter(function (x) { return x && !/^_x_tr_/.test(x); });
    return q.length ? '?' + q.join('&') : '';
  }
  function transHref(tl) {
    var h = baseHost.replace(/-/g, '--').replace(/\./g, '-') + '.translate.goog';
    return 'https://' + h + location.pathname + '?' + (cleanSearch().replace(/^\?/, '') ? cleanSearch().replace(/^\?/, '') + '&' : '') +
      '_x_tr_sl=zh-CN&_x_tr_tl=' + tl + '&_x_tr_hl=' + tl + '&_x_tr_pto=wapp' + location.hash;
  }
  window.__siteTransHref = transHref;

  var wrap = document.createElement('span');
  wrap.className = 'lang-wrap';
  btn.parentNode.insertBefore(wrap, btn);
  wrap.appendChild(btn);
  var menu = document.createElement('div');
  menu.className = 'lang-menu ignore-opencc';
  menu.hidden = true;
  menu.setAttribute('role', 'menu');
  function item(label, onclick, href, cur) {
    var el = document.createElement(href ? 'a' : 'button');
    el.className = 'lm-item' + (cur ? ' on' : '');
    el.textContent = label;
    el.setAttribute('role', 'menuitem');
    if (href) { el.href = href; el.rel = 'noopener'; } else { el.type = 'button'; }
    if (onclick) el.addEventListener('click', onclick);
    menu.appendChild(el);
  }
  function head(t) { var d = document.createElement('div'); d.className = 'lm-head'; d.textContent = t; menu.appendChild(d); }
  var inProxy = /\.translate\.goog$/.test(location.hostname);
  var isHant = get() === 'hant';
  head('中文');
  item('简体中文', function () { set(null); if (inProxy) location.href = baseOrigin + location.pathname + cleanSearch() + location.hash; else location.reload(); }, null, !isHant && !inProxy);
  item('繁體中文（正體）', function () { set('hant'); if (inProxy) location.href = baseOrigin + location.pathname + cleanSearch() + location.hash; else { enable(); close(); } }, null, isHant && !inProxy);
  head('机器翻译 · Machine translation');
  LANGS.forEach(function (l) { item(l[1], null, transHref(l[0])); });
  var note = document.createElement('div');
  note.className = 'lm-note';
  note.textContent = '由谷歌翻译提供，译文仅供参考。';
  menu.appendChild(note);
  wrap.appendChild(menu);

  function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  function labelNow() { btn.textContent = isHant ? '繁' : '简'; }
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('title', '语言 / Language');
  btn.setAttribute('aria-label', '语言 / Language');
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    btn.setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  if (isHant) { enable(); }
  else { btn.textContent = '简'; }
})();
