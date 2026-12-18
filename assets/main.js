/* Shared: theme toggle + footer year. Loaded on every page. */
(function () {
  var root = document.documentElement;
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function currentTheme() {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    return saved === 'dark' ? 'dark' : 'light';  // light unless the visitor chose dark
  }
  function apply(t) {
    root.setAttribute('data-theme', t);
    var btn = document.getElementById('themeToggle');
    if (btn) btn.innerHTML = (t === 'dark') ? SUN : MOON;
    document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
  }

  apply(currentTheme());
  document.addEventListener('DOMContentLoaded', function () {
    apply(root.getAttribute('data-theme') || currentTheme());
    var btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  });
})();

/* Publications: "Copy citation" shows the BibTeX; "Copy" puts it on the clipboard. */
(function () {
  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else { fallback(text, done); }
  }
  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.cite-toggle, .cite-copy') : null;
    if (!t) return;
    var pub = t.closest('.pub');
    var box = pub && pub.querySelector('.cite-box');
    if (!box) return;
    if (t.classList.contains('cite-toggle')) {
      var open = box.hidden;
      box.hidden = !open;
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      t.textContent = open ? 'Hide citation' : 'Copy citation';
    } else {
      var text = box.querySelector('.cite-text').textContent;
      copyText(text, function () {
        t.textContent = 'Copied';
        setTimeout(function () { t.textContent = 'Copy'; }, 1500);
      });
    }
  });
})();
