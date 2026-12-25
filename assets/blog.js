/* Blog: loads posts.json, renders the index and individual Markdown posts.
   Routing is hash-based: blog.html#<slug> opens a post, blog.html#<slug>/<section> opens it
   at a heading, and blog.html (or #) shows the list. */
(function () {
  var listEl = document.getElementById('blog-list');
  var postEl = document.getElementById('blog-post');
  var indexEl = document.getElementById('post-index');
  var POSTS = [];

  // Teach marked about $…$ and $$…$$ so their contents aren't mangled as Markdown,
  // and render them with KaTeX at parse time.
  if (window.marked && window.katex && marked.use) {
    marked.use({
      extensions: [
        {
          name: 'blockMath', level: 'block',
          start: function (src) { var i = src.indexOf('$$'); return i < 0 ? undefined : i; },
          tokenizer: function (src) {
            var m = /^\$\$([\s\S]+?)\$\$/.exec(src);
            if (m) return { type: 'blockMath', raw: m[0], text: m[1].trim() };
          },
          renderer: function (t) {
            try { return katex.renderToString(t.text, { displayMode: true, throwOnError: false }); }
            catch (e) { return t.raw; }
          }
        },
        {
          name: 'inlineMath', level: 'inline',
          start: function (src) { var i = src.indexOf('$'); return i < 0 ? undefined : i; },
          tokenizer: function (src) {
            var m = /^\$([^\$\n]+?)\$/.exec(src);
            if (m) return { type: 'inlineMath', raw: m[0], text: m[1].trim() };
          },
          renderer: function (t) {
            try { return katex.renderToString(t.text, { displayMode: false, throwOnError: false }); }
            catch (e) { return t.raw; }
          }
        }
      ]
    });
  }

  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-AU', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function setHljsTheme() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var l = document.getElementById('hljs-light'), d = document.getElementById('hljs-dark');
    if (l) l.disabled = dark;
    if (d) d.disabled = !dark;
  }
  document.addEventListener('themechange', setHljsTheme);
  setHljsTheme();

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tagsHtml(tags) {
    return (tags || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
  }
  var ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var ICON_TAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>';
  function prop(icon, key, val) {
    return '<div class="prop"><div class="prop-key">' + icon + key + '</div><div class="prop-val">' + val + '</div></div>';
  }

  function renderIndex() {
    var count = document.getElementById('post-count');
    if (count) count.textContent = POSTS.length + (POSTS.length === 1 ? ' post' : ' posts');
    if (!POSTS.length) { indexEl.innerHTML = '<p class="empty">No posts yet. Stay tuned, more to come soon.</p>'; return; }
    indexEl.innerHTML = POSTS.map(function (p) {
      var tags = tagsHtml(p.tags);
      return '<a class="row" href="#' + encodeURIComponent(p.slug) + '">' +
        '<div class="row-meta"><span>' + esc(p.date) + '</span><span>' + esc(p.reading || '') + '</span></div>' +
        '<div class="row-title">' + esc(p.title) + '</div>' +
        (p.summary ? '<div class="row-sub">' + esc(p.summary) + '</div>' : '') +
        (tags ? '<div class="tags">' + tags + '</div>' : '') +
        '</a>';
    }).join('');
  }

  function showList() {
    postEl.hidden = true;
    listEl.hidden = false;
    document.title = 'Mourya Polaka · Blog';
    window.scrollTo(0, 0);
  }

  function showPost(slug, section) {
    var meta = POSTS.filter(function (p) { return p.slug === slug; })[0];
    if (!meta) { location.hash = ''; return; }
    listEl.hidden = true;
    postEl.hidden = false;
    document.getElementById('post-title').textContent = meta.title;
    var summary = document.getElementById('post-summary');
    summary.textContent = meta.summary || '';
    summary.hidden = !meta.summary;
    var props = prop(ICON_CAL, 'Date', esc(fmtDate(meta.date)));
    if (meta.reading) props += prop(ICON_CLOCK, 'Reading time', esc(meta.reading));
    if (meta.tags && meta.tags.length) props += prop(ICON_TAG, 'Tags', '<span class="tags">' + tagsHtml(meta.tags) + '</span>');
    document.getElementById('post-props').innerHTML = props;
    var body = document.getElementById('post-body');
    body.innerHTML = '<p class="empty">Loading…</p>';
    PostToc.clear();
    document.title = meta.title + ' · Mourya Polaka';
    window.scrollTo(0, 0);

    fetch('posts/' + encodeURIComponent(slug) + '.md', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (md) {
        body.innerHTML = (window.marked ? marked.parse(md) : esc(md).replace(/\n/g, '<br>'));
        if (window.hljs) body.querySelectorAll('pre code').forEach(function (b) { try { hljs.highlightElement(b); } catch (e) {} });
        PostToc.build(slug);
        if (section) PostToc.goTo(section);
      })
      .catch(function () {
        body.innerHTML = '<p class="empty">Sorry, this post could not be loaded.</p>';
      });
  }

  function route() {
    var parts = decodeURIComponent((location.hash || '').replace(/^#\/?/, '').trim()).split('/');
    if (parts[0]) showPost(parts[0], parts[1]); else showList();
  }

  window.addEventListener('hashchange', route);

  fetch('posts/posts.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      POSTS = (data || []).slice().sort(function (a, b) { return (a.date < b.date) ? 1 : -1; });
      renderIndex();
      route();
    })
    .catch(function () {
      indexEl.innerHTML = '<p class="empty">Could not load posts.</p>';
    });
})();
