/* 分享按钮：复制链接 / 系统分享 / 微信二维码 / 微博 / X / Facebook / Telegram / 邮件。
   不加载任何第三方脚本，不追踪；二维码库只在点"微信"时才加载。 */
(function () {
  var canon = document.querySelector('link[rel="canonical"]');
  var url = canon ? canon.href : location.href.split('#')[0];
  var article = document.querySelector('article.post');
  var title, text;
  if (article) {
    var h = article.querySelector('h1');
    title = (h ? h.textContent.trim() : document.title) + ' · ' + (document.body.dataset.site || '思文败类');
  } else {
    title = document.title;
  }
  var dm = document.querySelector('meta[name="description"]');
  text = dm ? dm.content : '';

  function btn(label, cls) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sh-b ' + (cls || ''); b.textContent = label; return b;
  }
  function link(label, href) {
    var a = document.createElement('a'); a.className = 'sh-b'; a.textContent = label; a.href = href;
    a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  }
  function copy(s, done) {
    function fallback() {
      var t = document.createElement('textarea'); t.value = s; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(true); } catch (e) { done(false); } t.remove();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(function () { done(true); }, fallback);
    else fallback();
  }

  function build(label) {
    var box = document.createElement('div'); box.className = 'share ignore-opencc-wrap';
    var lab = document.createElement('span'); lab.className = 'sh-label'; lab.textContent = label; box.appendChild(lab);
    var row = document.createElement('span'); row.className = 'sh-row'; box.appendChild(row);

    if (navigator.share) {
      var sys = btn('分享…', 'sh-sys');
      sys.addEventListener('click', function () { navigator.share({ title: title, text: text, url: url }).catch(function () {}); });
      row.appendChild(sys);
    }
    var cp = btn('复制链接');
    cp.addEventListener('click', function () {
      copy(url, function (ok) { cp.textContent = ok ? '已复制 ✓' : '复制失败'; setTimeout(function () { cp.textContent = '复制链接'; }, 1800); });
    });
    row.appendChild(cp);

    var wx = btn('微信');
    wx.addEventListener('click', function () { qr(wx); });
    row.appendChild(wx);

    var u = encodeURIComponent(url), t = encodeURIComponent(title);
    row.appendChild(link('微博', 'https://service.weibo.com/share/share.php?url=' + u + '&title=' + t));
    row.appendChild(link('X', 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t));
    row.appendChild(link('Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u));
    row.appendChild(link('Telegram', 'https://t.me/share/url?url=' + u + '&text=' + t));
    var mail = link('邮件', 'mailto:?subject=' + t + '&body=' + encodeURIComponent(text + '\n' + url));
    mail.removeAttribute('target'); row.appendChild(mail);
    return box;
  }

  var pop;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function qr(anchor) {
    if (pop) { closePop(); return; }
    function draw() {
      var q = window.qrcode(0, 'M'); q.addData(url); q.make();
      pop = document.createElement('div'); pop.className = 'sh-pop ignore-opencc';
      pop.innerHTML = '<div class="sh-qr">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + '</div>' +
        '<p>用微信扫一扫，打开后可发给朋友或分享到朋友圈</p>';
      anchor.closest('.share').appendChild(pop);
    }
    if (window.qrcode) { draw(); return; }
    var s = document.createElement('script'); s.src = document.body.dataset.qr; s.onload = draw; document.head.appendChild(s);
  }
  document.addEventListener('click', function (e) { if (pop && !e.target.closest('.share')) closePop(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });

  // 文章页：放在标签之后、相关文章之前；首页：放在简介之后
  if (article && document.body.dataset.share !== 'off') {
    var prose = article.querySelector('.prose');
    var anchor = article.querySelector('.tags') || prose;
    var isPost = !!article.hasAttribute('data-pagefind-body');
    if (anchor && isPost) anchor.insertAdjacentElement('afterend', build('分享这篇'));
  } else if (document.querySelector('.hero')) {
    var hero = document.querySelector('.hero');
    hero.insertAdjacentElement('afterend', build('分享本站'));
  }
})();
