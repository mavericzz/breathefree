/* ============================================
   dashboard.js — Streak, stats, badges, calc
   ============================================ */

const MILESTONES = [
  { days: 1,   label: '1 Day',     icon: '🌱' },
  { days: 3,   label: '3 Days',    icon: '🌿' },
  { days: 7,   label: '1 Week',    icon: '🌳' },
  { days: 14,  label: '2 Weeks',   icon: '💪' },
  { days: 30,  label: '1 Month',   icon: '⭐' },
  { days: 90,  label: '3 Months',  icon: '🏆' },
  { days: 180, label: '6 Months',  icon: '🔥' },
  { days: 365, label: '1 Year',    icon: '👑' },
];

const AFFIRMATIONS = [
  'I am stronger than any craving.',
  'Every breath I take is cleaner than the last.',
  'I choose health. I choose freedom.',
  'My lungs are healing right now.',
  'I am not depriving myself — I am freeing myself.',
  'Cravings are temporary. My decision is permanent.',
  'I deserve to breathe freely.',
  'Each smoke-free hour is a victory.',
  'I control my choices. Cigarettes do not control me.',
  'My body thanks me with every passing minute.',
  'I am becoming the healthiest version of myself.',
  'The urge will pass whether I smoke or not.',
  'I am saving my money and my life.',
  'Freedom feels better than any cigarette ever could.',
  'I am proud of every day I choose myself.',
  'My future self is thanking me right now.',
  'I am breaking the cycle, one moment at a time.',
  'Breathing clean air is my new normal.',
  'I am not losing anything — I am gaining everything.',
  'Every day smoke-free is a day truly lived.',
  'I have survived 100% of my cravings so far.',
  'The best time to quit was yesterday. The next best is now.',
  'I am rewiring my brain for freedom.',
  'Cigarettes were never my friend.',
];

let affirmationIndex = 0;
let statsInterval = null;

/**
 * Calculate current stats from state.
 * @returns {{ days: number, money: number, cigarettes: number, lifeHours: number }}
 */
function calculateStats() {
  const state = window.Storage.getState();
  if (!state.streakStart) {
    return { days: 0, money: 0, cigarettes: 0, lifeHours: 0 };
  }

  const now = Date.now();
  const start = new Date(state.streakStart).getTime();
  const diffMs = Math.max(0, now - start);
  const days = diffMs / (1000 * 60 * 60 * 24);

  const { cigarettesPerDay, pricePerCigarette } = state.settings;
  const cigarettes = Math.floor(days * cigarettesPerDay);
  const money = days * cigarettesPerDay * pricePerCigarette;
  const lifeMinutes = cigarettes * 11;
  const lifeHours = lifeMinutes / 60;

  return {
    days: Math.floor(days),
    money: money + (state.totalMoneySaved || 0),
    cigarettes: cigarettes + (state.totalCigarettesAvoided || 0),
    lifeHours: lifeHours + (state.totalLifeRegained || 0),
  };
}

/**
 * Get current streak stats only (no cumulative).
 */
function calculateCurrentStreakStats() {
  const state = window.Storage.getState();
  if (!state.streakStart) {
    return { days: 0, money: 0, cigarettes: 0, lifeHours: 0 };
  }

  const now = Date.now();
  const start = new Date(state.streakStart).getTime();
  const diffMs = Math.max(0, now - start);
  const days = diffMs / (1000 * 60 * 60 * 24);

  const { cigarettesPerDay, pricePerCigarette } = state.settings;
  const cigarettes = Math.floor(days * cigarettesPerDay);
  const money = days * cigarettesPerDay * pricePerCigarette;
  const lifeMinutes = cigarettes * 11;

  return {
    days: Math.floor(days),
    money,
    cigarettes,
    lifeHours: lifeMinutes / 60,
  };
}

/**
 * Get the next milestone and progress toward it.
 */
function getNextMilestone(currentDays) {
  const next = MILESTONES.find((m) => m.days > currentDays);
  if (!next) {
    return { milestone: MILESTONES[MILESTONES.length - 1], progress: 1 };
  }
  const prev = MILESTONES.filter((m) => m.days <= currentDays).pop();
  const prevDays = prev ? prev.days : 0;
  const progress = (currentDays - prevDays) / (next.days - prevDays);
  return { milestone: next, progress: Math.min(1, Math.max(0, progress)) };
}

