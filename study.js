'use strict';

const studyKey = 'cnp-network-lab-study-v1:';
const lessonNoteLimit = 2500;
const sessionStudyEntries = new Map();
const studyFilters = { query: '', view: 'all' };

function readStudyEntry(route) {
  if (sessionStudyEntries.has(route)) return sessionStudyEntries.get(route);
  try {
    const entry = JSON.parse(localStorage.getItem(studyKey + route));
    return {
      bookmarked: entry?.bookmarked === true,
      note: typeof entry?.note === 'string' ? entry.note.slice(0, lessonNoteLimit) : ''
    };
  } catch {
    return { bookmarked: false, note: '' };
  }
}

function saveStudyEntry(route, changes) {
  const entry = { ...readStudyEntry(route), ...changes };
  try {
    if (entry.bookmarked || entry.note) localStorage.setItem(studyKey + route, JSON.stringify(entry));
    else localStorage.removeItem(studyKey + route);
    sessionStudyEntries.delete(route);
    return true;
  } catch {
    sessionStudyEntries.set(route, entry);
    return false;
  }
}

function attachLessonStudyTools(intro, route) {
  intro.insertAdjacentHTML('beforeend', `
    <div class="lesson-study">
      <button type="button" class="button subtle" id="lesson-bookmark" aria-pressed="false"><span aria-hidden="true">☆</span> Bookmark lesson</button>
      <a class="text-link" href="#study">Study desk</a>
      <span class="study-feedback" id="bookmark-status" role="status"></span>
      <details class="lesson-notebook">
        <summary>Lesson notes<span id="note-indicator"></span></summary>
        <label class="field-label" for="lesson-note">Your notes</label>
        <textarea id="lesson-note" rows="4" maxlength="${lessonNoteLimit}" aria-describedby="note-help" placeholder="Write a takeaway or a question to revisit."></textarea>
        <div class="note-meta"><p id="note-help">Notes save as you type in this browser.</p><span id="note-count"></span></div>
        <div class="note-meta"><span class="study-feedback" id="note-status" role="status"></span><button type="button" class="text-button" id="clear-note" hidden>Clear note</button></div>
      </details>
    </div>`);

  const bookmark = intro.querySelector('#lesson-bookmark');
  const bookmarkStatus = intro.querySelector('#bookmark-status');
  const note = intro.querySelector('#lesson-note');
  const noteStatus = intro.querySelector('#note-status');
  const noteCount = intro.querySelector('#note-count');
  const indicator = intro.querySelector('#note-indicator');
  const clear = intro.querySelector('#clear-note');

  function refreshBookmark(bookmarked) {
    bookmark.setAttribute('aria-pressed', String(bookmarked));
    bookmark.querySelector('span').textContent = bookmarked ? '★' : '☆';
  }

  function refreshNote() {
    noteCount.textContent = `${note.value.length} / ${lessonNoteLimit}`;
    indicator.textContent = note.value.trim() ? ' · Note added' : '';
    clear.hidden = !note.value;
  }

  function updateNote(text) {
    const saved = saveStudyEntry(route, { note: text });
    refreshNote();
    const message = saved ? (text.trim() ? 'Note saved.' : 'Note cleared.') : 'Available for this session only.';
    if (noteStatus.textContent !== message) noteStatus.textContent = message;
  }

  const entry = readStudyEntry(route);
  refreshBookmark(entry.bookmarked);
  note.value = entry.note;
  refreshNote();

  bookmark.addEventListener('click', () => {
    const bookmarked = !readStudyEntry(route).bookmarked;
    const saved = saveStudyEntry(route, { bookmarked });
    refreshBookmark(bookmarked);
    bookmarkStatus.textContent = saved
      ? (bookmarked ? 'Added to bookmarks.' : 'Removed from bookmarks.')
      : 'Available for this session only.';
  });
  note.addEventListener('input', () => updateNote(note.value));
  clear.addEventListener('click', () => {
    if (!window.confirm('Clear the note for this lesson?')) return;
    note.value = '';
    updateNote('');
    note.focus();
  });
}

