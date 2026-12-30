/* Blog page: shows the latest posts from X in the "On X" panel, using X's own
   timeline embed. The plain link in the HTML stays until the timeline has drawn,
   so if X is blocked, slow or down, visitors still get a link to the profile.
   The account comes from data-handle on #x-feed. */
(function () {
  var box = document.getElementById('x-feed');
  if (!box) return;
  var link = box.querySelector('.row');
  var live = document.createElement('div');
  live.className = 'x-feed-live pending';
  box.appendChild(live);
  var started = false, shown = null, run = 0;

  function theme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function fallback() {
    link.hidden = false;
    live.classList.add('pending');
  }
  function draw() {
    if (!window.twttr || !window.twttr.widgets) return;
    var t = theme(), mine = ++run;
    shown = t;
    fallback();
    live.innerHTML = '';
    var slot = document.createElement('div');
    live.appendChild(slot);
    window.twttr.widgets.createTimeline(
      { sourceType: 'profile', screenName: box.getAttribute('data-handle') },
      slot,
      { theme: t, height: 600, dnt: true, chrome: 'noheader nofooter noborders transparent' }
    ).then(function (el) {
      if (mine !== run || !el || el.offsetHeight < 60) return;
      live.classList.remove('pending');
      link.hidden = true;
    }).catch(function () {});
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

  // Only contact X once the panel is close to being on screen.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
    }, { rootMargin: '300px' });
    io.observe(box);
  } else start();
})();
