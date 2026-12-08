'use strict';

const dailyRewardXP = 20;
const dayMs = 86400000;
const dailyStart = Date.UTC(2026, 11, 8);
const dailyClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
});
const dailyDisplay = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', dateStyle: 'long' });

function dailyDate(now = new Date()) {
  const parts = Object.fromEntries(dailyClock.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function dailyOrdinal(day) {
  return Date.parse(`${day}T00:00:00Z`) / dayMs;
}

function normalizeDailySolved(saved) {
  if (!Array.isArray(saved)) return [];
  return [...new Set(saved.filter(day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(dailyOrdinal(day)) && new Date(dailyOrdinal(day) * dayMs).toISOString().slice(0, 10) === day))];
}

function dailyChallenge(day) {
  if (Object.hasOwn(datedChallenges, day)) return datedChallenges[day];
  const delta = dailyOrdinal(day) - dailyStart / dayMs;
  const index = (delta % dailyChallengeBank.length + dailyChallengeBank.length) % dailyChallengeBank.length;
  return dailyChallengeBank[index];
}

function dailyStreak(solved, day) {
  const completed = new Set(solved.map(dailyOrdinal));
  let reference = dailyOrdinal(day);
  if (!completed.has(reference)) reference--;
  let total = 0;
  while (completed.has(reference - total)) total++;
  return total;
}

function dailyCard(solved) {
  const today = dailyDate();
  const won = solved.includes(today);
  const challenge = dailyChallenge(today);
  return `<section class="panel daily-feature" aria-labelledby="daily-feature-title">
      <div><p class="kicker">Daily practice</p><h2 id="daily-feature-title">Daily Challenge</h2>
      <p>${challenge.title} · ${challenge.topic}</p></div>
      <div class="daily-feature-actions"><span class="tag ${won ? 'available' : ''}">${won ? 'Completed today' : `+${dailyRewardXP} XP`}</span>
      <a class="button subtle" href="#daily">${won ? 'Review today’s case' : 'Try today’s case'}</a></div>
    </section>`;
}

function renderDaily(root, solved, save) {
  const today = dailyDate();
  const challenge = dailyChallenge(today);
  const alreadySolved = solved.includes(today);
  root.innerHTML = `
    <div class="page-intro"><p class="kicker">Northstar Studio · ${dailyDisplay.format(dailyOrdinal(today) * dayMs)}</p>
      <h1>Daily Challenge</h1><p>Read a short case, make a decision, and check the evidence behind your answer. A new case is available each day at midnight India time.</p></div>
    <section class="panel lesson-content daily-case" aria-labelledby="daily-case-title">
      <div class="section-heading"><div><p class="kicker">${challenge.topic}</p><h2 id="daily-case-title">${challenge.title}</h2></div><span class="tag available" data-daily-award></span></div>
      <p>${challenge.scenario}</p>
      ${evidenceTable(challenge.records)}
      <fieldset><legend>${challenge.check.prompt}</legend>
        <div class="quiz-choices">${challenge.check.choices.map((answer, index) => `<label><input type="radio" name="daily-answer" value="${index}"> <span>${answer}</span></label>`).join('')}</div>
      </fieldset>
      <div class="button-row daily-controls"><button class="button primary" type="button" id="check-daily" disabled>Check answer</button>
        <a class="button subtle" href="#${challenge.route}">Review related material</a></div>
      <p class="feedback" role="status" data-daily-feedback ${alreadySolved ? '' : 'hidden'}>${alreadySolved ? 'Completed today. You can still practise this case.' : ''}</p>
    </section>
    <section class="panel lesson-content daily-score"><h2>Your daily practice</h2><p data-daily-streak></p></section>`;
  const check = root.querySelector('#check-daily');
  const feedback = root.querySelector('[data-daily-feedback]');
  function refresh() {
    const streak = dailyStreak(solved, today);
    root.querySelector('[data-daily-award]').textContent = solved.includes(today) ? 'Completed today' : `+${dailyRewardXP} XP`;
    root.querySelector('[data-daily-streak]').textContent = `${streak}-day streak · ${solved.length} completed ${solved.length === 1 ? 'case' : 'cases'}`;
  }
  root.querySelector('.quiz-choices').addEventListener('change', () => {
    check.disabled = false;
    feedback.hidden = true;
  });
  check.addEventListener('click', () => {
    if (today !== dailyDate()) {
      renderDaily(root, solved, save);
      root.querySelector('h1').setAttribute('tabindex', '-1');
      root.querySelector('h1').focus();
      return;
    }
    const answer = Number(root.querySelector('[name="daily-answer"]:checked')?.value);
    const correct = answer === challenge.check.answer;
    const fresh = correct && !solved.includes(today);
    if (fresh) {
      solved.push(today);
      save();
    }
    feedback.hidden = false;
    feedback.dataset.result = correct ? 'correct' : 'retry';
    const outcome = fresh ? `Correct. +${dailyRewardXP} XP.` : correct ? 'Correct.' : 'Try again.';
    feedback.textContent = `${outcome} ${challenge.check.explanation}`;
    refresh();
  });
  refresh();
}
