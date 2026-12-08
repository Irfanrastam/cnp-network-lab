'use strict';

const rankLevels = [
  { name: 'Recruit', xp: 0 },
  { name: 'Network Explorer', xp: 150 },
  { name: 'Lab Analyst', xp: 500 },
  { name: 'Incident Investigator', xp: 1000 },
  { name: 'Northstar Specialist', xp: 1900 },
  { name: 'Enterprise Defender', xp: 3000 },
  { name: 'Northstar Lead', xp: 4400 }
];
const briefingXP = 25;
const lessonXP = 100;

function campaignStats() {
  const done = completedCount([...lessons.values()]);
  const cleared = progress.clearedBriefings.length;
  const xp = done * lessonXP + cleared * briefingXP + progress.dailySolved.length * dailyRewardXP;
  const rank = rankLevels.findLast(level => xp >= level.xp);
  const next = rankLevels[rankLevels.indexOf(rank) + 1];
  return { done, cleared, xp, rank, next };
}

function artScene(art, extra = '', description = '') {
  const accessibility = description ? `role="img" aria-label="${description}"` : 'aria-hidden="true"';
  return `<div class="mission-art art-${art} ${extra}" ${accessibility}></div>`;
}

function campaignSummary() {
  const { done, cleared, xp, rank, next } = campaignStats();
  const badges = [
    ['Mission Ready', 'Pass your first mission briefing.', cleared >= 1],
    ['Daily Analyst', 'Complete three daily challenges.', progress.dailySolved.length >= 3],
    ['Lab Analyst', 'Complete five lessons.', done >= 5],
    ['Incident Investigator', 'Complete the enterprise challenge.', lessonStatus('enterprise-challenge') === 'Complete'],
    ['Briefing Sweep', 'Pass all 12 mission briefings.', cleared === Object.keys(briefings).length],
    ['Course Complete', `Complete all ${lessons.size} lessons.`, done === lessons.size]
  ];
  return `<section class="panel campaign-summary" aria-labelledby="campaign-stats-title">
    <div class="campaign-rank">
      <p class="kicker">Your campaign progress</p><h2 id="campaign-stats-title">${rank.name}</h2>
      <p><strong>${xp} XP</strong> · ${cleared} of ${Object.keys(briefings).length} briefings cleared</p>
      <progress aria-label="XP toward next rank" max="${next ? next.xp - rank.xp : 1}" value="${next ? xp - rank.xp : 1}"></progress>
      <p class="campaign-next">${next ? `${next.xp - xp} XP to ${next.name}` : 'Highest rank reached'}</p>
      <p>Earn ${briefingXP} experience points (XP) for each briefing ${lessonXP} XP for each completed lesson, and ${dailyRewardXP} XP for a daily challenge.</p>
    </div>
    <div><h3>Badges</h3><ul class="campaign-badges">${badges.map(([name, requirement, unlocked]) => `
      <li><span class="badge-symbol ${unlocked ? 'earned' : ''}" aria-hidden="true">${unlocked ? '◆' : '◇'}</span><span><strong>${name}</strong><small>${requirement}</small></span><span class="badge-state">${unlocked ? 'Earned' : 'Locked'}</span></li>`).join('')}</ul></div>
    </section>`;
}

function missionCards(groups) {
  return `<div class="mission-grid">${groups.map(module => {
    const route = module.route || module.lessons[0].route;
    const briefing = briefings[route];
    const completed = completedCount(module.lessons);
    const cleared = progress.clearedBriefings.includes(route);
    const complete = completed === module.lessons.length && cleared;
    return `<a href="#${route}" class="panel mission-card">
      ${artScene(briefing.art)}
      <div class="mission-card-content">${module.route ? `<p class="kicker">${moduleLabel(module)}</p>` : ''}<h3>${module.title}</h3>
      <p>${briefing.title}</p><span class="tag ${complete ? 'available' : ''}">${complete ? 'Mission complete' : `${completed} / ${module.lessons.length} lessons complete`}</span>
      ${cleared && !complete ? '<span class="mission-cleared">Briefing cleared</span>' : ''}</div></a>`;
  }).join('')}</div>`;
}

