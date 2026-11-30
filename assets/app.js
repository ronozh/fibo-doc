/* Market Data Tutorial - page behaviour. Vanilla JS, works from file:// with no network. */
(function () {
  'use strict';
  var root = document.documentElement;

  // ---- light / dark mode ----
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var tbtn = document.getElementById('theme-toggle');
  if (tbtn) {
    var zh = (root.getAttribute('lang') || '').indexOf('zh') === 0;
    var label = function () {
      var dark = currentTheme() === 'dark';
      tbtn.textContent = dark ? '☀' : '☾';
      tbtn.title = zh ? (dark ? '切换为浅色' : '切换为深色') : (dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    label();
    tbtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('md-theme', next); } catch (e) { /* storage may be blocked on file:// */ }
      label();
      document.dispatchEvent(new CustomEvent('md-theme'));
    });
  }

  // ---- full / summary view ----
  function setView(v, scroll) {
    root.classList.toggle('view-summary', v === 'summary');
    try { localStorage.setItem('md-view', v); } catch (e) { /* ignore */ }
    document.querySelectorAll('.viewswitch button').forEach(function (b) {
      var on = b.getAttribute('data-view') === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (scroll) window.scrollTo(0, 0);
  }
  document.querySelectorAll('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () { setView(b.getAttribute('data-view'), true); });
  });
  if (document.querySelector('.viewswitch')) setView(root.classList.contains('view-summary') ? 'summary' : 'full', false);

  // ---- language switch keeps the current section ----
  document.querySelectorAll('a.lang-link').forEach(function (a) {
    a.addEventListener('click', function () {
      if (location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
    });
  });

  // ---- mobile table of contents ----
  var tocBtn = document.getElementById('toc-toggle');
  if (tocBtn) {
    tocBtn.addEventListener('click', function () { document.body.classList.toggle('toc-open'); });
    document.querySelectorAll('.toc a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('toc-open'); });
    });
  }

  // ---- wrap wide tables so they scroll on small screens ----
  document.querySelectorAll('main table').forEach(function (t) {
    if (t.parentElement.classList.contains('tablewrap')) return;
    var w = document.createElement('div');
    w.className = 'tablewrap';
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
  });

  // ---- scroll spy for the sticky table of contents ----
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc-list a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
  function spy() {
    var y = window.scrollY + 110, idx = -1;
    for (var i = 0; i < targets.length; i++) { if (targets[i] && targets[i].offsetTop <= y) idx = i; }
    links.forEach(function (a, i) { a.classList.toggle('active', i === idx); });
  }
  if (links.length) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(function () { spy(); ticking = false; }); ticking = true; }
    }, { passive: true });
    spy();
  }

  // ---- keyboard: [ and ] for previous / next module ----
  document.addEventListener('keydown', function (e) {
    if (e.target && /input|select|textarea/i.test(e.target.tagName)) return;
    if (e.key === '[') { var p = document.querySelector('.prevnext .prev'); if (p) location.href = p.href; }
    if (e.key === ']') { var n = document.querySelector('.prevnext .next'); if (n) location.href = n.href; }
  });

  // ---- glossary filter ----
  var gf = document.getElementById('gfilter');
  if (gf) {
    var items = Array.prototype.slice.call(document.querySelectorAll('.gitem'));
    gf.addEventListener('input', function () {
      var q = gf.value.trim().toLowerCase();
      items.forEach(function (it) { it.classList.toggle('hide', q && it.textContent.toLowerCase().indexOf(q) === -1); });
      document.querySelectorAll('.glossary h2').forEach(function (h) {
        var dl = h.nextElementSibling, any = dl && dl.querySelector('.gitem:not(.hide)');
        h.style.display = any ? '' : 'none';
      });
    });
  }

  // ---- printing shows quiz answers ----
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details').forEach(function (d) { d.setAttribute('data-was', d.open ? '1' : '0'); d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    document.querySelectorAll('details').forEach(function (d) { d.open = d.getAttribute('data-was') === '1'; });
  });
})();
