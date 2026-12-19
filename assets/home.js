/* About page: shows the three newest posts from posts/posts.json and the post count. */
(function () {
  var el = document.getElementById('latest');
  if (!el) return;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  fetch('posts/posts.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (posts) {
      var n = (posts || []).length, c = document.getElementById('postCount'), w = document.getElementById('postWord');
      if (c) c.textContent = n;
      if (w) w.textContent = n === 1 ? 'post' : 'posts';
      posts = (posts || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 3);
      if (!posts.length) { el.innerHTML = '<p class="empty">No posts yet.</p>'; return; }
      el.innerHTML = posts.map(function (p) {
        return '<a class="row" href="blog.html#' + encodeURIComponent(p.slug) + '">' +
          '<div class="row-meta"><span>' + esc(p.date) + '</span><span>' + esc(p.reading || '') + '</span></div>' +
          '<div class="row-title">' + esc(p.title) + '</div>' +
          (p.summary ? '<div class="row-sub">' + esc(p.summary) + '</div>' : '') +
          '</a>';
      }).join('');
    })
    .catch(function () { el.innerHTML = '<p class="empty">Could not load posts.</p>'; });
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
