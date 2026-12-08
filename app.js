'use strict';

const storageKey = 'cnp-network-lab-progress-v1';
const main = document.querySelector('main');
const additionalGroups = advancedModules.map(module => {
  const review = { title: module.lesson, route: module.route, topics: module.terms.map(([topic]) => topic).join(' · '), refs: module.refs };
  const topics = topicLessons[module.number];
  return {
    route: `module-${module.number}`,
    title: module.title,
    description: `Syllabus allocation · ${module.hours} hours`,
    lessons: module.number === 10 ? [...topics, review] : [review, ...topics]
  };
});
curriculum.find(group => group.route === 'module-2').lessons.push({
  title: 'Service and account inventory review', route: 'inventory-review',
  topics: 'Saved banners, SMB shares, users and groups, SNMP records, and outdated service verification',
  refs: ['smb', 'snmp', 'audit']
});
const course = [...curriculum.slice(0, -1), ...additionalGroups, curriculum.at(-1)];
const labLessons = {
  ...moduleLessons,
  ...Object.fromEntries(advancedModules.map(lesson => [lesson.route, lesson])),
  ...Object.fromEntries(Object.values(topicLessons).flat().map(lesson => [lesson.route, lesson])),
  'inventory-review': inventoryReview,
  capstone: capstoneLesson
};

function moduleLabel(module) {
  return module.route ? module.route.replace('-', ' ') : module.title;
}
const pageLabels = { dashboard: 'Dashboard', roadmap: 'Curriculum', resources: 'Resources', study: 'Study desk', missions: 'Mission map', incident: 'Incident Room', daily: 'Daily Challenge', certificate: 'Completion Certificate' };
const lessons = new Map(course.flatMap(module => module.lessons.filter(item => item.route).map(item => [
  item.route, { ...(item.route === 'lesson' ? firstLesson : labLessons[item.route]), ...item, module }
])));
const modulePages = new Map(course.filter(module => module.route).map(module => [module.route, module]));
let storageAvailable = true;
let activeLesson = null;

function answersFor(lesson, saved) {
  return lesson.quiz.map((question, index) => {
    const choice = saved?.[index];
    return Number.isInteger(choice) && choice >= 0 && choice < question.choices.length ? choice : null;
  });
}

function normalizeProgress(saved) {
  return {
    incident: normalizeIncident(saved?.incident),
    dailySolved: normalizeDailySolved(saved?.dailySolved),
    certificate: normalizeCertificate(saved?.certificate),
    clearedBriefings: Object.keys(briefings).filter(route => Array.isArray(saved?.clearedBriefings) && saved.clearedBriefings.includes(route)),
    routes: destinations.filter(destination => Array.isArray(saved?.routes) && saved.routes.includes(destination.id)).map(destination => destination.id),
    quiz: answersFor(firstLesson, saved?.quiz),
    modules: Object.fromEntries(Object.entries(labLessons).map(([route, lesson]) => {
      const entry = saved?.modules?.[route];
      const solved = lesson.lab.map((task, index) => index).filter(index => Array.isArray(entry?.solved) && entry.solved.includes(index));
      const state = { solved, quiz: answersFor(lesson, entry?.quiz) };
      return [route, route === 'capstone' ? { ...state, ...normalizeReport(entry) } : state];
    }))
  };
}

function readProgress() {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(storageKey)));
  } catch {
    return normalizeProgress();
  }
}

let progress = readProgress();
function stateFor(route) {
  return route === 'lesson' ? progress : progress.modules[route];
}

function lessonStatus(route) {
  const lesson = lessons.get(route);
  const state = stateFor(route);
  const solved = lesson.lab ? state.solved.length : state.routes.length;
  const goal = lesson.lab ? lesson.lab.length : destinations.length;
  const reportComplete = route !== 'capstone' || state.reportReady;
  if (reportComplete && solved === goal && lesson.quiz.every((question, index) => state.quiz[index] === question.answer)) return 'Complete';
  const hasDraft = route === 'capstone' && Object.values(state.report).some(text => text.trim());
  return solved || hasDraft || state.quiz.some(answer => answer !== null) ? 'In progress' : 'Ready to start';
}

function completedCount(items) {
  return items.filter(item => item.route && lessonStatus(item.route) === 'Complete').length;
}

function updateProgress() {
  document.querySelector('#certificate-shortcut').hidden = !certificateAvailable();
  document.querySelector('#top-xp').textContent = `${campaignStats().xp} XP`;
  document.querySelector('#top-progress').textContent = `${completedCount([...lessons.values()])} / ${lessons.size} lessons complete`;
  const lessonBadge = document.querySelector('#lesson-status');
  if (lessonBadge && activeLesson) lessonBadge.textContent = lessonStatus(activeLesson);
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    storageAvailable = false;
    document.querySelector('.sidebar-foot').textContent = 'Progress is available for this session';
    document.querySelector('#storage-status').textContent = 'This browser could not save progress across reloads.';
  }
  updateProgress();
}

