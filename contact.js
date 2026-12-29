(() => {
  'use strict';
  const email = 'luckyllemos0909@gmail.com';
  const form = document.getElementById('inquiry-form');
  const copy = document.getElementById('copy-email');
  const status = document.getElementById('contact-status');
  form.hidden = false;
  if (navigator.clipboard?.writeText) copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Could not copy automatically. Select the email address above.';
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const line = value => String(value).replace(/[\r\n]+/g,' ').trim();
    const subject = 'Portfolio inquiry: ' + line(values.get('topic'));
    const body = 'Hi Lucky,\n\n' + String(values.get('message')).trim() + '\n\nRegards,\n' + line(values.get('name')) + '\n' + line(values.get('email'));
    location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Email draft requested. Review and send it in your email app.';
  });
})();
