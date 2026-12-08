'use strict';

const certificateNameLimit = 80;
const certificateDateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'long',
  timeZone: 'UTC'
});

function cleanCertificateName(value) {
  return typeof value === 'string' ? value.replace(/\s+/gu, ' ').trim().slice(0, certificateNameLimit).trim() : '';
}

function normalizeCertificate(saved) {
  const name = cleanCertificateName(saved?.name);
  const issued = normalizeDailySolved([saved?.issued])[0] || '';
  return name && issued ? { name, issued } : { name: '', issued: '' };
}

function certificateAvailable() {
  return completedCount([...lessons.values()]) === lessons.size;
}

function certificateNotice() {
  return certificateAvailable() ? `<section class="panel certificate-notice" aria-labelledby="certificate-notice-title">
    <div><h2 id="certificate-notice-title">Your certificate is ready</h2><p>All ${lessons.size} lessons are complete.</p></div>
    <a class="button primary" href="#certificate">Get your certificate</a>
  </section>` : '';
}

function renderCertificate(root, state, save) {
  const done = completedCount([...lessons.values()]);
  const ready = certificateAvailable();
  const next = [...lessons.values()].find(lesson => lessonStatus(lesson.route) !== 'Complete');
  const heading = '<div class="page-intro"><p class="kicker">CNP Network Lab</p><h1>Completion Certificate</h1></div>';
  if (!ready) {
    root.innerHTML = `${heading}<section class="panel lesson-content certificate-locked" aria-labelledby="certificate-locked-title">
      <h2 id="certificate-locked-title">Finish the course to unlock your certificate</h2>
      <p>Complete all ${lessons.size} lessons, including the report capstone. You’ve completed <strong>${done} of ${lessons.size}</strong>.</p>
      <progress value="${done}" max="${lessons.size}" aria-label="Lessons completed"></progress>
      <div class="button-row"><a class="button primary" href="#${next.route}">Continue learning</a><a class="button subtle" href="#roadmap">View curriculum</a></div>
    </section>`;
    return;
  }

  root.innerHTML = `${heading}<section class="panel lesson-content certificate-controls" aria-labelledby="certificate-controls-title">
    <h2 id="certificate-controls-title">Personalize your certificate</h2>
    <form id="certificate-form">
      <label for="certificate-name">Name as it should appear</label>
      <input type="text" id="certificate-name" maxlength="${certificateNameLimit}" autocomplete="name" required aria-describedby="certificate-name-help">
      <p id="certificate-name-help">Your name stays in this browser. Choose <strong>Print / Save PDF</strong> after generating the preview.</p>
      <div class="button-row"><button type="submit" class="button primary">Generate certificate</button><button type="button" id="print-certificate" class="button subtle" disabled>Print / Save PDF</button></div>
      <p id="certificate-result" role="status"></p>
    </form>
  </section>
  <section class="certificate-preview" aria-labelledby="certificate-preview-title" hidden>
    <div class="certificate-document">
      <span class="certificate-emblem" aria-hidden="true">✦</span>
      <p class="certificate-brand">CNP NETWORK LAB</p>
      <h2 id="certificate-preview-title">Certificate of Completion</h2>
      <p class="certificate-awarded">Presented to</p>
      <p class="certificate-recipient"></p>
      <p class="certificate-description">for completing the self-paced course in enterprise networking and defensive security, including ${lessons.size} lessons, practical simulations, and the Northstar Studio report capstone.</p>
      <div class="certificate-meta">
        <div><span>Issued on</span><time></time></div>
        <div><span>Issued by</span><strong>CNP Network Lab</strong></div>
      </div>
    </div>
  </section>`;

  const form = root.querySelector('#certificate-form');
  const field = root.querySelector('#certificate-name');
  const print = root.querySelector('#print-certificate');
  const preview = root.querySelector('.certificate-preview');
  const result = root.querySelector('#certificate-result');
  field.value = state.name;

  function refreshCertificate() {
    const currentName = cleanCertificateName(field.value);
    const canPrint = certificateAvailable() && Boolean(state.issued && state.name && currentName === state.name);
    print.disabled = !canPrint;
    preview.hidden = !state.issued;
    const recipient = preview.querySelector('.certificate-recipient');
    recipient.textContent = state.name;
    recipient.classList.toggle('recipient-long', state.name.length > 42);
    const date = preview.querySelector('time');
    date.dateTime = state.issued;
    date.textContent = state.issued ? certificateDateFormat.format(dailyOrdinal(state.issued) * dayMs) : '';
  }

  field.addEventListener('input', () => {
    field.setCustomValidity('');
    result.textContent = state.issued && cleanCertificateName(field.value) !== state.name
      ? 'Generate again to use your edited name.' : '';
    refreshCertificate();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!certificateAvailable()) return;
    const name = cleanCertificateName(field.value);
    if (!name) {
      field.setCustomValidity('Enter the name to print on the certificate.');
      field.reportValidity();
      return;
    }
    state.name = name;
    state.issued ||= dailyDate();
    field.value = name;
    save();
    refreshCertificate();
    result.textContent = 'Certificate ready to print.';
  });

  print.addEventListener('click', () => {
    if (!certificateAvailable() || print.disabled) return;
    window.print();
  });

  refreshCertificate();
}
