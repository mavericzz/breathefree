/* ============================================
   relapse.js — Relapse recovery flow
   ============================================ */

const RELAPSE_TRIGGERS = [
  'Stress',
  'Social pressure',
  'Boredom',
  'Alcohol',
  'Morning routine',
  'After a meal',
  'Emotional moment',
  'Other',
];

let selectedRelapseTrigger = '';

/**
 * Open the relapse screen and populate preserved stats.
 */
function openRelapse() {
  selectedRelapseTrigger = '';
  renderRelapseTriggers();
  updatePreservedStats();
  window.App.showScreen('relapse');
}

/**
 * Show the stats the user achieved before this slip.
 */
function updatePreservedStats() {
  const stats = window.Dashboard.calculateStats();

  const moneyEl = document.getElementById('relapse-stat-money');
  const cigsEl = document.getElementById('relapse-stat-cigarettes');
  const lifeEl = document.getElementById('relapse-stat-life');

  if (moneyEl) moneyEl.textContent = '$' + stats.money.toFixed(2);
  if (cigsEl) cigsEl.textContent = stats.cigarettes.toLocaleString();
  if (lifeEl) lifeEl.textContent = stats.lifeHours.toFixed(1) + 'h';
}

/**
 * Render trigger pill buttons for relapse screen.
 */
function renderRelapseTriggers() {
  const container = document.getElementById('relapse-triggers');
  if (!container) return;

  container.innerHTML = RELAPSE_TRIGGERS.map((t) => {
    return `<button class="chip" data-relapse-trigger="${t}">${t}</button>`;
  }).join('');

  container.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      // Deselect others
      container.querySelectorAll('.chip').forEach((c) => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedRelapseTrigger = chip.dataset.relapseTrigger;
    });
  });
}

/**
 * Restart the streak while preserving cumulative stats.
 */
function restartStreak() {
  const currentStats = window.Dashboard.calculateCurrentStreakStats();
  window.Storage.logRelapse(selectedRelapseTrigger, {
    cigarettes: currentStats.cigarettes,
    money: currentStats.money,
    life: currentStats.lifeHours,
  });
  window.App.showScreen('dashboard');
}

/**
 * Open a simple journal modal.
 */
function openJournal() {
  const overlay = document.getElementById('journal-overlay');
  if (overlay) {
    overlay.classList.add('active');
    requestAnimationFrame(() => overlay.classList.add('visible'));
  }
}

function closeJournal() {
  const overlay = document.getElementById('journal-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
    setTimeout(() => overlay.classList.remove('active'), 300);
  }
}

function saveJournalEntry() {
  const textarea = document.getElementById('journal-textarea');
  const entry = textarea ? textarea.value.trim() : '';

  if (entry) {
    window.Storage.setState((draft) => {
      if (!draft.journalEntries) {
        draft.journalEntries = [];
      }
      draft.journalEntries = [
        ...draft.journalEntries,
        { timestamp: new Date().toISOString(), text: entry },
      ];
    });
  }

  if (textarea) textarea.value = '';
  closeJournal();
  restartStreak();
}

/**
 * Initialize relapse screen event handlers.
 */
function initRelapse() {
  document.getElementById('relapse-restart')?.addEventListener('click', restartStreak);
  document.getElementById('relapse-journal')?.addEventListener('click', openJournal);
  document.getElementById('relapse-breathe')?.addEventListener('click', () => {
    window.Urge.openUrge();
  });

  // Journal modal
  document.getElementById('journal-close')?.addEventListener('click', closeJournal);
  document.getElementById('journal-save')?.addEventListener('click', saveJournalEntry);

  // Relapse link from dashboard
  document.getElementById('relapse-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    openRelapse();
  });
}

window.Relapse = Object.freeze({
  openRelapse,
  restartStreak,
  initRelapse,
  RELAPSE_TRIGGERS,
});
