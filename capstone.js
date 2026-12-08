'use strict';

const reportFields = [
  ['finding', 'Finding', 'Name the affected source, destination, and service.'],
  ['evidence', 'Evidence', 'Cite record IDs and explain what the observations show.'],
  ['recommendation', 'Recommendation', 'State the change you would request and which access should be preserved.'],
  ['verification', 'Verification', 'Describe what should happen when employees and guests retry.']
];
const reportLimit = 240;

const capstoneLesson = {
  objective: 'Use network evidence to identify an access-policy exception and write a recommendation a network administrator can verify.',
  hint: 'Compare the intended policy with the transport evidence. A completed connection is stronger evidence of reachability than an unanswered ping.',
  lab: [
    question('Which observation conflicts with Northstar’s policy?', ['Employee workstation reaches the file server', 'Guest device reaches the file server’s SMB port', 'Guest device receives no reply from the file server’s alternate port'], 1, 'Policy N1 denies guest access to the file server’s SMB service. Packet sample P2 and inventory row I2 both show that TCP port was reachable from the guest subnet.'),
    question('What does the evidence establish about the files themselves?', ['The guest read a file', 'The guest had permission to edit files', 'The guest established a TCP connection, while file access is unverified'], 2, 'The handshake establishes transport reachability. There is no SMB authentication or file-operation evidence in the samples.'),
    question('Which change would address the exception while preserving office access?', ['Restrict guest-to-file-server TCP 445 at the routing boundary and retain employee access', 'Disable SMB for all users', 'Rename the guest network'], 0, 'A rule scoped to the guest source, file server destination, and SMB port directly addresses the policy conflict while preserving authorized employee access.')
  ],
  quiz: [
    question('Which subnet contains the guest device at 192.168.30.18/24?', ['192.168.20.0/24', '192.168.30.0/24', '192.168.10.0/24'], 1, 'The first 24 address bits identify the guest network in this exercise.'),
    question('How should you report the file server’s SMB version?', ['Unknown in this evidence', 'Confirmed to be the latest', 'Confirmed by port 445 alone'], 0, 'The inventory identifies the service but contains no verified software version.'),
    question('Which repeat test verifies the change?', ['Ping the file server from a guest device only', 'Check whether the server name still resolves', 'Verify guest TCP 445 is blocked and employee file access still works'], 2, 'The paired check covers the denied path and the business access the policy must preserve.')
  ]
};

function normalizeReport(saved) {
  const report = Object.fromEntries(reportFields.map(([key]) => [
    key, typeof saved?.report?.[key] === 'string' ? saved.report[key].slice(0, reportLimit) : ''
  ]));
  return { report, reportReady: saved?.reportReady === true && reportFields.every(([key]) => report[key].trim()) };
}

