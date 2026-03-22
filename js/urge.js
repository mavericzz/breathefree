/* ============================================
   urge.js — Urge interruption system
   ============================================ */

const ENCOURAGEMENTS = [
  'You are stronger than this craving.',
  'This feeling is temporary. You are permanent.',
  'Every second you resist, you win.',
  'Your lungs are cheering for you right now.',
  'Breathe. You have already survived worse.',
  'This urge has a 100% failure rate against you.',
  'Think about tomorrow morning — smoke-free and proud.',
  'You are rewriting your story, one breath at a time.',
  'The craving peaks at 3 minutes, then fades.',
  'You chose freedom. This moment proves it.',
  'Your body is healing while you read this.',
  'Nobody ever regretted NOT smoking.',
];

const QUIZ_QUESTIONS = [
  { q: 'Smoking causes more deaths than HIV, drugs, alcohol, car accidents, and guns combined.', a: true },
  { q: 'Nicotine reaches your brain in about 10 seconds after inhalation.', a: true },
  { q: 'E-cigarettes are completely safe and have zero health risks.', a: false },
  { q: 'Within 1 year of quitting, heart disease risk drops by half.', a: true },
  { q: 'Smoking only affects the lungs, not other organs.', a: false },
  { q: 'Secondhand smoke contains more than 7,000 chemicals.', a: true },
  { q: 'The average smoker tries to quit 7 times before succeeding.', a: true },
  { q: 'Nicotine replacement therapy doubles your chances of quitting.', a: true },
  { q: 'Your sense of taste returns fully within 48 hours of quitting.', a: true },
  { q: 'Smoking a single cigarette can raise your blood pressure for 30 minutes.', a: true },
];

let countdownTimer = null;
let countdownSeconds = 90;
let breathingTimer = null;
let breathingPhase = 'idle'; // 'inhale' | 'hold' | 'exhale' | 'idle'
let encouragementTimer = null;
let encouragementIndex = 0;
let tapCount = 0;
let currentQuiz = null;
let activeDistraction = null;
let urgeStartTime = null;

const TOTAL_SECONDS = 90;
const CIRCUMFERENCE = 2 * Math.PI * 54; // radius 54 for the SVG ring

/**
 * Open the urge screen and start all systems.
 */
function openUrge() {
  urgeStartTime = Date.now();
  countdownSeconds = TOTAL_SECONDS;
  tapCount = 0;
  activeDistraction = null;

  window.App.showScreen('urge');
  startCountdown();
  startBreathing();
  startEncouragement();
  hideAllDistractions();
  showMainUrge();
}

/**
 * Close the urge screen and stop everything.
 */
function closeUrge() {
  const elapsed = urgeStartTime ? Math.floor((Date.now() - urgeStartTime) / 1000) : 0;
  const completed = countdownSeconds <= 0;
  window.Storage.logUrge(elapsed, completed);

  stopCountdown();
  stopBreathing();
  stopEncouragement();
  window.App.showScreen('dashboard');
}

/* ---- COUNTDOWN ---- */

function startCountdown() {
  stopCountdown();
  countdownSeconds = TOTAL_SECONDS;
  updateCountdownDisplay();

  countdownTimer = setInterval(() => {
    countdownSeconds = Math.max(0, countdownSeconds - 1);
    updateCountdownDisplay();

    if (countdownSeconds <= 0) {
      stopCountdown();
      onCountdownComplete();
    }
  }, 1000);
}

function stopCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

function updateCountdownDisplay() {
  const secondsEl = document.getElementById('urge-seconds');
  const ringEl = document.getElementById('urge-ring-fill');

  if (secondsEl) {
    secondsEl.textContent = countdownSeconds;
  }

  if (ringEl) {
    const progress = countdownSeconds / TOTAL_SECONDS;
    const offset = CIRCUMFERENCE * (1 - progress);
    ringEl.style.strokeDasharray = CIRCUMFERENCE;
    ringEl.style.strokeDashoffset = offset;
  }
}

function onCountdownComplete() {
  const secondsEl = document.getElementById('urge-seconds');
  if (secondsEl) {
    secondsEl.textContent = '0';
  }

  const labelEl = document.getElementById('urge-timer-label');
  if (labelEl) {
    labelEl.textContent = 'You did it!';
    labelEl.style.color = 'var(--primary)';
  }
}

/* ---- BREATHING ---- */

function startBreathing() {
  stopBreathing();
  const circle = document.getElementById('breathing-circle');
  if (!circle) return;

  breathingPhase = 'inhale';
  runBreathingCycle(circle);
}

function runBreathingCycle(circle) {
  const textEl = circle.querySelector('.breathing-circle__text');

  function setPhase(phase, label, duration) {
    circle.className = 'breathing-circle ' + phase;
    if (textEl) textEl.textContent = label;
    breathingPhase = phase;

    breathingTimer = setTimeout(() => {
      if (breathingPhase === 'idle') return;
      switch (phase) {
        case 'inhale':
          setPhase('hold', 'Hold', 4000);
          break;
        case 'hold':
          setPhase('exhale', 'Breathe Out', 4000);
          break;
        case 'exhale':
          setPhase('inhale', 'Breathe In', 4000);
          break;
      }
    }, duration);
  }

  setPhase('inhale', 'Breathe In', 4000);
}

