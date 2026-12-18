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

/* Publications: "Copy citation" opens a popup with the BibTeX and a Copy button. */
(function () {
  var dlg, pre, copyBtn;
  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else { fallback(text, done); }
  }
  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    (dlg || document.body).appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    ta.parentNode.removeChild(ta);
  }
  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'cite-dialog';
    dlg.setAttribute('aria-label', 'Citation');
    dlg.innerHTML =
      '<div class="cite-dialog-head"><span class="panel-title">Citation</span>' +
      '<button type="button" class="chip-btn cite-close" aria-label="Close">&times;</button></div>' +
      '<pre class="cite-text"></pre>' +
      '<div class="cite-dialog-actions"><button type="button" class="chip-btn cite-copy">Copy</button></div>';
    document.body.appendChild(dlg);
    pre = dlg.querySelector('.cite-text');
    copyBtn = dlg.querySelector('.cite-copy');
    dlg.querySelector('.cite-close').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });  // click outside
    copyBtn.addEventListener('click', function () {
      copyText(pre.textContent, function () {
        copyBtn.textContent = 'Copied';
        setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1500);
      });
    });
  }
  function close() {
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.cite-open') : null;
    if (!t) return;
    var src = t.closest('.pub') && t.closest('.pub').querySelector('.cite-text');
    if (!src) return;
    if (!dlg) build();
    pre.textContent = src.textContent;
    copyBtn.textContent = 'Copy';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  });
})();
