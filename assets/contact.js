/* Contact form: sends the message through Formspree without leaving the page.
   The only setting is the form's action URL in index.html (https://formspree.io/f/<form id>).
   That form ID is public by design. No keys, tokens or email addresses belong in this file. */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var status = document.getElementById('contactStatus');
  var button = document.getElementById('contactSubmit');
  var configured = !/YOUR_FORM_ID/.test(form.getAttribute('action') || '');

  function show(msg, kind) {
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  if (!configured) {
    show('The contact form is not set up yet.', 'error');
    button.disabled = true;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!configured) return;

    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var message = form.elements.message.value.trim();
    if (!name || !email || !message) { show('Please fill in your name, email and message.', 'error'); return; }
    if (!form.elements.email.checkValidity()) { show('That email address does not look right.', 'error'); return; }

    button.disabled = true;
    button.textContent = 'Sending…';
    show('');

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (r) {
        if (r.ok) {
          form.reset();
          show('Thanks! Your message is on its way.', 'success');
          return;
        }
        return r.json().catch(function () { return {}; }).then(function (data) {
          var detail = data && data.errors && data.errors.length ? data.errors.map(function (x) { return x.message; }).join(' ') : '';
          show('Sorry, your message could not be sent. ' + (detail || 'Please try again in a moment.'), 'error');
        });
      })
      .catch(function () {
        show('Sorry, your message could not be sent. Please check your connection and try again.', 'error');
      })
      .then(function () {
        button.disabled = false;
        button.textContent = 'Send message';
      });
  });
})();
