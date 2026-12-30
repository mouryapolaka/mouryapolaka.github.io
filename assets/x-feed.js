/* Blog page: shows chosen posts from X in the "On X" panel, using X's own
   single-post embed. The posts are the links listed in posts/x-posts.json,
   shown in that order. (X's whole-profile embed returned no posts for this
   account, so it isn't used.) The plain profile link in the HTML stays until a
   post has drawn, and X is only contacted if there are posts to show. */
(function () {
  var box = document.getElementById('x-feed');
  if (!box) return;
  var link = box.querySelector('.row');
  var live = document.createElement('div');
  live.className = 'x-feed-live';
  box.insertBefore(live, link);
  var ids = [], started = false, shown = null, run = 0;

  function theme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function draw() {
    var t = theme(), mine = ++run;
    shown = t;
    link.hidden = false;
    live.innerHTML = '';
    ids.forEach(function (id) {
      var slot = document.createElement('div');
      live.appendChild(slot);
      window.twttr.widgets.createTweet(id, slot, { theme: t, dnt: true, align: 'center' })
        .then(function (el) { if (el && mine === run) link.hidden = true; })
        .catch(function () {});
    });
  }
  function start() {
    if (started) return;
    started = true;
    var s = document.createElement('script');
    s.src = 'https://platform.twitter.com/widgets.js';
    s.async = true;
    s.onload = function () { if (window.twttr && window.twttr.ready) window.twttr.ready(draw); };
    document.head.appendChild(s);
  }

  // Redraw in the other colours when the visitor switches theme.
  document.addEventListener('themechange', function () {
    if (shown && shown !== theme()) draw();
  });

  fetch('posts/x-posts.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (urls) {
      ids = urls.map(function (u) { var m = /\/status\/(\d+)/.exec(u); return m && m[1]; }).filter(Boolean);
      if (!ids.length) return;
      // Only contact X once the panel is close to being on screen.
      if (!('IntersectionObserver' in window)) { start(); return; }
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
      }, { rootMargin: '300px' });
      io.observe(box);
    })
    .catch(function () {});
})();