function searchWords(value) {
  return value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

function renderStudyDesk(root, courseLessons, statusFor) {
  const index = [...courseLessons.values()].map(lesson => {
    const title = searchWords([lesson.title, lesson.module.title, moduleLabel(lesson.module), lesson.topics].join(' '));
    const body = searchWords([lesson.objective, lesson.example, lesson.takeaway, ...(lesson.terms || []).flat()].join(' '));
    return { lesson, title, body };
  });
  root.innerHTML = `
    <div class="page-intro"><h1>Study desk</h1><p>Find a lesson across the course, revisit bookmarks, or pick up a note.</p></div>
    <section class="panel lesson-content study-panel" aria-labelledby="study-search-label">
      <div class="study-controls">
        <div class="study-query"><label class="field-label" id="study-search-label" for="study-search">Search lessons</label><input type="search" id="study-search" maxlength="120" placeholder="Try Kerberos, firewall, or VLAN"></div>
        <div><label class="field-label" for="study-filter">Show</label><select id="study-filter"><option value="all">All lessons</option><option value="bookmarked">Bookmarks</option><option value="noted">Lessons with notes</option></select></div>
      </div>
      <p class="study-count" role="status"></p>
      <ul class="study-results"></ul>
    </section>`;

  const search = root.querySelector('#study-search');
  const filter = root.querySelector('#study-filter');
  const summary = root.querySelector('.study-count');
  const list = root.querySelector('.study-results');
  search.value = studyFilters.query;
  filter.value = studyFilters.view;

  function showResults() {
    studyFilters.query = search.value;
    studyFilters.view = filter.value;
    const terms = [...new Set(searchWords(search.value))];
    const results = index.flatMap(({ lesson, title, body }) => {
      const entry = readStudyEntry(lesson.route);
      if (filter.value === 'bookmarked' && !entry.bookmarked) return [];
      if (filter.value === 'noted' && !entry.note.trim()) return [];
      const scores = terms.map(term => {
        if (title.includes(term)) return 3;
        if (body.includes(term)) return 2;
        if ([...title, ...body].some(word => word.startsWith(term))) return 1;
        return 0;
      });
      if (scores.includes(0)) return [];
      return [{ lesson, entry, score: scores.reduce((sum, score) => sum + score, 0) }];
    }).sort((first, second) => second.score - first.score);
    summary.textContent = results.length ? `${results.length} ${results.length === 1 ? 'lesson' : 'lessons'}`
      : terms.length ? 'No lessons match. Try a different keyword or filter.'
      : filter.value === 'bookmarked' ? 'No bookmarks yet. Open a lesson and select Bookmark lesson.'
      : 'No notes yet. Open a lesson and expand Lesson notes.';
    list.innerHTML = results.map(({ lesson, entry }) => `
      <li>
        <div class="study-result-content"><p class="kicker">${lesson.module.title}</p><h2><a href="#${lesson.route}">${lesson.title}</a></h2><p>${lesson.topics || lesson.objective}</p>
        ${entry.note.trim() ? '<p class="study-note-preview"></p>' : ''}</div>
        <div class="study-result-tags">${entry.bookmarked ? '<span class="tag available">Bookmarked</span>' : ''}<span class="tag">${statusFor(lesson.route)}</span></div>
      </li>`).join('');
    results.forEach(({ entry }, index) => {
      const preview = list.children[index].querySelector('.study-note-preview');
      if (!preview) return;
      const note = entry.note.trim().replace(/\s+/g, ' ');
      preview.textContent = `Note: ${note.length > 150 ? note.slice(0, 150) + '…' : note}`;
    });
  }

  search.addEventListener('input', showResults);
  filter.addEventListener('change', showResults);
  showResults();
}