/**
 * Generate a greeting based on streak days.
 */
function getGreeting(days) {
  if (days === 0) return 'Your journey begins today';
  if (days === 1) return 'Day 1 — You are incredible';
  if (days < 3) return 'Keep going, warrior';
  if (days < 7) return 'Building momentum';
  if (days < 14) return 'One full week and counting';
  if (days < 30) return 'You are unstoppable';
  if (days < 90) return 'A month of freedom';
  if (days < 180) return 'You are truly free';
  if (days < 365) return 'Half a year of clarity';
  return 'A full year — you did it';
}

/**
 * Update all dashboard DOM elements.
 */
function updateDisplay() {
  const stats = calculateStats();

  // Streak days
  const daysEl = document.getElementById('streak-days');
  if (daysEl) daysEl.textContent = stats.days;

  // Greeting
  const greetEl = document.getElementById('dashboard-greeting');
  if (greetEl) greetEl.textContent = getGreeting(stats.days);

  // Stats
  const moneyEl = document.getElementById('stat-money');
  if (moneyEl) moneyEl.textContent = '$' + stats.money.toFixed(2);

  const cigsEl = document.getElementById('stat-cigarettes');
  if (cigsEl) cigsEl.textContent = stats.cigarettes.toLocaleString();

  const lifeEl = document.getElementById('stat-life');
  if (lifeEl) lifeEl.textContent = stats.lifeHours.toFixed(1) + 'h';

  // Streak progress bar
  const { milestone, progress } = getNextMilestone(stats.days);
  const fillEl = document.getElementById('streak-progress-fill');
  if (fillEl) fillEl.style.width = (progress * 100) + '%';

  const nextEl = document.getElementById('streak-next-milestone');
  if (nextEl) nextEl.textContent = 'Next: ' + milestone.label;

  // Badges
  updateBadges(stats.days);
}

/**
 * Update badge earned/locked states.
 */
function updateBadges(currentDays) {
  const container = document.getElementById('badges-container');
  if (!container) return;

  container.innerHTML = MILESTONES.map((m) => {
    const earned = currentDays >= m.days;
    return `
      <div class="badge ${earned ? 'earned' : 'locked'}">
        <div class="badge__circle">${m.icon}</div>
        <span class="badge__label">${m.label}</span>
      </div>
    `;
  }).join('');
}

/**
 * Get a random affirmation (cycles through all).
 */
function getNextAffirmation() {
  affirmationIndex = (affirmationIndex + 1) % AFFIRMATIONS.length;
  return AFFIRMATIONS[affirmationIndex];
}

/**
 * Refresh the affirmation card text.
 */
function refreshAffirmation() {
  const el = document.getElementById('affirmation-text');
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = '"' + getNextAffirmation() + '"';
    el.style.opacity = '1';
  }, 200);
}

/**
 * Start auto-refresh interval.
 */
function startDashboardRefresh() {
  stopDashboardRefresh();
  updateDisplay();
  statsInterval = setInterval(updateDisplay, 60000);
}

/**
 * Stop auto-refresh interval.
 */
function stopDashboardRefresh() {
  if (statsInterval) {
    clearInterval(statsInterval);
    statsInterval = null;
  }
}

/**
 * Initialize dashboard event listeners.
 */
function initDashboard() {
  const affirmationCard = document.getElementById('affirmation-card');
  if (affirmationCard) {
    affirmationCard.addEventListener('click', refreshAffirmation);
  }

  // Set initial affirmation
  const el = document.getElementById('affirmation-text');
  if (el) {
    affirmationIndex = Math.floor(Math.random() * AFFIRMATIONS.length);
    el.textContent = '"' + AFFIRMATIONS[affirmationIndex] + '"';
  }
}

window.Dashboard = Object.freeze({
  calculateStats,
  calculateCurrentStreakStats,
  updateDisplay,
  refreshAffirmation,
  startDashboardRefresh,
  stopDashboardRefresh,
  initDashboard,
  getNextAffirmation,
  AFFIRMATIONS,
});
