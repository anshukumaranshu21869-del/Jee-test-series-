/* ============================================================
   JEEVerse Pro — App logic
   Pure vanilla JS. No frameworks, no build step.
   Relies on globals defined in questions.js:
     QUESTION_BANK, TEST_BANK, buildFlatQuestions()
   ============================================================ */

/* ---------------- constants ---------------- */
const SUBJECT_META = {
  physics: { label: "Physics", icon: "⚛️", varName: "--physics" },
  chemistry: { label: "Chemistry", icon: "🧪", varName: "--chemistry" },
  maths: { label: "Mathematics", icon: "📐", varName: "--maths" }
};

const STATUS_LABEL = {
  "not-visited": "Not Visited",
  "not-answered": "Not Answered",
  "answered": "Answered",
  "marked": "Marked for Review",
  "answered-marked": "Answered & Marked"
};

const LS_KEYS = {
  theme: "jv_theme",
  attempts: "jv_attempts",
  session: "jv_session",
  result: "jv_result"
};

/* ---------------- state ---------------- */
let THEME = localStorage.getItem(LS_KEYS.theme) || "light";
let VIEW = "dashboard"; // dashboard | instructions | test | result | review
let ATTEMPTS = safeParse(localStorage.getItem(LS_KEYS.attempts), {});
let RESULT = safeParse(localStorage.getItem(LS_KEYS.result), null);

let SESSION = null;        // { test, flat, answers, currentIndex, timeLeft }
let PENDING_TEST = null;   // test chosen on dashboard, awaiting instructions confirm
let TIMER_HANDLE = null;

let SHOW_SUBMIT_MODAL = false;
let SHOW_MOBILE_PALETTE = false;
let REVIEW_FILTER = "all";
let INSTRUCTIONS_CHECKED = false;

