// Booking form for the static pages. Mirrors onSubmit in index.html: keep the two in step.
(function () {
  var form = document.getElementById('booking');
  if (!form) return;
  var free = [
      'gmail.com','googlemail.com','yahoo.com','yahoo.co.uk','ymail.com','hotmail.com',
      'hotmail.co.uk','outlook.com','live.com','msn.com','icloud.com','me.com','mac.com',
      'aol.com','proton.me','protonmail.com','pm.me','gmx.com','mail.com','yandex.com',
      'zoho.com','fastmail.com','hey.com','inbox.com'
    ];
  var labels = { 'under-20k': 'Under $20k / month', '20k-50k': '$20k – $50k / month', 'over-50k': 'Over $50k / month' };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.namedItem('name').value.trim(), email = f.namedItem('email').value.trim();
    var phone = f.namedItem('phone').value.trim(), budget = f.namedItem('budget').value;
    var errors = {};
    if (!name) errors.name = 'Please tell us your name.';
    if (!email) errors.email = 'Please enter your email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'That doesn’t look like a valid email.';
    else if (free.indexOf(email.split('@')[1].toLowerCase()) !== -1) errors.email = 'Please use your work email — no personal inboxes.';
    if (!budget) errors.budget = 'Pick a budget range.';
    form.querySelectorAll('[data-err]').forEach(function (el) {
      el.textContent = errors[el.dataset.err] || '';
      el.hidden = !errors[el.dataset.err];
    });
    if (Object.keys(errors).length) return;

    var parts = name.split(' ');
    var field = function (n, v) { return { objectTypeId: '0-1', name: n, value: v }; };
    fetch('https://api.hsforms.com/submissions/v3/integration/submit/20186877/3fdcca07-339f-487a-a407-170a3e27228f', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: [field('firstname', parts[0]), field('lastname', parts.slice(1).join(' ')), field('email', email),
          field('phone', phone), field('message', 'Monthly budget: ' + labels[budget])],
        context: { pageUri: location.href, pageName: document.title }
      })
    }).catch(function () {});
    try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'Meeting request', budget: budget }); } catch (err) {}
    try { if (window.gtag) window.gtag('event', 'generate_lead', { budget: budget }); } catch (err) {}
    document.getElementById('booked-name').textContent = parts[0];
    form.hidden = true;
    document.getElementById('booked').hidden = false;
  });
})();