function stopBreathing() {
  breathingPhase = 'idle';
  if (breathingTimer) {
    clearTimeout(breathingTimer);
    breathingTimer = null;
  }
  const circle = document.getElementById('breathing-circle');
  if (circle) {
    circle.className = 'breathing-circle';
  }
}

/* ---- ENCOURAGEMENT ---- */

function startEncouragement() {
  stopEncouragement();
  encouragementIndex = Math.floor(Math.random() * ENCOURAGEMENTS.length);
  updateEncouragement();

  encouragementTimer = setInterval(() => {
    encouragementIndex = (encouragementIndex + 1) % ENCOURAGEMENTS.length;
    updateEncouragement();
  }, 8000);
}

function updateEncouragement() {
  const el = document.getElementById('encouragement-text');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = ENCOURAGEMENTS[encouragementIndex];
    el.style.opacity = '1';
  }, 300);
}

function stopEncouragement() {
  if (encouragementTimer) {
    clearInterval(encouragementTimer);
    encouragementTimer = null;
  }
}

/* ---- DISTRACTIONS ---- */

function showMainUrge() {
  document.getElementById('urge-main-content')?.classList.add('active');
  document.getElementById('urge-main-content')?.style.setProperty('display', 'flex');
  hideAllDistractions();
}

function hideMainUrge() {
  const main = document.getElementById('urge-main-content');
  if (main) main.style.display = 'none';
}

function hideAllDistractions() {
  document.querySelectorAll('.distraction-view').forEach((el) => {
    el.classList.remove('active');
  });
}

function showDistraction(type) {
  activeDistraction = type;
  hideMainUrge();
  hideAllDistractions();

  const view = document.getElementById('distraction-' + type);
  if (view) view.classList.add('active');

  if (type === 'tap') {
    tapCount = 0;
    updateTapDisplay();
  } else if (type === 'quiz') {
    loadQuizQuestion();
  }
}

function backToUrgeMain() {
  activeDistraction = null;
  hideAllDistractions();
  showMainUrge();
}

/* ---- TAP GAME ---- */

function handleTap() {
  tapCount += 1;
  updateTapDisplay();
  const area = document.getElementById('tap-area');
  if (area) {
    area.style.animation = 'none';
    void area.offsetWidth; // trigger reflow
    area.style.animation = 'tapPop 150ms var(--ease-spring)';
  }
}

function updateTapDisplay() {
  const el = document.getElementById('tap-count');
  if (el) el.textContent = tapCount;
}

/* ---- QUIZ ---- */

function loadQuizQuestion() {
  const idx = Math.floor(Math.random() * QUIZ_QUESTIONS.length);
  currentQuiz = QUIZ_QUESTIONS[idx];

  const qEl = document.getElementById('quiz-question-text');
  const resultEl = document.getElementById('quiz-result');

  if (qEl) qEl.textContent = currentQuiz.q;
  if (resultEl) {
    resultEl.textContent = '';
    resultEl.className = 'quiz-result';
  }
}

function answerQuiz(answer) {
  if (!currentQuiz) return;

  const resultEl = document.getElementById('quiz-result');
  if (!resultEl) return;

  const correct = answer === currentQuiz.a;
  resultEl.textContent = correct ? 'Correct!' : 'Not quite — but now you know!';
  resultEl.className = 'quiz-result ' + (correct ? 'correct' : 'incorrect');

  setTimeout(loadQuizQuestion, 2000);
}

/**
 * Initialize urge screen event handlers.
 */
function initUrge() {
  // Close button
  const closeBtn = document.getElementById('urge-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeUrge);
  }

  // SOS button
  const sosBtn = document.getElementById('sos-btn');
  if (sosBtn) {
    sosBtn.addEventListener('click', openUrge);
  }

  // Distraction cards
  document.getElementById('distraction-tap-card')?.addEventListener('click', () => showDistraction('tap'));
  document.getElementById('distraction-quiz-card')?.addEventListener('click', () => showDistraction('quiz'));
  document.getElementById('distraction-squeeze-card')?.addEventListener('click', () => showDistraction('squeeze'));

  // Back buttons
  document.querySelectorAll('.distraction-back').forEach((btn) => {
    btn.addEventListener('click', backToUrgeMain);
  });

  // Tap game
  document.getElementById('tap-area')?.addEventListener('click', handleTap);

  // Quiz buttons
  document.getElementById('quiz-true')?.addEventListener('click', () => answerQuiz(true));
  document.getElementById('quiz-false')?.addEventListener('click', () => answerQuiz(false));
}

window.Urge = Object.freeze({
  openUrge,
  closeUrge,
  initUrge,
});