function resourceCards(ids) {
  return resources.filter(resource => !ids || ids.includes(resource.id)).map(resource => `
    <article class="resource-card"><p class="kicker">${resource.provider}</p><h3><a href="${resource.url}">${resource.title}</a></h3><p>${resource.text}</p>${resource.label ? `<p class="resource-note">${resource.label}</p>` : ''}</article>
  `).join('');
}

function renderDashboard() {
  const available = [...lessons.values()];
  const next = available.find(lesson => lessonStatus(lesson.route) === 'In progress')
    || available.find(lesson => lessonStatus(lesson.route) === 'Ready to start')
    || available[0];
  const state = lessonStatus(next.route);
  const action = { Complete: 'Review lesson', 'In progress': 'Continue lesson', 'Ready to start': next.route === 'lesson' ? 'Start first lesson' : 'Start next lesson' }[state];
  main.innerHTML = `
    <section class="hero">
      <div class="hero-copy"><p class="kicker"><span class="local-dot" aria-hidden="true"></span> Northstar Studio campaign</p><h1>CNP Network<br><em>Lab</em></h1><p>Start with one packet. Build your skills across illustrated missions and solve the Northstar Studio investigation.</p><div class="button-row"><a class="button primary" href="#${next.route}">${action}</a><a class="button hero-secondary" href="#missions">Open mission map</a></div></div>
      ${artScene('recon', 'hero-mission-art')}
    </section>
    ${certificateNotice()}
    ${dailyCard(progress.dailySolved)}
    ${incidentCard(progress.incident)}
    <section aria-labelledby="continue-title"><div class="section-heading"><h2 id="continue-title">Your learning path</h2><a href="#roadmap" class="text-link">Full curriculum</a></div>
      <a href="#${next.route}" class="lesson-card panel"><span class="lesson-icon" aria-hidden="true">◇</span><span class="lesson-card-copy"><span class="kicker">${next.module.title}</span><strong>${next.title}</strong><span>${next.objective}</span></span><span class="tag available">${state}</span></a>
    </section>
    <section aria-labelledby="upcoming-title"><div class="section-heading"><h2 id="upcoming-title">Start your training</h2><a href="#missions" class="text-link">All missions and badges</a></div>
      ${missionCards(course.slice(0, 3))}
    </section>`;
}

function moduleList(module, heading = module.title) {
  return `<section class="panel module"><h2>${heading}</h2><p>${module.description}</p><ul>${module.lessons.map(lesson => `
    <li><div>${lesson.route ? `<a href="#${lesson.route}"><strong>${lesson.title}</strong></a>` : `<strong>${lesson.title}</strong>`} ${lesson.topics ? `<p>${lesson.topics}</p>` : ''}
    ${lesson.refs ? `<div class="inline-resources">${resources.filter(resource => lesson.refs.includes(resource.id)).map(resource => `<a href="${resource.url}">${resource.title}</a>`).join('')}</div>` : ''}</div><span class="tag ${lesson.route ? 'available' : ''}">${lesson.route ? lessonStatus(lesson.route) : 'Planned'}</span></li>`).join('')}</ul></section>`;
}

function renderRoadmap() {
  main.innerHTML = `<div class="page-intro"><p class="kicker">Learning path</p><h1>Curriculum</h1><p>Start with a packet journey through Northstar Studio. Then investigate its enterprise services, accounts, operating systems, and network evidence before taking the final enterprise challenge.</p></div>
    <div class="roadmap-list">${course.map(module => moduleList(module)).join('')}</div>`;
}

function renderModule(module) {
  const next = module.lessons.find(lesson => lessonStatus(lesson.route) === 'In progress')
    || module.lessons.find(lesson => lessonStatus(lesson.route) === 'Ready to start')
    || module.lessons[0];
  main.innerHTML = `<div class="page-intro"><p class="kicker">Northstar Studio · ${moduleLabel(module)}</p><h1>${module.title}</h1>
    <p>${completedCount(module.lessons)} of ${module.lessons.length} lessons complete</p><a class="button primary" href="#${next.route}">${lessonStatus(next.route) === 'Complete' ? 'Review lessons' : 'Open lesson'}: ${next.title}</a></div>${moduleList(module, 'Lesson contents')}`;
}

function renderQuiz(root, questions, state) {
  root.innerHTML = questions.map((question, index) => `
    <fieldset><legend>${index + 1}. ${question.prompt}</legend><div class="quiz-choices">${question.choices.map((choice, choiceIndex) => `
      <label><input type="radio" name="question-${index}" value="${choiceIndex}" ${state.quiz[index] === choiceIndex ? 'checked' : ''}> <span>${choice}</span></label>`).join('')}</div>
      <p class="feedback" role="status" hidden></p>
    </fieldset>`).join('');
  function feedbackFor(index) {
    const feedback = root.querySelectorAll('.feedback')[index];
    const choice = state.quiz[index];
    const question = questions[index];
    feedback.hidden = choice === null;
    if (choice === null) return;
    const correct = choice === question.answer;
    feedback.dataset.result = correct ? 'correct' : 'retry';
    feedback.textContent = `${correct ? 'Correct.' : 'Try again.'} ${question.explanation}`;
  }
  questions.forEach((question, index) => feedbackFor(index));
  root.addEventListener('change', event => {
    if (!event.target.matches('input[type="radio"]')) return;
    const index = Number(event.target.name.slice('question-'.length));
    state.quiz[index] = Number(event.target.value);
    feedbackFor(index);
    saveProgress();
  });
}

