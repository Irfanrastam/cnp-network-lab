'use strict';

const incidentSources = {
  guest: { label: 'Guest laptop', address: '192.168.30.18', segment: 'Guest Wi-Fi' },
  employee: { label: 'Employee workstation', address: '192.168.10.24', segment: 'Employee network' }
};
const incidentPolicies = {
  legacy: { label: 'Keep the legacy allow rule', rule: 'LEGACY-ALLOW', description: 'Guest and employee traffic may reach the file server.' },
  denyAll: { label: 'Block both networks', rule: 'DENY-FILE-SHARE', description: 'Guest and employee traffic are both denied access to the file server.' },
  guestOnly: { label: 'Block guests, allow employees', rule: '', description: 'Guest connections are denied. Employees retain file-server access.' }
};
const incidentServer = '192.168.20.50';

function incidentDecision(policy, source) {
  const allowed = policy === 'legacy' || (policy === 'guestOnly' && source === 'employee');
  const rule = incidentPolicies[policy].rule || (allowed ? 'EMPLOYEE-FILES-ALLOW' : 'GUEST-FILES-DENY');
  return { allowed, rule };
}

function normalizeIncident(saved) {
  const prediction = ['allow', 'block'].includes(saved?.prediction) ? saved.prediction : '';
  const observed = Boolean(prediction && saved?.observed === true);
  const policy = observed && Object.hasOwn(incidentPolicies, saved?.policy) ? saved.policy : '';
  const tested = policy && Array.isArray(saved.tested)
    ? Object.keys(incidentSources).filter(source => saved.tested.includes(source)) : [];
  return { prediction, observed, policy, tested };
}

function incidentSolved(state) {
  return state.tested.length === Object.keys(incidentSources).length
    && !incidentDecision(state.policy, 'guest').allowed
    && incidentDecision(state.policy, 'employee').allowed;
}

function incidentCard(state) {
  return `<section class="panel incident-feature" aria-labelledby="incident-feature-title">
    ${artScene('detection', 'incident-feature-art')}
    <div><p class="kicker">Interactive scenario</p><h2 id="incident-feature-title">Network Incident Room</h2>
    <p>Guest Wi-Fi can reach a file server. Trace the packet, inspect the firewall log, and test a repair.</p>
    <a class="button primary" href="#incident">${incidentSolved(state) ? 'Review the case' : state.observed ? 'Continue the case' : 'Open Incident Room'}</a></div>
  </section>`;
}

