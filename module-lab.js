'use strict';

function evidenceTable(rows) {
  return `<div class="evidence-table"><table><thead><tr>${rows[0].map(cell => `<th scope="col">${cell}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function renderProfileSimulation(root) {
  const profiles = [
    { name: 'Flat network', rows: [
      ['Employee', 'File server', 'Allowed on shared segment'],
      ['Guest', 'File server', 'Allowed on shared segment']
    ] },
    { name: 'Segmented with policy', rows: [
      ['Employee VLAN', 'File server', 'Allowed by employee rule'],
      ['Guest VLAN', 'File server', 'Blocked by guest rule']
    ] }
  ];
  root.innerHTML = `<p>Test each network profile against the same two file-service requests.</p>
    <div class="button-row">${profiles.map((profile, index) => `<button class="button subtle" type="button" data-profile="${index}" aria-pressed="false">Test ${profile.name.toLowerCase()}</button>`).join('')}</div>
    <div class="simulation-result" aria-live="polite"></div>`;
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-profile]');
    if (!button) return;
    for (const candidate of root.querySelectorAll('[data-profile]')) {
      candidate.setAttribute('aria-pressed', String(candidate === button));
    }
    const profile = profiles[Number(button.dataset.profile)];
    root.querySelector('.simulation-result').innerHTML = `<p class="field-label">${profile.name} results</p>${evidenceTable([['Source', 'Destination', 'Simulated result'], ...profile.rows])}`;
  });
}

function renderTrace(root, traces) {
  root.innerHTML = traces.map(([title, packets]) => `<section class="trace-card">
    <h4>${title}</h4><ol aria-live="polite">${packets.map(packet => `<li hidden>${packet}</li>`).join('')}</ol>
    <button type="button" class="button subtle">Reveal next event</button>
  </section>`).join('');
  for (const card of root.querySelectorAll('.trace-card')) {
    const reveal = card.querySelector('button');
    reveal.addEventListener('click', () => {
      card.querySelector('li[hidden]').hidden = false;
      if (!card.querySelector('li[hidden]')) {
        reveal.disabled = true;
        reveal.textContent = 'Trace revealed';
      }
    });
  }
}

function renderModuleLab(root, lesson, state, onChange) {
  root.innerHTML = `
    <div class="section-heading"><div><p class="kicker">Interactive lab</p><h2 id="lab-title">Northstar evidence lab</h2></div><span class="tag" data-lab-count></span></div>
    <p>Use the prepared Northstar records to complete each task. Your answers update the lesson progress.</p>
    <details class="hint"><summary>Show hint</summary><p>${lesson.hint}</p></details>
    <div data-exercises></div>
    <button class="button subtle" type="button" data-reset-lab>Reset lab</button>
    <p class="step-text" role="status" data-lab-status></p>`;

  const exercises = root.querySelector('[data-exercises]');
  function updateCount() {
    root.querySelector('[data-lab-count]').textContent = `${state.solved.length} / ${lesson.lab.length} tasks solved`;
  }

  function showTasks() {
    updateCount();
    exercises.innerHTML = lesson.lab.map((task, index) => `
      <section class="lab-task" aria-labelledby="task-${index}">
        <h3 id="task-${index}">${index + 1}. ${task.prompt}</h3>
        ${task.table ? evidenceTable(task.table) : ''}
        ${task.simulation ? '<div class="simulation"></div>' : ''}
        ${task.trace ? '<div class="trace-grid"></div>' : ''}
        <div class="button-row task-choices">${(task.sequence || task.choices).map((choice, number) =>
          `<button class="button subtle" type="button" data-choice="${number}">${choice}</button>`).join('')}</div>
        ${task.sequence ? '<p class="sequence-order" role="status">Order: choose the first message.</p><button type="button" class="text-button" data-clear>Clear order</button>' : ''}
        <p class="feedback" role="status" hidden></p>
      </section>`).join('');
    lesson.lab.forEach((task, index) => {
      const card = exercises.children[index];
      const feedback = card.querySelector('.feedback');
      if (task.simulation) renderProfileSimulation(card.querySelector('.simulation'));
      if (task.trace) renderTrace(card.querySelector('.trace-grid'), task.trace);

      const buttons = [...card.querySelectorAll('[data-choice]')];
      let sequence = [];
      function result(correct) {
        const wasSolved = state.solved.includes(index);
        if (correct && !wasSolved) state.solved.push(index);
        if (!correct && wasSolved) state.solved = state.solved.filter(number => number !== index);
        feedback.hidden = false;
        feedback.dataset.result = correct ? 'correct' : 'retry';
        feedback.textContent = `${correct ? 'Correct.' : 'Try again.'} ${task.explanation}`;
        updateCount();
        onChange();
      }
      if (state.solved.includes(index)) {
        feedback.hidden = false;
        feedback.dataset.result = 'correct';
        feedback.textContent = `Solved. ${task.explanation}`;
      }
      if (task.sequence) {
        const order = card.querySelector('.sequence-order');
        card.querySelector('[data-clear]').addEventListener('click', () => {
          sequence = [];
          for (const button of buttons) button.disabled = false;
          order.textContent = 'Order: choose the first message.';
          feedback.hidden = true;
          state.solved = state.solved.filter(number => number !== index);
          updateCount();
          onChange();
        });
        buttons.forEach((button, number) => button.addEventListener('click', () => {
          sequence.push(number);
          button.disabled = true;
          order.textContent = `Order: ${sequence.map(position => task.sequence[position]).join(' → ')}`;
          if (sequence.length === buttons.length) result(sequence.every((position, step) => position === task.order[step]));
          (buttons.find(candidate => !candidate.disabled) || card.querySelector('[data-clear]')).focus();
        }));
      } else {
        buttons.forEach((button, number) => button.addEventListener('click', () => {
          buttons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
          result(number === task.answer);
        }));
      }
    });
  }

  root.querySelector('[data-reset-lab]').addEventListener('click', () => {
    state.solved = [];
    root.querySelector('.hint').open = false;
    showTasks();
    onChange();
    root.querySelector('[data-lab-status]').textContent = 'Lab reset.';
  });
  showTasks();
}