function renderCampaign(root) {
  root.innerHTML = `<div class="page-intro"><p class="kicker">Northstar Studio</p><h1>Mission map</h1><p>Step through each briefing, then test what you learned in the labs. You can revisit any mission.</p></div>
    ${campaignSummary()}
    ${incidentCard(progress.incident)}
    <section class="campaign-path" aria-labelledby="mission-path-title"><div class="section-heading"><h2 id="mission-path-title">Choose a mission</h2><a class="text-link" href="#roadmap">View curriculum</a></div>${missionCards(course)}</section>`;
}

function renderBriefing(root, route) {
  const briefing = briefings[route];
  let step = 0;
  const initialCredit = progress.clearedBriefings.includes(route);
  root.innerHTML = `
    <div class="section-heading"><div><p class="kicker">Mission briefing</p><h2 id="briefing-heading">${briefing.title}</h2></div><span class="tag available" data-briefing-credit>${initialCredit ? 'Briefing cleared' : `+${briefingXP} XP`}</span></div>
    <p>${briefing.premise}</p>
    <div class="briefing-stage">
      ${artScene(briefing.art, 'briefing-illustration', briefing.visual)}
      <div class="briefing-explain"><p class="briefing-analogy">${briefing.analogy}</p>
        <ol class="briefing-timeline" aria-label="Walkthrough steps">${briefing.steps.map(([label], i) => `<li><button class="brief-step" type="button" data-step="${i}"><span aria-hidden="true">${i + 1}</span>${label}</button></li>`).join('')}</ol>
        <div class="briefing-current" aria-live="polite"></div>
        <div class="button-row"><button class="button subtle" type="button" data-previous-step>Previous step</button><button class="button subtle" type="button" data-next-step>Next step</button></div>
      </div>
    </div>
    <fieldset class="briefing-check"><legend>Mission checkpoint</legend><p>${briefing.check.prompt}</p>
    <div class="button-row">${briefing.check.choices.map((answer, i) => `<button type="button" class="button subtle" data-briefing-choice="${i}">${answer}</button>`).join('')}</div>
    <p class="feedback" role="status" ${initialCredit ? '' : 'hidden'}>${initialCredit ? 'Briefing complete. You can retry this checkpoint anytime.' : ''}</p></fieldset>`;

  const buttons = [...root.querySelectorAll('[data-step]')];
  const current = root.querySelector('.briefing-current');
  const previous = root.querySelector('[data-previous-step]');
  const next = root.querySelector('[data-next-step]');
  const feedback = root.querySelector('.feedback');

  function displayStep(index) {
    step = index;
    const [, title, text] = briefing.steps[step];
    current.innerHTML = `<p class="briefing-position">Step ${step + 1} of ${buttons.length}</p><h3>${title}</h3><p>${text}</p>`;
    buttons.forEach((button, i) => {
      if (i === step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    previous.disabled = step === 0;
    next.disabled = step === buttons.length - 1;
  }

  root.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.hasAttribute('data-step')) displayStep(Number(target.dataset.step));
    if (target === previous || target === next) {
      displayStep(step + (target === next ? 1 : -1));
      if (target.disabled) buttons[step].focus();
    }
    if (!target.hasAttribute('data-briefing-choice')) return;

    const correct = Number(target.dataset.briefingChoice) === briefing.check.answer;
    const earned = correct && !progress.clearedBriefings.includes(route);
    if (earned) {
      progress.clearedBriefings.push(route);
      root.querySelector('[data-briefing-credit]').textContent = 'Briefing cleared';
      saveProgress();
    }
    feedback.hidden = false;
    feedback.dataset.result = correct ? 'correct' : 'retry';
    const message = earned ? `Correct. +${briefingXP} XP.` : correct ? 'Correct.' : 'Try again.';
    feedback.textContent = `${message} ${briefing.check.explanation}`;
  });
  displayStep(0);
}