function renderIncident(root, state, save) {
  const partNames = ['Predict and trace', 'Inspect and change', 'Verify both paths'];
  const nodeLabels = {
    guest: ['Guest laptop', '192.168.30.18', 'Guest Wi-Fi'],
    employee: ['Employee workstation', '192.168.10.24', 'Employee network'],
    firewall: ['Firewall', 'Network boundary', 'Applies the access policy'],
    server: ['File server', incidentServer, 'TCP 445 · file sharing']
  };
  function node(id) {
    const [name, detail, description] = nodeLabels[id];
    const icons = { guest: 'art-foundation', employee: 'art-recon', firewall: 'art-detection', server: 'art-services' };
    return `<button class="incident-node" type="button" data-node="${id}" aria-pressed="false">
      <span class="mission-art ${icons[id]} incident-node-art" aria-hidden="true"></span>
      <strong>${name}</strong><span>${detail}</span><small>${description}</small>
    </button>`;
  }
  root.innerHTML = `<div class="page-intro"><p class="kicker">Interactive scenario · Northstar Studio</p><h1>Network Incident Room</h1><p>Guest Wi-Fi can reach a file server it should be blocked from. Find the rule that allowed it, test a replacement, and confirm that employees can still work.</p></div>
    <div class="incident-room">
      <ol class="incident-stages" aria-label="Investigation progress">${partNames.map(name => `<li>${name}</li>`).join('')}</ol>
      <div class="incident-layout">
        <section class="panel lesson-content incident-network" aria-labelledby="incident-map-title">
          <div class="section-heading"><h2 id="incident-map-title">Network map</h2><span class="tag" data-case-status></span></div>
          <p>Select a device to inspect it. Run a trace to see where the packet goes.</p>
          <div class="incident-map" data-packet="idle" aria-label="Two source networks connect to the file server through a firewall">
            <div class="incident-origins">${node('guest')}${node('employee')}</div>
            <div class="incident-wire incident-wire-in" aria-hidden="true"></div>
            ${node('firewall')}
            <div class="incident-wire incident-wire-out" aria-hidden="true"></div>
            ${node('server')}
          </div>
          <div class="incident-inspector" data-node-detail></div>
          <p class="incident-live" data-trace-status role="status"></p>
          <ol class="incident-trace" data-trace hidden aria-label="Packet trace events"></ol>
        </section>
        <section class="panel lesson-content incident-controls" aria-labelledby="incident-actions-title">
          <h2 id="incident-actions-title">Case controls</h2>
          <p><strong>Expected policy:</strong> guests are denied. Employees are allowed to reach the file server on TCP port 445.</p>
          <fieldset class="incident-prediction">
            <legend>What will the current firewall do to the guest packet?</legend>
            <label><input type="radio" name="incident-prediction" value="allow"> Let it through</label>
            <label><input type="radio" name="incident-prediction" value="block"> Block it</label>
          </fieldset>
          <button type="button" class="button primary" data-play="baseline">Play guest packet</button>
          <p class="incident-prediction-feedback" data-prediction-feedback hidden></p>
          <div class="incident-policy" data-policy-section hidden>
            <h3>Simulate a policy change</h3>
            <label for="incident-policy">Choose a firewall policy</label>
            <select id="incident-policy"><option value="">Choose a policy</option>${Object.entries(incidentPolicies).map(([key, policy]) => `<option value="${key}">${policy.label}</option>`).join('')}</select>
            <p data-policy-detail></p>
            <div class="button-row"><button class="button subtle" type="button" data-play="guest">Replay guest path</button><button class="button subtle" type="button" data-play="employee">Replay employee path</button></div>
          </div>
          <details class="hint incident-hint"><summary>Need a hint?</summary><p>Compare the rule that actually matched with the expected policy. A repair needs two tests: one connection that should fail and one that should still work.</p></details>
        </section>
      </div>
      <section class="panel lesson-content incident-evidence" aria-labelledby="incident-evidence-title" data-evidence hidden>
        <h2 id="incident-evidence-title">Firewall log</h2><p>Compare the original decision with the tests for your current policy.</p><div data-firewall-log></div>
      </section>
      <section class="panel lesson-content incident-debrief" aria-labelledby="incident-debrief-title" data-debrief hidden>
        <h2 id="incident-debrief-title">Case debrief</h2><p data-debrief-text></p>
      </section>
      <nav class="lesson-pagination" aria-label="Case navigation"><a class="button subtle" href="#capstone">Open report capstone</a><button class="button subtle" type="button" data-reset-case>Reset case</button></nav>
    </div>`;

  const room = root.querySelector('.incident-room');
  const map = room.querySelector('.incident-map');
  const select = room.querySelector('#incident-policy');
  const choices = [...room.querySelectorAll('[name="incident-prediction"]')];
  const plays = [...room.querySelectorAll('[data-play]')];
  const trace = room.querySelector('[data-trace]');
  const live = room.querySelector('[data-trace-status]');
  const evidence = room.querySelector('[data-evidence]');
  const debrief = room.querySelector('[data-debrief]');
  let busy = false;
  let run;
  let focused = 'guest';

  function showNode(id) {
    focused = id;
    const endpoint = incidentSources[id];
    let message;
    if (endpoint) {
      message = `${endpoint.address} is on the ${endpoint.segment.toLowerCase()} segment. Its file request must cross the firewall before reaching the server.`;
    } else if (id === 'firewall') {
      message = run
        ? `${run.rule} ${run.allowed ? 'allows' : 'drops'} the selected ${run.source} packet in this trace.`
        : 'The firewall checks the source, destination, and service. Its recorded decision names the rule that matched.';
    } else {
      message = run && !run.allowed ? 'This packet stopped at the firewall. The file server did not receive it.'
        : `The file server listens for network file sharing on TCP port 445 at ${incidentServer}. A permitted network path does not grant permission to read files.`;
    }
    room.querySelector('[data-node-detail]').textContent = `${nodeLabels[id][0]} · ${message}`;
    for (const subject of map.querySelectorAll('[data-node]')) {
      subject.setAttribute('aria-pressed', String(subject.dataset.node === id));
    }
  }

  function logRow(label, source, policy) {
    const { allowed, rule } = incidentDecision(policy, source);
    return [label, incidentSources[source].label, `${incidentServer}:445`, rule, allowed ? 'Allowed' : 'Blocked'];
  }

  function refresh() {
    const solved = incidentSolved(state);
    const stage = !state.observed ? 0 : !state.policy ? 1 : 2;
    room.querySelectorAll('.incident-stages li').forEach((item, index) => {
      item.dataset.state = solved || index < stage ? 'done' : index === stage ? 'current' : 'upcoming';
      if (index === stage && !solved) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    room.querySelector('[data-case-status]').classList.toggle('available', solved);
    room.querySelector('[data-case-status]').textContent = solved ? 'Case solved' : state.observed ? 'Investigation in progress' : 'Ready to investigate';
    for (const choice of choices) {
      choice.checked = choice.value === state.prediction;
      choice.disabled = busy || state.observed;
    }
    for (const button of plays) {
      button.disabled = busy || (button.dataset.play === 'baseline' ? !state.prediction : !state.policy);
    }
    select.value = state.policy;
    select.disabled = busy;
    room.querySelector('[data-reset-case]').disabled = busy;
    room.querySelector('[data-policy-section]').hidden = !state.observed;
    room.querySelector('[data-policy-detail]').textContent = state.policy ? incidentPolicies[state.policy].description : 'Then replay both paths to test what would happen.';
    const result = room.querySelector('[data-prediction-feedback]');
    result.hidden = !state.observed;
    result.textContent = state.prediction === 'allow'
      ? 'You predicted correctly. The current firewall allowed the guest packet.'
      : 'The guest packet got through. The log shows which rule overrode the intended boundary.';
    evidence.hidden = !state.observed;
    if (state.observed) {
      const rows = [['Test', 'Source', 'Destination', 'Matched rule', 'Decision'], logRow('Original', 'guest', 'legacy')];
      for (const source of state.tested) rows.push(logRow('Retest', source, state.policy));
      evidence.querySelector('[data-firewall-log]').innerHTML = evidenceTable(rows);
    }
    debrief.hidden = state.tested.length !== Object.keys(incidentSources).length;
    if (!debrief.hidden) {
      const guest = incidentDecision(state.policy, 'guest');
      debrief.querySelector('[data-debrief-text]').textContent = solved
        ? 'The legacy rule allowed the guest packet. Your new policy blocked the guest replay and let the employee replay reach the server. Both log entries are needed to verify the repair.'
        : guest.allowed ? 'Guests can still reach the file server. Choose a policy that denies guests, then replay both paths.'
          : 'Guests are blocked, but employees lost access as well. Choose a narrower policy, then replay both paths.';
    }
  }

  async function replay(kind, button) {
    const baseline = kind === 'baseline';
    const source = baseline ? 'guest' : kind;
    const endpoint = incidentSources[source];
    const policy = baseline ? 'legacy' : state.policy;
    const outcome = incidentDecision(policy, source);
    const steps = [
      { node: source, packet: 'source', description: `${endpoint.label} sends a file-sharing packet.` },
      { node: 'firewall', packet: 'firewall', description: `The firewall checks the packet. ${outcome.rule} matches.` },
      outcome.allowed
        ? { node: 'server', packet: 'arrived', description: 'The packet reached the file server.' }
        : { node: 'firewall', packet: 'blocked', description: 'The firewall dropped the packet. The file server was not reached.' }
    ];
    const restoreFocus = document.activeElement === button;
    busy = true;
    map.dataset.source = source;
    run = null;
    refresh();
    trace.replaceChildren();
    trace.hidden = false;
    const bounds = map.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) map.scrollIntoView({ block: 'start', behavior: 'instant' });
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450;
    for (const step of steps) {
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      if (!room.isConnected) return;
      if (step.packet === 'arrived' || step.packet === 'blocked') run = { ...outcome, source };
      map.dataset.packet = step.packet;
      showNode(step.node);
      const entry = document.createElement('li');
      entry.textContent = step.description;
      trace.append(entry);
      live.textContent = step.description;
    }
    if (baseline) state.observed = true;
    else if (!state.tested.includes(source)) state.tested.push(source);
    busy = false;
    save();
    refresh();
    if (restoreFocus && document.activeElement === document.body) button.focus({ preventScroll: true });
  }

  room.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || busy) return;
    if (button.dataset.node) showNode(button.dataset.node);
    if (button.dataset.play) replay(button.dataset.play, button);
    if (button.hasAttribute('data-reset-case') && window.confirm('Reset this incident case?')) {
      Object.assign(state, normalizeIncident());
      save();
      renderIncident(root, state, save);
      root.querySelector('[name="incident-prediction"]').focus();
    }
  });
  room.addEventListener('change', event => {
    if (event.target.name === 'incident-prediction') state.prediction = event.target.value;
    if (event.target === select) {
      state.policy = select.value;
      state.tested = [];
      run = null;
      map.dataset.packet = 'idle';
      trace.hidden = true;
      trace.replaceChildren();
      live.textContent = state.policy ? 'Policy selected. Replay both paths to verify it.' : '';
      showNode(focused);
    }
    save();
    refresh();
  });
  refresh();
  showNode('guest');
}
