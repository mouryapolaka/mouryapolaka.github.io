/* Blog: loads posts.json, renders the index and individual Markdown posts.
   Routing is hash-based: blog.html#<slug> opens a post, blog.html (or #) shows the list. */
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

  function renderIndex() {
    if (!POSTS.length) { indexEl.innerHTML = '<p class="muted">No posts yet — check back soon.</p>'; return; }
    var html = '';
    POSTS.forEach(function (p) {
      var tags = (p.tags || []).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
      html += '<a class="post-item" href="#' + p.slug + '">' +
        '<div class="meta"><span>' + fmtDate(p.date) + '</span>' + (p.reading ? '<span>· ' + p.reading + '</span>' : '') + '</div>' +
        '<h3>' + p.title + '</h3>' +
        '<p>' + (p.summary || '') + '</p>' +
        (tags ? '<div class="tags" style="margin-top:12px">' + tags + '</div>' : '') +
        '</a>';
    });
    indexEl.innerHTML = html;
  }

  function showList() {
    postEl.hidden = true;
    listEl.hidden = false;
    document.title = 'Blog — Mourya Polaka';
    window.scrollTo(0, 0);
  }

  function showPost(slug) {
    var meta = POSTS.filter(function (p) { return p.slug === slug; })[0];
    if (!meta) { location.hash = ''; return; }
    listEl.hidden = true;
    postEl.hidden = false;
    document.getElementById('post-title').textContent = meta.title;
    document.getElementById('post-meta').innerHTML = '<span>' + fmtDate(meta.date) + '</span>' + (meta.reading ? '<span>· ' + meta.reading + '</span>' : '');
    document.getElementById('post-tags').innerHTML = (meta.tags || []).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('');
    var body = document.getElementById('post-body');
    body.innerHTML = '<p class="muted">Loading…</p>';
    document.title = meta.title + ' — Mourya Polaka';
    window.scrollTo(0, 0);

    fetch('posts/' + slug + '.md', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (md) {
        body.innerHTML = (window.marked ? marked.parse(md) : md.replace(/\n/g, '<br>'));
        if (window.hljs) body.querySelectorAll('pre code').forEach(function (b) { try { hljs.highlightElement(b); } catch (e) {} });
      })
      .catch(function () {
        body.innerHTML = '<p class="muted">Sorry — this post could not be loaded.</p>';
      });
  }

  function route() {
    var slug = decodeURIComponent((location.hash || '').replace(/^#\/?/, '').trim());
    if (slug) showPost(slug); else showList();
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
      indexEl.innerHTML = '<p class="muted">Could not load posts.</p>';
    });
})();