function renderLesson(lesson) {
  const state = stateFor(lesson.route);
  const peers = lesson.module.lessons;
  const next = peers[peers.findIndex(item => item.route === lesson.route) + 1];
  const nextGroup = course[course.indexOf(lesson.module) + 1];
  main.innerHTML = `
    <div class="page-intro"><p class="kicker">${moduleLabel(lesson.module)} · Northstar Studio</p><h1>${lesson.title}</h1><p>${lesson.objective}</p><span class="tag available" id="lesson-status">${lessonStatus(lesson.route)}</span></div>
    <section class="panel lesson-content"><h2>${lesson.lab ? 'How it works at Northstar' : 'How the office network works'}</h2><p>${lesson.example}</p>
      <div class="term-grid">${lesson.terms.map(([term, definition]) => `<div><h3>${term}</h3><p>${definition}</p></div>`).join('')}</div>
    </section>
    <section class="panel lesson-content" id="${lesson.lab ? 'module-lab' : 'subnet-lab'}" aria-labelledby="lab-title"></section>
    <section class="panel lesson-content" aria-labelledby="quiz-heading"><h2 id="quiz-heading">Knowledge check</h2><p>${lesson.lab ? 'Solve the lab tasks and' : 'Trace both routes and'} answer all three questions correctly to complete the lesson.</p><div id="quiz"></div></section>
    <section class="panel lesson-content"><h2>Takeaway</h2><p>${lesson.takeaway}</p><div class="resource-grid">${resourceCards(lesson.refs)}</div></section>
    <nav class="lesson-pagination" aria-label="Lesson navigation"><a class="button subtle" href="#${lesson.module.route || 'roadmap'}">Back to ${lesson.module.route ? 'module' : 'curriculum'}</a>
    ${next ? `<a class="button primary" href="#${next.route}">Next lesson</a>` : ''}
    ${!next && nextGroup ? `<a class="button primary" href="#${nextGroup.route || nextGroup.lessons[0].route}">Open ${moduleLabel(nextGroup).toLowerCase()}</a>` : ''}</nav>`;
  if (lesson.lab) renderModuleLab(document.querySelector('#module-lab'), lesson, state, saveProgress);
  else renderSubnetLab(document.querySelector('#subnet-lab'), state, saveProgress);
  renderQuiz(document.querySelector('#quiz'), lesson.quiz, state);
}

function renderResources() {
  main.innerHTML = `<div class="page-intro"><p class="kicker">Reference library</p><h1>Resources</h1><p>Free official courses, documentation, and packet captures for practising beyond the built-in labs.</p></div><div class="resource-grid">${resourceCards()}</div>`;
}

function render(moveFocus = false) {
  const requested = location.hash.slice(1);
  const lesson = lessons.get(requested);
  const module = modulePages.get(requested);
  const route = lesson || module || Object.hasOwn(pageLabels, requested) ? requested : 'dashboard';
  activeLesson = lesson?.route || null;
  const title = lesson?.title || module?.title || pageLabels[route];
  document.querySelector('#location').textContent = title;
  document.title = route === 'dashboard' ? 'CNP Network Lab' : `${title} · CNP Network Lab`;
  for (const link of document.querySelectorAll('.nav-link')) {
    if (link.hash === `#${route}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (route === 'capstone') renderCapstone(main, lesson, stateFor(route), saveProgress);
  else if (lesson) renderLesson(lesson);
  else if (module) renderModule(module);
  else if (route === 'roadmap') renderRoadmap();
  else if (route === 'resources') renderResources();
  else if (route === 'study') renderStudyDesk(main, lessons, lessonStatus);
  else if (route === 'missions') renderCampaign(main);
  else if (route === 'incident') renderIncident(main, progress.incident, saveProgress);
  else if (route === 'daily') renderDaily(main, progress.dailySolved, saveProgress);
  else if (route === 'certificate') renderCertificate(main, progress.certificate, saveProgress);
  else renderDashboard();
  const intro = main.querySelector('.page-intro');
  if (lesson) attachLessonStudyTools(intro, lesson.route);
  if (briefings[route] && (lesson || module)) {
    const briefing = document.createElement('section');
    briefing.className = 'panel lesson-content mission-briefing';
    briefing.setAttribute('aria-labelledby', 'briefing-heading');
    intro.after(briefing);
    renderBriefing(briefing, route);
  }
  updateProgress();
  if (moveFocus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', () => {
  if (location.hash !== '#main') render(true);
});

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});

document.querySelector('#reset-progress').addEventListener('click', () => {
  if (!window.confirm('Clear your course progress, capstone report, and saved certificate on this device?')) return;
  progress = normalizeProgress();
  saveProgress();
  render();
  if (storageAvailable) document.querySelector('#storage-status').textContent = 'Progress reset.';
});

render();