function safeParse(str, fallback) {
  try {
    const v = JSON.parse(str);
    return v === null || v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

/* ---------------- persistence helpers ---------------- */
function persistTheme() { localStorage.setItem(LS_KEYS.theme, THEME); }
function persistAttempts() { localStorage.setItem(LS_KEYS.attempts, JSON.stringify(ATTEMPTS)); }
function persistResult() { localStorage.setItem(LS_KEYS.result, JSON.stringify(RESULT)); }
function persistSession() {
  if (!SESSION) { localStorage.removeItem(LS_KEYS.session); return; }
  localStorage.setItem(LS_KEYS.session, JSON.stringify({
    testId: SESSION.test.id,
    answers: SESSION.answers,
    currentIndex: SESSION.currentIndex,
    timeLeft: SESSION.timeLeft,
    savedAt: Date.now()
  }));
}
function clearSession() { SESSION = null; localStorage.removeItem(LS_KEYS.session); }

/* ---------------- utils ---------------- */
function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

function difficultyBadgeClass(d) {
  if (d === "Easy") return "badge-easy";
  if (d === "Hard") return "badge-hard";
  if (d === "Medium") return "badge-medium";
  return "badge-mixed";
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function estimatePercentile(score, totalMarks) {
  const pct = Math.max(0, Math.min(100, (score / totalMarks) * 100));
  let percentile = 100 - Math.pow((100 - pct) / 100, 1.6) * 100;
  percentile = Math.max(0.1, Math.min(99.9, percentile));
  return percentile;
}

function answerAttempted(a) {
  return !!a && a.value !== null && a.value !== undefined && a.value !== "";
}

function isAnswerCorrect(q, a) {
  if (q.type === "mcq") return Number(a.value) === q.correctOption;
  const v = parseFloat(a.value);
  return !isNaN(v) && Math.abs(v - q.correctValue) <= q.tolerance;
}

function computeResult(test, answers, flat) {
  let correct = 0, incorrect = 0, unattempted = 0, score = 0;
  const subjectStats = {};
  test.subjects.forEach((s) => (subjectStats[s] = { correct: 0, incorrect: 0, unattempted: 0, total: 0, score: 0 }));
  const chapterStatsMap = {};

  flat.forEach((q) => {
    subjectStats[q.subject].total += 1;
    if (!chapterStatsMap[q.chapter]) chapterStatsMap[q.chapter] = { subject: q.subject, correct: 0, incorrect: 0, total: 0 };
    chapterStatsMap[q.chapter].total += 1;

    const a = answers[q.id];
    if (!answerAttempted(a)) {
      unattempted += 1;
      subjectStats[q.subject].unattempted += 1;
      return;
    }
    if (isAnswerCorrect(q, a)) {
      correct += 1; score += q.marks;
      subjectStats[q.subject].correct += 1; subjectStats[q.subject].score += q.marks;
      chapterStatsMap[q.chapter].correct += 1;
    } else {
      incorrect += 1; score -= q.negMarks;
      subjectStats[q.subject].incorrect += 1; subjectStats[q.subject].score -= q.negMarks;
      chapterStatsMap[q.chapter].incorrect += 1;
    }
  });

  const totalMarks = flat.length * 4;
  const accuracy = correct + incorrect > 0 ? (correct / (correct + incorrect)) * 100 : 0;
  const percentile = estimatePercentile(score, totalMarks);

  const chapterAnalysis = Object.entries(chapterStatsMap).map(([chapter, st]) => {
    const attempted = st.correct + st.incorrect;
    const acc = attempted > 0 ? (st.correct / attempted) * 100 : null;
    let tag = "Strong";
    if (attempted === 0) tag = "Unattempted";
    else if (acc < 50) tag = "Weak";
    else if (acc < 80) tag = "Moderate";
    return { chapter, ...st, accuracy: acc, tag };
  });

  return {
    testId: test.id, testTitle: test.title, score, totalMarks, correct, incorrect,
    unattempted, accuracy, percentile, subjectStats, chapterAnalysis,
    answers, flatIds: flat.map((q) => q.id), subjects: test.subjects
  };
}

/* Rehydrate the flat question list for a stored result, using its subjects. */
function resultFlatQuestions(result) {
  const bySubject = {};
  result.subjects.forEach((s) => (bySubject[s] = QUESTION_BANK[s]));
  return result.flatIds.map((id) => {
    for (const s of result.subjects) {
      const found = QUESTION_BANK[s].find((q) => q.id === id);
      if (found) return found;
    }
    return null;
  }).filter(Boolean);
}

/* ---------------- theme ---------------- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", THEME);
}
function toggleTheme() {
  THEME = THEME === "light" ? "dark" : "light";
  persistTheme();
  applyTheme();
  render();
}

/* ---------------- navigation actions ---------------- */
function openInstructions(testId) {
  const test = TEST_BANK.find((t) => t.id === testId);
  if (!test) return;
  PENDING_TEST = test;
  INSTRUCTIONS_CHECKED = false;
  VIEW = "instructions";
  render();
  window.scrollTo(0, 0);
}

function goDashboard() {
  stopTimer();
  clearSession();
  VIEW = "dashboard";
  SHOW_SUBMIT_MODAL = false;
  SHOW_MOBILE_PALETTE = false;
  render();
  window.scrollTo(0, 0);
}

function beginTest() {
  if (!PENDING_TEST) return;
  const test = PENDING_TEST;
  const flat = buildFlatQuestions(test);
  const answers = {};
  flat.forEach((q) => (answers[q.id] = { status: "not-visited", value: null }));
  SESSION = { test, flat, answers, currentIndex: 0, timeLeft: test.duration, subjectLastIndex: { [flat[0].subject]: 0 } };
  visitCurrentQuestion();
  persistSession();
  VIEW = "test";
  render();
  startTimer();
  window.scrollTo(0, 0);
}

function visitCurrentQuestion() {
  if (!SESSION) return;
  const q = SESSION.flat[SESSION.currentIndex];
  if (!q) return;
  const cur = SESSION.answers[q.id];
  if (cur.status === "not-visited") cur.status = "not-answered";
}

/* ---------------- timer ---------------- */
function startTimer() {
  stopTimer();
  TIMER_HANDLE = setInterval(tick, 1000);
}
function stopTimer() {
  if (TIMER_HANDLE) { clearInterval(TIMER_HANDLE); TIMER_HANDLE = null; }
}
function tick() {
  if (!SESSION) { stopTimer(); return; }
  SESSION.timeLeft -= 1;
  if (SESSION.timeLeft <= 0) {
    SESSION.timeLeft = 0;
    stopTimer();
    persistSession();
    autoSubmit();
    return;
  }
  persistSession();
  updateTimerDom();
}
function updateTimerDom() {
  const textEl = document.getElementById("timerText");
  const badgeEl = document.getElementById("timerBadge");
  const ringEl = document.getElementById("timerRingProgress");
  if (!textEl || !SESSION) return;
  textEl.textContent = formatTime(SESSION.timeLeft);
  const low = SESSION.timeLeft < 60;
  if (badgeEl) badgeEl.classList.toggle("low", low);
  if (ringEl) {
    const c = 2 * Math.PI * 15;
    const progress = SESSION.timeLeft / SESSION.test.duration;
    ringEl.setAttribute("stroke-dashoffset", String(c * (1 - Math.max(0, Math.min(1, progress)))));
  }
}

/* ---------------- test interactions ---------------- */
function currentQuestion() {
  if (!SESSION) return null;
  return SESSION.flat[SESSION.currentIndex] || null;
}

function selectOption(qid, optIdx) {
  if (!SESSION) return;
  SESSION.answers[qid].value = optIdx;
  persistSession();
  render();
}

function saveAndNext() {
  if (!SESSION) return;
  const q = currentQuestion();
  const a = SESSION.answers[q.id];
  a.status = answerAttempted(a) ? "answered" : "not-answered";
  persistSession();
  goToIndex(SESSION.currentIndex + 1);
}

function markForReviewNext() {
  if (!SESSION) return;
  const q = currentQuestion();
  const a = SESSION.answers[q.id];
  a.status = answerAttempted(a) ? "answered-marked" : "marked";
  persistSession();
  goToIndex(SESSION.currentIndex + 1);
}

function clearResponse() {
  if (!SESSION) return;
  const q = currentQuestion();
  const a = SESSION.answers[q.id];
  a.value = null;
  a.status = "not-answered";
  persistSession();
  render();
}

function prevQuestion() {
  if (!SESSION) return;
  goToIndex(SESSION.currentIndex - 1);
}

function goToIndex(idx) {
  if (!SESSION) return;
  if (idx < 0 || idx >= SESSION.flat.length) return;
  SESSION.currentIndex = idx;
  visitCurrentQuestion();
  persistSession();
  SHOW_MOBILE_PALETTE = false;
  render();
}

function switchSubject(subject) {
  if (!SESSION) return;
  const idx = SESSION.flat.findIndex((q) => q.subject === subject);
  if (idx === -1) return;
  goToIndex(idx);
}

/* ---------------- submit ---------------- */
function requestSubmit() {
  SHOW_SUBMIT_MODAL = true;
  render();
}
function cancelSubmit() {
  SHOW_SUBMIT_MODAL = false;
  render();
}
function confirmSubmit() {
  finalizeSubmit();
}
function autoSubmit() {
  finalizeSubmit();
}
function finalizeSubmit() {
  stopTimer();
  SHOW_SUBMIT_MODAL = false;
  const result = computeResult(SESSION.test, SESSION.answers, SESSION.flat);
  RESULT = result;
  ATTEMPTS[SESSION.test.id] = {
    score: result.score, totalMarks: result.totalMarks,
    date: new Date().toLocaleString()
  };
  persistAttempts();
  persistResult();
  clearSession();
  VIEW = "result";
  render();
  window.scrollTo(0, 0);
}

function retakeTest() {
  if (!RESULT) return;
  const test = TEST_BANK.find((t) => t.id === RESULT.testId);
  if (!test) return;
  PENDING_TEST = test;
  beginTest();
}

function goReview() {
  REVIEW_FILTER = "all";
  VIEW = "review";
  render();
  window.scrollTo(0, 0);
}

/* ---------------- init & resume ---------------- */
function tryResumeSession() {
  const saved = safeParse(localStorage.getItem(LS_KEYS.session), null);
  if (!saved) return;
  const test = TEST_BANK.find((t) => t.id === saved.testId);
  if (!test) { localStorage.removeItem(LS_KEYS.session); return; }
  const flat = buildFlatQuestions(test);
  const elapsed = Math.floor((Date.now() - saved.savedAt) / 1000);
  const timeLeft = saved.timeLeft - elapsed;

  if (timeLeft <= 0) {
    const result = computeResult(test, saved.answers, flat);
    RESULT = result;
    ATTEMPTS[test.id] = { score: result.score, totalMarks: result.totalMarks, date: new Date().toLocaleString() };
    persistAttempts();
    persistResult();
    localStorage.removeItem(LS_KEYS.session);
    VIEW = "result";
  } else {
    SESSION = { test, flat, answers: saved.answers, currentIndex: saved.currentIndex, timeLeft };
    VIEW = "test";
  }
}

/* ============================================================
   RENDERING
   ============================================================ */
function render() {
  const app = document.getElementById("app");
  let html = "";
  if (VIEW === "dashboard") html = renderDashboard();
  else if (VIEW === "instructions") html = renderInstructions();
  else if (VIEW === "test") html = renderTest();
  else if (VIEW === "result") html = renderResult();
  else if (VIEW === "review") html = renderReview();

  app.innerHTML = html;

  if (SHOW_SUBMIT_MODAL) app.insertAdjacentHTML("beforeend", renderSubmitModal());

  if (VIEW === "test") updateTimerDom();
}

function logoHtml(big) {
  return `
    <div class="logo">
      <div class="logo-mark">📘</div>
      <div style="display:flex;align-items:baseline;">
        <span class="logo-text" style="${big ? "font-size:24px;" : ""}">JEEVerse</span>
        <span class="logo-badge">PRO</span>
      </div>
    </div>`;
}

function themeToggleHtml() {
  return `<button class="theme-toggle" data-action="toggle-theme" aria-label="Toggle theme">${THEME === "light" ? "🌙" : "☀️"}</button>`;
}

function topbarHtml() {
  return `<div class="topbar">${logoHtml(false)}${themeToggleHtml()}</div>`;
}

/* ---------------- dashboard ---------------- */
function renderDashboard() {
  const sections = ["Full Syllabus Tests", "Chapter-wise Tests", "Previous Year Papers"];
  const sectionIcon = { "Full Syllabus Tests": "📋", "Chapter-wise Tests": "📝", "Previous Year Papers": "📄" };

  const sectionsHtml = sections.map((sec) => {
    const tests = TEST_BANK.filter((t) => t.section === sec);
    return `
      <div class="section">
        <div class="section-head">
          <span>${sectionIcon[sec]}</span>
          <h2>${sec}</h2>
        </div>
        <div class="card-grid">
          ${tests.map((t) => testCardHtml(t)).join("")}
        </div>
      </div>`;
  }).join("");

  return `
    <div class="page">
      ${topbarHtml()}
      <div class="hero">
        <div class="hero-eyebrow">LIVE CBT ENGINE</div>
        <div class="hero-title">Master JEE Main with precision practice.</div>
        <div class="hero-sub">Real exam-style CBT interface with negative marking, timers and full analysis.</div>
        <div class="hero-stats">
          <div class="hero-stat"><b>5</b><span>Tests</span></div>
          <div class="hero-stat"><b>15+</b><span>Questions</span></div>
          <div class="hero-stat"><b>3</b><span>Subjects</span></div>
        </div>
      </div>
      ${sectionsHtml}
      <div class="footer-note">Your progress and results are saved automatically on this device (localStorage). New mock tests can be added to the same question bank anytime.</div>
    </div>`;
}

function testCardHtml(test) {
  const q = test.subjects.reduce((sum, s) => sum + QUESTION_BANK[s].length, 0);
  const marks = q * 4;
  const attempt = ATTEMPTS[test.id];
  const subjectsChips = test.subjects.map((s) => {
    const m = SUBJECT_META[s];
    return `<span class="chip"><span style="color:var(${m.varName})">${m.icon}</span> ${m.label}</span>`;
  }).join("");

  return `
    <div class="test-card">
      <div class="test-card-top">
        <div class="test-card-title">${escapeHtml(test.title)}</div>
        <span class="badge ${difficultyBadgeClass(test.difficulty)}">${test.difficulty}</span>
      </div>
      <div class="test-card-desc">${escapeHtml(test.description)}</div>
      <div class="chip-row">${subjectsChips}</div>
      <div class="meta-row">
        <span>📄 ${q} Qs</span>
        <span>⏱ ${Math.round(test.duration / 60)} min</span>
        <span>🎯 ${marks} marks</span>
      </div>
      ${attempt ? `<div class="last-attempt">Last score: <b>${attempt.score}/${attempt.totalMarks}</b> · ${attempt.date}</div>` : ""}
      <button class="btn btn-primary" data-action="start-test" data-test-id="${test.id}">
        ${attempt ? "Retake Test" : "Start Test"}
      </button>
    </div>`;
}

/* ---------------- instructions ---------------- */
function renderInstructions() {
  const test = PENDING_TEST;
  if (!test) return renderDashboard();
  const q = test.subjects.reduce((sum, s) => sum + QUESTION_BANK[s].length, 0);
  const subjectNames = test.subjects.map((s) => SUBJECT_META[s].label).join(", ");
  const rules = [
    `The total duration of this test is ${Math.round(test.duration / 60)} minutes.`,
    `This test contains ${q} question${q > 1 ? "s" : ""} across ${subjectNames}.`,
    "Each correct answer awards +4 marks; each incorrect answer deducts 1 mark. Unattempted questions get 0 marks.",
    `Use "Save & Next" to save your response for a question and move to the next one.`,
    `Use "Mark for Review & Next" to flag a question for revisiting later without losing any saved answer.`,
    `Use "Clear Response" to remove your selected/entered answer for the current question.`,
    "The question palette (via the Questions button on mobile, or the side panel on larger screens) shows a live, colour-coded status of every question.",
    "The test will be submitted automatically the moment the timer reaches zero.",
    "Your progress is saved automatically on this device, so an accidental refresh will resume the test with the correct time remaining."
  ];

  return `
    <div class="page">
      ${topbarHtml()}
      <div class="panel">
        <h1>${escapeHtml(test.title)}</h1>
        <div class="panel-sub">Please read the instructions carefully before you begin.</div>
        <div class="rule-list">
          ${rules.map((r, i) => `<div class="rule"><b>${i + 1}.</b><span>${r}</span></div>`).join("")}
        </div>
        <label class="check-row">
          <input type="checkbox" id="instructionsCheck" ${INSTRUCTIONS_CHECKED ? "checked" : ""} />
          <span>I have read and understood the instructions above and agree to attempt this test with full academic integrity.</span>
        </label>
        <div class="btn-row">
          <button class="btn btn-outline" data-action="back-dashboard">Back</button>
          <button class="btn btn-primary grow2" data-action="begin-test" ${INSTRUCTIONS_CHECKED ? "" : "disabled"}>Start Test</button>
        </div>
      </div>
    </div>`;
}

/* ---------------- test screen ---------------- */
function renderTest() {
  if (!SESSION) return renderDashboard();
  const test = SESSION.test;
  const q = currentQuestion();
  const a = SESSION.answers[q.id];
  const status = a.status;
  const low = SESSION.timeLeft < 60;
  const progress = SESSION.timeLeft / test.duration;
  const c = 2 * Math.PI * 15;
  const dashOffset = c * (1 - Math.max(0, Math.min(1, progress)));

  const tabsHtml = test.subjects.map((s) => {
    const m = SUBJECT_META[s];
    const active = q.subject === s;
    return `
      <button class="subject-tab ${active ? "active" : ""}" style="${active ? `background:var(${m.varName});` : ""}"
        data-action="switch-subject" data-subject="${s}">
        ${m.icon} ${m.label}
      </button>`;
  }).join("");

  let questionBodyHtml = "";
  if (q.type === "mcq") {
    questionBodyHtml = `
      <div class="option-list">
        ${q.options.map((opt, i) => {
          const sel = a.value === i;
          return `
            <button class="option ${sel ? "selected" : ""}" data-action="select-option" data-qid="${q.id}" data-opt="${i}">
              <span class="option-letter">${String.fromCharCode(65 + i)}</span>
              <span class="option-label">${escapeHtml(opt)}</span>
            </button>`;
        }).join("")}
      </div>`;
  } else {
    const val = a.value === null || a.value === undefined ? "" : a.value;
    questionBodyHtml = `
      <div class="numeric-wrap">
        <label>Enter your numerical answer</label>
        <input type="text" inputmode="decimal" class="numeric-input" placeholder="e.g. 12.5"
          data-numeric-input data-qid="${q.id}" value="${escapeHtml(val)}" />
      </div>`;
  }

  return `
    <div class="test-shell">
      <div class="test-topbar">
        ${logoHtml(false)}
        <div class="top-right">
          <div class="timer-badge ${low ? "low" : ""}" id="timerBadge">
            <svg width="34" height="34" viewBox="0 0 34 34">
              <circle cx="17" cy="17" r="15" fill="none" stroke="var(--border)" stroke-width="3"></circle>
              <circle id="timerRingProgress" cx="17" cy="17" r="15" fill="none" stroke="${low ? "var(--danger)" : "var(--primary)"}" stroke-width="3"
                stroke-dasharray="${c}" stroke-dashoffset="${dashOffset}" stroke-linecap="round" transform="rotate(-90 17 17)"></circle>
            </svg>
            <span class="timer-text" id="timerText">${formatTime(SESSION.timeLeft)}</span>
          </div>
          <button class="palette-toggle" data-action="open-palette" aria-label="Open question palette">☰</button>
        </div>
      </div>

      <div class="subject-tabs">${tabsHtml}</div>

      <div class="test-body">
        <div class="question-col">
          <div class="q-meta-row">
            <span>Question ${SESSION.currentIndex + 1} of ${SESSION.flat.length} · ${escapeHtml(q.chapter)}</span>
            <span class="q-marks-chip">+${q.marks} / −${q.negMarks}</span>
          </div>
          <div class="q-card">
            <div class="q-text">${escapeHtml(q.question)}</div>
            ${questionBodyHtml}
          </div>
          <div class="status-line">Current status: <b style="color:var(--text)">${STATUS_LABEL[status]}</b></div>

          <div class="action-grid-2">
            <button class="action-btn btn-outline-marked" data-action="mark-next">🚩 Mark for Review & Next</button>
            <button class="action-btn btn-outline" data-action="clear-response">Clear Response</button>
          </div>
          <div class="action-grid-3">
            <button class="action-btn btn-outline" data-action="prev-question" ${SESSION.currentIndex === 0 ? "disabled" : ""}>← Previous</button>
            <button class="action-btn btn-primary" data-action="save-next">Save & Next</button>
            <button class="action-btn btn-danger" data-action="request-submit">📤 Submit</button>
          </div>
        </div>

        ${SHOW_MOBILE_PALETTE ? `<div class="palette-backdrop" data-action="close-palette"></div>` : ""}
        <aside class="palette ${SHOW_MOBILE_PALETTE ? "open" : ""}">
          <div class="palette-header">
            <strong>Question Palette</strong>
            <button class="palette-close" data-action="close-palette-btn" aria-label="Close question palette">✕</button>
          </div>
          ${paletteContentHtml()}
        </aside>
      </div>
    </div>`;
}

function paletteContentHtml() {
  const test = SESSION.test;
  const counts = { "not-visited": 0, "not-answered": 0, answered: 0, marked: 0, "answered-marked": 0 };
  SESSION.flat.forEach((q) => { counts[SESSION.answers[q.id].status]++; });

  const legendDefs = [
    { key: "not-visited", bg: "var(--surface-alt)", color: "var(--text-muted)" },
    { key: "not-answered", bg: "var(--danger)", color: "#fff" },
    { key: "answered", bg: "var(--success)", color: "#fff" },
    { key: "marked", bg: "var(--marked)", color: "#fff" },
    { key: "answered-marked", bg: "var(--marked)", color: "#fff" }
  ];

  const legendHtml = legendDefs.map((l) => `
    <div class="legend-row">
      <span class="legend-swatch" style="background:${l.bg}"></span>
      ${STATUS_LABEL[l.key]} <span class="legend-count">(${counts[l.key]})</span>
    </div>`).join("");

  const subjectsHtml = test.subjects.map((s) => {
    const m = SUBJECT_META[s];
    const cellsHtml = SESSION.flat.map((q, idx) => {
      if (q.subject !== s) return "";
      const st = SESSION.answers[q.id].status;
      const def = legendDefs.find((l) => l.key === st);
      const isCurrent = idx === SESSION.currentIndex;
      return `
        <button class="palette-cell ${isCurrent ? "current" : ""}" style="background:${def.bg};color:${def.color}"
          data-action="goto-question" data-idx="${idx}">
          ${idx + 1}
          ${st === "answered-marked" ? `<span class="dot"></span>` : ""}
        </button>`;
    }).join("");
    return `
      <div>
        <div class="palette-subject-label" style="color:var(${m.varName})">${m.label}</div>
        <div class="palette-grid">${cellsHtml}</div>
      </div>`;
  }).join("");

  return `<div class="legend">${legendHtml}</div>${subjectsHtml}`;
}

function renderSubmitModal() {
  const counts = { answered: 0, notAnswered: 0, marked: 0, notVisited: 0 };
  SESSION.flat.forEach((q) => {
    const st = SESSION.answers[q.id].status;
    if (st === "answered" || st === "answered-marked") counts.answered++;
    else if (st === "marked") counts.marked++;
    else if (st === "not-visited") counts.notVisited++;
    else counts.notAnswered++;
  });

  return `
    <div class="modal-overlay">
      <div class="modal-box">
        <div class="modal-title">⚠️ Submit Test?</div>
        <div class="modal-sub">Once submitted, you cannot change your answers.</div>
        <div class="modal-stats">
          <div class="modal-stat"><b style="color:var(--success)">${counts.answered}</b><span>Answered</span></div>
          <div class="modal-stat"><b style="color:var(--danger)">${counts.notAnswered}</b><span>Not Answered</span></div>
          <div class="modal-stat"><b style="color:var(--marked)">${counts.marked}</b><span>Marked for Review</span></div>
          <div class="modal-stat"><b style="color:var(--text-muted)">${counts.notVisited}</b><span>Not Visited</span></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" data-action="cancel-submit">Cancel</button>
          <button class="btn btn-danger" data-action="confirm-submit">Submit</button>
        </div>
      </div>
    </div>`;
}

/* ---------------- result screen ---------------- */
function renderResult() {
  if (!RESULT) return renderDashboard();
  const r = RESULT;
  const scorePct = Math.max(0, Math.min(100, (r.score / r.totalMarks) * 100));
  const weak = r.chapterAnalysis.filter((c) => c.tag === "Weak");

  const statTiles = [
    { icon: "✅", num: r.correct, label: "Correct", color: "var(--success)", bg: "var(--success-soft)" },
    { icon: "❌", num: r.incorrect, label: "Incorrect", color: "var(--danger)", bg: "var(--danger-soft)" },
    { icon: "⚪", num: r.unattempted, label: "Unattempted", color: "var(--text-muted)", bg: "var(--surface-alt)" },
    { icon: "🎯", num: `${r.accuracy.toFixed(1)}%`, label: "Accuracy", color: "var(--primary)", bg: "var(--primary-soft)" },
    { icon: "📈", num: `${r.percentile.toFixed(1)}`, label: "Est. Percentile", color: "var(--physics)", bg: "var(--primary-soft)" }
  ];

  const subjectRowsHtml = Object.entries(r.subjectStats).map(([s, st]) => {
    const m = SUBJECT_META[s];
    const max = st.total * 4;
    const pct = max > 0 ? Math.max(0, Math.min(100, (st.score / max) * 100)) : 0;
    return `
      <div class="subject-row">
        <div class="subject-row-top">
          <span class="sname">${m.icon} ${m.label}</span>
          <span class="sscore" style="color:var(${m.varName})">${st.score} / ${max}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(${m.varName})"></div></div>
        <div class="subject-row-sub">${st.correct} correct · ${st.incorrect} incorrect · ${st.unattempted} unattempted</div>
      </div>`;
  }).join("");

  const weakHtml = weak.length === 0
    ? `<div class="empty-note">No significantly weak chapters detected — nice consistency!</div>`
    : weak.map((c) => `
        <div class="weak-item">
          <span>${escapeHtml(c.chapter)}</span>
          <span>${c.accuracy.toFixed(0)}% accuracy</span>
        </div>`).join("");

  return `
    <div class="page page-wide">
      ${topbarHtml()}
      <div class="result-hero">
        <div class="trophy">🏆</div>
        <div class="rtitle">${escapeHtml(r.testTitle)}</div>
        <div class="result-score">${r.score} <span>/ ${r.totalMarks}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${scorePct}%"></div></div>
      </div>

      <div class="stat-grid">
        ${statTiles.map((t) => `
          <div class="stat-tile" style="background:${t.bg}">
            <div class="stat-icon">${t.icon}</div>
            <div class="stat-num" style="color:${t.color}">${t.num}</div>
            <div class="stat-label">${t.label}</div>
          </div>`).join("")}
      </div>

      <div class="block">
        <div class="block-head"><span>📊</span><h3>Subject-wise Analysis</h3></div>
        ${subjectRowsHtml}
      </div>

      <div class="block">
        <div class="block-head"><span>📉</span><h3>Weak Chapter Detection</h3></div>
        ${weakHtml}
      </div>

      <div class="action-grid-result">
        <button class="btn btn-primary" data-action="review-answers">👁 Review Answers</button>
        <button class="btn btn-outline" data-action="retake-test">🔁 Retake Test</button>
        <button class="btn btn-outline" data-action="back-dashboard">🏠 Dashboard</button>
      </div>
    </div>`;
}

/* ---------------- review screen ---------------- */
function renderReview() {
  if (!RESULT) return renderDashboard();
  const r = RESULT;
  const flat = resultFlatQuestions(r);

  function statusOf(q) {
    const a = r.answers[q.id];
    if (!answerAttempted(a)) return "unattempted";
    return isAnswerCorrect(q, a) ? "correct" : "incorrect";
  }

  const filtered = flat.filter((q) => REVIEW_FILTER === "all" || statusOf(q) === REVIEW_FILTER);
  const tabs = [["all", "All"], ["correct", "Correct"], ["incorrect", "Incorrect"], ["unattempted", "Unattempted"]];

  const tabsHtml = tabs.map(([k, l]) => `
    <button class="tab-btn ${REVIEW_FILTER === k ? "active" : ""}" data-action="set-filter" data-filter="${k}">${l}</button>
  `).join("");

  const cardsHtml = filtered.length === 0
    ? `<div class="empty-state">No questions in this category.</div>`
    : filtered.map((q) => {
        const st = statusOf(q);
        const a = r.answers[q.id];
        const m = SUBJECT_META[q.subject];
        const stColor = st === "correct" ? "var(--success)" : st === "incorrect" ? "var(--danger)" : "var(--text-muted)";
        const stBg = st === "correct" ? "var(--success-soft)" : st === "incorrect" ? "var(--danger-soft)" : "var(--surface-alt)";
        const stIcon = st === "correct" ? "✅" : st === "incorrect" ? "❌" : "⚪";

        let answersHtml = "";
        if (q.type === "mcq") {
          const yourText = answerAttempted(a) ? `${String.fromCharCode(65 + a.value)}. ${escapeHtml(q.options[a.value])}` : "Not attempted";
          answersHtml = `
            <div class="review-ans">Your answer: <b style="color:${answerAttempted(a) ? stColor : "var(--text-muted)"}">${yourText}</b></div>
            <div class="review-ans">Correct answer: <b style="color:var(--success)">${String.fromCharCode(65 + q.correctOption)}. ${escapeHtml(q.options[q.correctOption])}</b></div>`;
        } else {
          const yourText = answerAttempted(a) ? escapeHtml(a.value) : "Not attempted";
          answersHtml = `
            <div class="review-ans">Your answer: <b style="color:${answerAttempted(a) ? stColor : "var(--text-muted)"}">${yourText}</b></div>
            <div class="review-ans">Correct answer: <b style="color:var(--success)">${q.correctValue}</b></div>`;
        }

        return `
          <div class="review-card">
            <div class="review-card-top">
              <span class="review-sub-chap">${m.icon} ${m.label} · ${escapeHtml(q.chapter)}</span>
              <span class="status-pill" style="background:${stBg};color:${stColor}">${stIcon} ${st.charAt(0).toUpperCase() + st.slice(1)}</span>
            </div>
            <div class="review-q">${escapeHtml(q.question)}</div>
            <div class="review-answers-wrap">${answersHtml}</div>
            <div class="review-explain"><b>Explanation: </b>${escapeHtml(q.explanation)}</div>
          </div>`;
      }).join("");

  return `
    <div class="page page-wide">
      ${topbarHtml()}
      <div class="review-head">
        <h2>Answer Review</h2>
        <button class="link-btn" data-action="result-back">← Back to Result</button>
      </div>
      <div class="tab-row">${tabsHtml}</div>
      ${cardsHtml}
      <div class="action-grid-result">
        <button class="btn btn-outline" data-action="result-back">🏆 Back to Result</button>
        <button class="btn btn-primary" data-action="back-dashboard">🏠 Back to Dashboard</button>
      </div>
    </div>`;
}

/* ============================================================
   EVENT DELEGATION
   ============================================================ */
function handleClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn || btn.disabled) return;
  const action = btn.dataset.action;

  switch (action) {
    case "toggle-theme": toggleTheme(); break;
    case "start-test": openInstructions(btn.dataset.testId); break;
    case "back-dashboard": goDashboard(); break;
    case "begin-test": beginTest(); break;
    case "select-option": selectOption(btn.dataset.qid, parseInt(btn.dataset.opt, 10)); break;
    case "save-next": saveAndNext(); break;
    case "mark-next": markForReviewNext(); break;
    case "clear-response": clearResponse(); break;
    case "prev-question": prevQuestion(); break;
    case "goto-question": goToIndex(parseInt(btn.dataset.idx, 10)); break;
    case "switch-subject": switchSubject(btn.dataset.subject); break;
    case "open-palette": SHOW_MOBILE_PALETTE = true; render(); break;
    case "close-palette": SHOW_MOBILE_PALETTE = false; render(); break;
    case "close-palette-btn": SHOW_MOBILE_PALETTE = false; render(); break;
    case "request-submit": requestSubmit(); break;
    case "cancel-submit": cancelSubmit(); break;
    case "confirm-submit": confirmSubmit(); break;
    case "review-answers": goReview(); break;
    case "retake-test": retakeTest(); break;
    case "result-back": VIEW = "result"; render(); break;
    case "set-filter": REVIEW_FILTER = btn.dataset.filter; render(); break;
    default: break;
  }
}

function handleChange(e) {
  if (e.target.id === "instructionsCheck") {
    INSTRUCTIONS_CHECKED = e.target.checked;
    render();
  }
}

function handleInput(e) {
  if (e.target.matches("[data-numeric-input]")) {
    const qid = e.target.dataset.qid;
    if (!SESSION || !SESSION.answers[qid]) return;
    const val = e.target.value;
    SESSION.answers[qid].value = val === "" ? null : val;
    persistSession();
  }
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  applyTheme();
  tryResumeSession();
  render();

  const app = document.getElementById("app");
  app.addEventListener("click", handleClick);
  app.addEventListener("change", handleChange);
  app.addEventListener("input", handleInput);

  if (VIEW === "test") startTimer();

  window.addEventListener("beforeunload", () => {
    if (SESSION) persistSession();
  });
}

document.addEventListener("DOMContentLoaded", init);
