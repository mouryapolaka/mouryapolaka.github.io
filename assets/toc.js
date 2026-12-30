/* Blog posts: builds the side table of contents from the post's ## headings,
   highlights the current section while scrolling, and adds a "copy link" button
   to each heading. blog.js calls PostToc.build(slug) once a post is on the page. */
window.PostToc = (function () {
  var toc = document.getElementById('post-toc');
  var list = document.getElementById('toc-list');
  var fill = document.getElementById('toc-fill');
  var body = document.getElementById('post-body');
  var wide = window.matchMedia('(min-width: 961px)');
  var LINK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  var api = { build: build, clear: clear, goTo: goTo, base: location.href.split('#')[0] };
  var items = [];      // { id, link, el }: el is null for the intro
  var slug = '';
  var pinned = null;   // a clicked section stays highlighted until the reader scrolls

  function idFrom(text, used) {
    var base = text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
    var id = base, n = 2;
    while (used[id]) id = base + '-' + n++;
    used[id] = true;
    return id;
  }
  function barHeight() {
    var bar = document.querySelector('.topbar');
    return bar ? bar.offsetHeight : 0;
  }
  function setHash(id) {
    try { history.replaceState(null, '', '#' + encodeURIComponent(slug) + (id ? '/' + id : '')); } catch (e) {}
  }
  function goTo(id, smooth) {
    var item = items.filter(function (i) { return i.id === id; })[0];
    if (!item) return;
    var y = item.el ? item.el.getBoundingClientRect().top + window.pageYOffset - barHeight() - 12 : 0;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pinned = item;
    window.scrollTo({ top: y, behavior: smooth && !still ? 'smooth' : 'auto' });
    update();
  }

  function addItem(id, text, el) {
    var li = document.createElement('li'), a = document.createElement('a');
    a.href = '#' + encodeURIComponent(slug) + (id ? '/' + id : '');
    a.textContent = text;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (!wide.matches) toc.open = false;
      setHash(id);
      goTo(id, true);
    });
    li.appendChild(a);
    list.appendChild(li);
    items.push({ id: id, link: a, el: el });
  }
  function addCopyLink(h, id, text) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'head-link';
    b.setAttribute('aria-label', 'Copy link to ' + text);
    b.innerHTML = LINK;
    b.addEventListener('click', function () {
      setHash(id);
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(api.base + '#' + encodeURIComponent(slug) + '/' + id).then(function () {
        b.textContent = 'Copied';
        setTimeout(function () { b.innerHTML = LINK; }, 1500);
      }, function () {});
    });
    h.appendChild(b);
  }

  function clear() {
    items = [];
    pinned = null;
    list.innerHTML = '';
    toc.hidden = true;
  }
  function build(postSlug) {
    clear();
    slug = postSlug;
    body.querySelectorAll('.head-link').forEach(function (b) { b.remove(); });
    var heads = body.querySelectorAll('h2'), used = {};
    if (heads.length < 2) return;
    addItem('', 'Intro', null);
    heads.forEach(function (h) {
      var text = h.textContent.trim();
      h.id = idFrom(text, used);
      addItem(h.id, text, h);
      addCopyLink(h, h.id, text);
    });
    toc.hidden = false;
    toc.open = wide.matches;
    update();
  }

  // The reading line starts just under the top bar and drifts to the bottom of the
  // window as the page ends, so short last sections still get their turn.
  function update() {
    if (!items.length || !body.offsetParent) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(Math.max(window.pageYOffset / max, 0), 1) : 1;
    var top = barHeight() + 24;
    var line = top + p * (window.innerHeight - top);
    var starts = items.map(function (i) { return (i.el || body).getBoundingClientRect().top; });
    var at = 0;
    starts.forEach(function (y, i) { if (i && y <= line) at = i; });
    if (pinned) at = items.indexOf(pinned);
    items.forEach(function (i, n) {
      i.link.classList.toggle('active', n === at);
      if (n === at) i.link.setAttribute('aria-current', 'location'); else i.link.removeAttribute('aria-current');
    });
    var end = at + 1 < starts.length ? starts[at + 1] : body.getBoundingClientRect().bottom;
    var part = pinned ? 1 : Math.min(Math.max((line - starts[at]) / (end - starts[at]), 0), 1);
    var li = items[at].link.parentNode;
    fill.style.height = (li.offsetTop + part * li.offsetHeight) + 'px';
  }

  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (t) {
    window.addEventListener(t, function () { pinned = null; }, { passive: true });
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  toc.addEventListener('toggle', queue);
  wide.addEventListener('change', function () { toc.open = wide.matches; });

  return api;
})();
