'use strict';

const destinations = [
  {
    id: 'local', title: 'Design workstation', address: '192.168.10.50', answer: 'local',
    reason: 'Both addresses are in 192.168.10.0/24. The workstation can send directly on the employee subnet.',
    steps: [
      ['workstation', 'The workstation compares the destination with its /24 prefix and resolves the destination’s local MAC address.'],
      ['switch', 'The employee switch forwards the Ethernet frame toward the design workstation.'],
      ['design', 'The design workstation receives the packet. This path stays on the employee subnet.']
    ]
  },
  {
    id: 'remote', title: 'File server', address: '192.168.20.50', answer: 'remote',
    reason: '192.168.20.50 is in 192.168.20.0/24. The workstation sends the frame to its default gateway at 192.168.10.1 while keeping the server’s IP as the packet destination.',
    steps: [
      ['workstation', 'The workstation sees a different /24 prefix and resolves the MAC address of its default gateway, 192.168.10.1.'],
      ['switch', 'The employee switch forwards a frame addressed to the router’s local interface.'],
      ['router', 'The router routes the packet into 192.168.20.0/24 and builds a new frame for the server side.'],
      ['server', 'The file server receives the packet. Its IP address stayed the destination for the entire trip.']
    ]
  }
];

function renderSubnetLab(root, progress, onChange) {
  let selected = 0;
  let step = -1;
  let canWalk = false;
  root.innerHTML = `
    <div class="section-heading"><div><p class="kicker">Interactive lab</p><h2 id="lab-title">Where does the packet go?</h2></div><span class="tag"><span id="lab-count"></span> routes traced</span></div>
    <p>Choose a destination, predict how the workstation will send the packet, then walk through its route.</p>
    <div class="destination-list" role="group" aria-label="Packet destination">${destinations.map((destination, index) => `<button type="button" class="destination" data-case="${index}" aria-pressed="${index === 0}"><strong>${destination.title}</strong><span>${destination.address}</span></button>`).join('')}</div>
    <div class="topology" aria-label="Network topology">
      <div class="topology-row"><span class="topology-node" data-node="workstation"><strong>Workstation</strong><span>192.168.10.24/24</span></span><span class="wire" aria-hidden="true"></span><span class="topology-node" data-node="switch"><strong>Switch</strong><span>Employee subnet</span></span></div>
      <div class="topology-branch" aria-hidden="true"></div>
      <div class="topology-row"><span class="topology-node" data-node="design"><strong>Design workstation</strong><span>192.168.10.50</span></span><span class="branch-gap" aria-hidden="true"></span><span class="topology-node" data-node="router"><strong>Router</strong><span>192.168.10.1</span></span></div>
      <div class="topology-row final-hop"><span class="wire vertical" aria-hidden="true"></span><span class="topology-node" data-node="server"><strong>File server</strong><span>192.168.20.50</span></span></div>
    </div>
    <div class="prediction"><p class="field-label">Is this destination on the workstation’s subnet?</p><div class="button-row"><button type="button" class="button subtle" data-answer="local">Same subnet</button><button type="button" class="button subtle" data-answer="remote">Different subnet</button></div></div>
    <details class="hint"><summary>Show hint</summary><p>With a /24 prefix, compare the first three numbers in the two IPv4 addresses. The workstation’s first three are 192.168.10.</p></details>
    <div class="feedback" role="status" hidden></div>
    <div class="button-row lab-actions"><button type="button" class="button primary" data-next disabled>Start packet journey</button><button type="button" class="button subtle" data-reset>Reset lab</button></div>
    <p class="step-text" role="status"></p>`;
  const feedback = root.querySelector('.feedback');
  const stepText = root.querySelector('.step-text');
  const next = root.querySelector('[data-next]');
  const hint = root.querySelector('.hint');

  function update() {
    const route = destinations[selected];
    const active = route.steps[step]?.[0];
    for (const button of root.querySelectorAll('[data-case]')) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.case) === selected));
    }
    for (const node of root.querySelectorAll('[data-node]')) {
      node.classList.toggle('active-node', node.dataset.node === active);
    }
    const arrived = step === route.steps.length - 1;
    next.disabled = !canWalk || arrived;
    next.textContent = arrived ? 'Destination reached' : step < 0 ? 'Start packet journey' : 'Next hop';
    stepText.textContent = active ? `Step ${step + 1} of ${route.steps.length}. ${route.steps[step][1]}` : '';
    root.querySelector('#lab-count').textContent = `${progress.routes.length} / ${destinations.length}`;
  }

  function clearJourney() {
    canWalk = false;
    step = -1;
    feedback.hidden = true;
    hint.open = false;
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-case')) {
      if (selected === Number(button.dataset.case)) return;
      selected = Number(button.dataset.case);
      clearJourney();
    } else if (button.hasAttribute('data-answer')) {
      const route = destinations[selected];
      canWalk = button.dataset.answer === route.answer;
      step = -1;
      feedback.hidden = false;
      feedback.dataset.result = canWalk ? 'correct' : 'retry';
      feedback.textContent = `${canWalk ? 'Correct.' : 'Try again.'} ${route.reason}`;
    } else if (button.hasAttribute('data-next') && canWalk) {
      const route = destinations[selected];
      step += 1;
      if (step === route.steps.length - 1 && !progress.routes.includes(route.id)) {
        progress.routes.push(route.id);
        onChange();
      }
    } else if (button.hasAttribute('data-reset')) {
      selected = 0;
      clearJourney();
      progress.routes = [];
      onChange();
    }
    update();
    if (button.hasAttribute('data-reset')) stepText.textContent = 'Lab reset.';
  });
  update();
}
