/* About page: the "Latest" box shows the three newest items across research,
   projects and blog posts, and fills in the post count for the stat cards.
   Research and project rows give their date in a data-date attribute
   (YYYY-MM or YYYY-MM-DD); posts use the date in posts/posts.json. */
(function () {
  var el = document.getElementById('latest');
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.json(); }).catch(function () { return []; });
  }
  function rowsFrom(url, kind) {
    return fetch(url, { cache: 'no-cache' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        return Array.prototype.map.call(doc.querySelectorAll('.row[data-date]'), function (row) {
          var t = row.querySelector('.row-title');
          var a = t && t.querySelector('a[href]');
          var sub = row.querySelector('.row-sub');
          return {
            date: row.getAttribute('data-date'),
            kind: kind,
            title: t ? t.textContent.trim() : '',
            sub: sub ? sub.textContent.trim() : '',
            href: a ? a.getAttribute('href') : url,
            external: !!a
          };
        });
      })
      .catch(function () { return []; });
  }
  Promise.all([getJSON('posts/posts.json'), rowsFrom('research.html', 'Research'), rowsFrom('projects.html', 'Project')])
    .then(function (res) {
      var posts = res[0] || [];
      var c = document.getElementById('postCount'), w = document.getElementById('postWord');
      if (c) c.textContent = posts.length;
      if (w) w.textContent = posts.length === 1 ? 'post' : 'posts';
      if (!el) return;
      var items = posts.map(function (p) {
        return { date: p.date, kind: 'Post', title: p.title, sub: p.summary, href: 'blog.html#' + encodeURIComponent(p.slug), external: false };
      }).concat(res[1], res[2]);
      items = items.filter(function (i) { return i.date && i.title; })
        .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; })
        .slice(0, 3);
      if (!items.length) { el.innerHTML = '<p class="empty">Nothing here yet. Stay tuned, more to come soon.</p>'; return; }
      el.innerHTML = items.map(function (i) {
        return '<a class="row" href="' + esc(i.href) + '"' + (i.external ? ' target="_blank" rel="noopener"' : '') + '>' +
          '<div class="row-meta"><span>' + esc(i.date) + '</span><span>' + esc(i.kind) + '</span></div>' +
          '<div class="row-title">' + esc(i.title) + '</div>' +
          (i.sub ? '<div class="row-sub">' + esc(i.sub) + '</div>' : '') +
          '</a>';
      }).join('');
    });
})();

/* "See my education and experience": a slow, eased scroll instead of a jump. */
(function () {
  var link = document.querySelector('a.text-link[href^="#"]');
  if (!link) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  link.addEventListener('click', function (e) {
    var target = document.querySelector(link.getAttribute('href'));
    if (!target || reduce) return;
    e.preventDefault();
    var bar = document.querySelector('.topbar');
    var offset = (bar ? bar.offsetHeight : 0) + 20;
    var start = window.pageYOffset;
    var end = target.getBoundingClientRect().top + start - offset;
    var duration = 1300, t0 = null;
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min((now - t0) / duration, 1);
      window.scrollTo(0, start + (end - start) * ease(p));
      if (p < 1) requestAnimationFrame(step);
      else if (history.replaceState) history.replaceState(null, '', link.getAttribute('href'));
    }
    requestAnimationFrame(step);
  });
})();