function renderCapstone(root, lesson, state, onChange) {
  const packets = [
    ['P1', 'Employee → file server · TCP 445', 'SYN → SYN-ACK → ACK', 'Connection established from the employee subnet.'],
    ['P2', 'Guest → file server · TCP 445', 'SYN → SYN-ACK → ACK', 'Connection also established from the guest subnet. The capture ends after the handshake.'],
    ['P3', 'Guest → file server · TCP 8443', 'SYN → no reply observed', 'The capture does not establish what caused the silence.']
  ];
  const inventory = [
    ['Record', 'Source', 'Destination', 'Observed', 'Version'],
    ['I1', 'Employees', '192.168.20.50 · TCP 445', 'Open · SMB', 'Unknown'],
    ['I2', 'Guests', '192.168.20.50 · TCP 445', 'Open · SMB', 'Unknown'],
    ['I3', 'Guests', '192.168.20.50 · TCP 8443', 'Filtered in saved report', 'Unknown']
  ];

  root.innerHTML = `
    <div class="page-intro"><p class="kicker">Capstone · Northstar Studio</p><h1>${lesson.title}</h1><p>${lesson.objective}</p><span class="tag available" id="lesson-status">${lessonStatus(lesson.route)}</span></div>
    <section class="panel lesson-content">
      <h2>Investigate a guest-network exception</h2>
      <p>Northstar Studio recently separated guest Wi-Fi from its employee and server networks. Review this simulated case file and tell the network team whether the file service matches the access policy.</p>
      <div class="case-map" role="group" aria-label="Employee and guest subnets connect through the router and firewall to the server subnet.">
        <div class="case-sources"><div><strong>Employees</strong><span>192.168.10.0/24</span><span>Workstation · 192.168.10.24</span></div>
        <div><strong>Guests</strong><span>192.168.30.0/24</span><span>Guest device · 192.168.30.18</span></div></div>
        <div class="case-boundary"><strong>Router and firewall</strong><span>Inter-subnet access policy</span></div>
        <div class="case-server"><strong>Servers · 192.168.20.0/24</strong><span>File server · 192.168.20.50</span></div>
      </div>
      <p class="capstone-policy"><strong>N1 · File access policy.</strong> Employees may use Server Message Block (SMB) file sharing on Transmission Control Protocol (TCP) port 445. Guests are denied access to that service.</p>
    </section>
    <section class="panel lesson-content"><h2>Inspect the evidence</h2>
      <p>Expand the prepared packet samples, then compare the findings with the service inventory.</p>
      <div class="case-packets">${packets.map(([id, path, trace, observation]) => `<details><summary><strong>${id}</strong> · ${path}</summary><p><code>${trace}</code></p><p>${observation}</p></details>`).join('')}</div>
      <h3>Service inventory excerpt</h3>${evidenceTable(inventory)}
    </section>
    <section class="panel lesson-content" id="module-lab" aria-labelledby="lab-title"></section>
    <section class="panel lesson-content" aria-labelledby="quiz-heading"><h2 id="quiz-heading">Knowledge check</h2><div id="quiz"></div></section>
    <section class="panel lesson-content" aria-labelledby="report-heading"><h2 id="report-heading">Write your one-page report</h2>
      <p>Answer the lab and knowledge check, then save your report to complete the capstone. Your draft stays in this browser.</p>
      <form id="case-form">
        <div class="report-fields">${reportFields.map(([key, label, guide]) => `<label for="report-${key}"><strong>${label}</strong><span id="guide-${key}">${guide}</span><textarea id="report-${key}" name="${key}" maxlength="${reportLimit}" rows="3" required aria-describedby="guide-${key}"></textarea></label>`).join('')}</div>
        <div class="button-row"><button type="submit" class="button primary">Save report</button><button id="print-report" type="button" class="button subtle" disabled>Print / Save PDF</button><button id="download-report" type="button" class="button subtle" disabled>Download HTML report</button></div>
        <p class="step-text" id="report-status" role="status"></p>
      </form>
      <details class="hint case-model"><summary>View model report</summary>
        <dl><dt>Finding</dt><dd>Guests can establish a TCP connection to the file server’s SMB port, contrary to policy N1.</dd>
        <dt>Evidence</dt><dd>P2 records the completed handshake. I2 lists 445/TCP as open from the guest subnet. File access and SMB version remain unverified.</dd>
        <dt>Recommendation</dt><dd>Restrict guest traffic to 192.168.20.50 on TCP 445 at the routing boundary. Preserve the employee rule.</dd>
        <dt>Verification</dt><dd>Repeat the checks from both subnets. Guests should be blocked and employees should still be able to open an authorized share.</dd></dl>
      </details>
    </section>
    <article class="capstone-export"><h1>Northstar Studio · Network review</h1><p>CNP Network Lab · Simulated capstone</p>
      ${reportFields.map(([key, label]) => `<section><h2>${label}</h2><p data-report="${key}"></p></section>`).join('')}
    </article>
    <section class="panel lesson-content"><h2>Review the concepts</h2><div class="resource-grid">${resourceCards(lesson.refs)}</div></section>
    <nav class="lesson-pagination" aria-label="Lesson navigation"><a class="button subtle" href="#roadmap">Back to curriculum</a></nav>`;

  renderModuleLab(root.querySelector('#module-lab'), lesson, state, onChange);
  renderQuiz(root.querySelector('#quiz'), lesson.quiz, state);
  setupReport(root, state, onChange);
}

function setupReport(root, state, onChange) {
  const form = root.querySelector('#case-form');
  const status = root.querySelector('#report-status');
  const print = root.querySelector('#print-report');
  const download = root.querySelector('#download-report');
  const exported = root.querySelector('.capstone-export');
  const fields = reportFields.map(([key]) => form.elements.namedItem(key));

  function updateExport() {
    print.disabled = download.disabled = !state.reportReady;
    status.textContent = state.reportReady ? 'Report ready to export.' : '';
    for (const field of fields) exported.querySelector(`[data-report="${field.name}"]`).textContent = state.report[field.name].trim();
  }

  for (const field of fields) field.value = state.report[field.name];
  updateExport();

  form.addEventListener('input', event => {
    const field = event.target;
    field.setCustomValidity('');
    state.report[field.name] = field.value;
    state.reportReady = false;
    updateExport();
    onChange();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of fields) field.setCustomValidity(field.value.trim() ? '' : 'Enter a short response.');
    if (!form.reportValidity()) return;
    state.reportReady = true;
    updateExport();
    onChange();
  });
  print.addEventListener('click', () => window.print());
  download.addEventListener('click', () => {
    const html = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Northstar Studio · Network review</title>
      <style>body{font:16px/1.45 system-ui,sans-serif;max-width:44rem;margin:2rem auto;padding:0 1rem;color:#142131}h1,h2{line-height:1.2}h2{font-size:1.05rem}p{overflow-wrap:anywhere}section{break-inside:avoid}@page{margin:18mm}</style>
      <article>${exported.innerHTML}</article></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'northstar-network-review.html';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
