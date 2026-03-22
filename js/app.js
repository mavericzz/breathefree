/* ============================================
   app.js — Main router & screen manager
   ============================================ */

let currentScreen = null;

/**
 * Show a screen by name. Hides all other screens.
 * @param {string} name  The data-screen value
 */
function showScreen(name) {
  const screens = document.querySelectorAll('[data-screen]');
  const isFirstRender = currentScreen === null;

  screens.forEach((screen) => {
    if (screen.dataset.screen === name) {
      screen.classList.add('active');
      // Trigger reflow so transition works
      void screen.offsetWidth;
      screen.classList.add('visible');
    } else {
      screen.classList.remove('visible');
      if (isFirstRender) {
        // Immediately hide on first render — no animation needed
        screen.classList.remove('active');
      } else {
        // Wait for fade-out, then hide
        const s = screen;
        const targetName = name;
        setTimeout(() => {
          // Only remove active if this screen is still not the current target
          if (!s.classList.contains('visible') && s.dataset.screen !== currentScreen) {
            s.classList.remove('active');
          }
        }, 300);
      }
    }
  });

  currentScreen = name;

  // Show/hide SOS button
  const sos = document.getElementById('sos-container');
  if (sos) {
    sos.classList.toggle('visible', name === 'dashboard');
  }

  // Show/hide nav bar
  const nav = document.getElementById('nav-bar');
  const navScreens = ['dashboard', 'triggers', 'identity', 'settings'];
  if (nav) {
    nav.style.display = navScreens.includes(name) ? 'flex' : 'none';
  }

  // Update active nav item
  document.querySelectorAll('.nav-bar__item').forEach((item) => {
    item.classList.toggle('active', item.dataset.nav === name);
  });

  // Screen-specific hooks
  if (name === 'dashboard') {
    window.Dashboard.startDashboardRefresh();
  } else {
    window.Dashboard.stopDashboardRefresh();
  }

  if (name === 'triggers') {
    window.Triggers.renderTriggers();
  }
}

/**
 * Initialize the app on DOM ready.
 */
function init() {
  const state = window.Storage.getState();

  // Initialize all modules
  window.Dashboard.initDashboard();
  window.Urge.initUrge();
  window.Identity.initIdentity();
  window.Relapse.initRelapse();

  // Entry screen buttons
  document.getElementById('btn-ready')?.addEventListener('click', () => {
    showScreen('triggers');
  });

  document.getElementById('btn-not-yet')?.addEventListener('click', () => {
    showScreen('nudge');
  });

  // Nudge screen buttons
  document.getElementById('nudge-ready')?.addEventListener('click', () => {
    showScreen('triggers');
  });

  document.getElementById('nudge-remind')?.addEventListener('click', () => {
    scheduleReminder();
    showFeedback('nudge-remind', 'Reminder set for tomorrow');
  });

  document.getElementById('nudge-explore')?.addEventListener('click', () => {
    // Demo mode: set minimal state so dashboard works
    if (!state.onboarded) {
      window.Storage.setState((draft) => {
        draft.streakStart = new Date().toISOString();
        draft.quitDate = new Date().toISOString();
      });
    }
    showScreen('dashboard');
  });

  // Triggers continue button
  document.getElementById('triggers-continue')?.addEventListener('click', () => {
    window.Triggers.saveTriggers();
    showScreen('identity');
  });

  // Nav bar
  document.querySelectorAll('.nav-bar__item').forEach((item) => {
    item.addEventListener('click', () => {
      const target = item.dataset.nav;
      if (target) showScreen(target);
    });
  });

  // Settings
  initSettings();

  // Route to correct initial screen
  if (state.onboarded) {
    showScreen('dashboard');
  } else {
    showScreen('entry');
  }

  // Register service worker
  registerSW();
}

/**
 * Initialize settings screen handlers.
 */
function initSettings() {
  const cigsInput = document.getElementById('settings-cigs');
  const priceInput = document.getElementById('settings-price');
  const resetBtn = document.getElementById('settings-reset');

  const state = window.Storage.getState();

  if (cigsInput) {
    cigsInput.value = state.settings.cigarettesPerDay;
    cigsInput.addEventListener('change', () => {
      const val = Math.max(1, parseInt(cigsInput.value, 10) || 20);
      cigsInput.value = val;
      window.Storage.updateSettings({ cigarettesPerDay: val });
      window.Dashboard.updateDisplay();
    });
  }

  if (priceInput) {
    priceInput.value = state.settings.pricePerCigarette.toFixed(3);
    priceInput.addEventListener('change', () => {
      const val = Math.max(0.01, parseFloat(priceInput.value) || 0.475);
      priceInput.value = val.toFixed(3);
      window.Storage.updateSettings({ pricePerCigarette: val });
      window.Dashboard.updateDisplay();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('This will erase ALL your data. Are you sure?')) {
        window.Storage.resetAll();
        showScreen('entry');
      }
    });
  }
}

/**
 * Show temporary feedback text on a button.
 */
function showFeedback(btnId, message) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const original = btn.textContent;
  btn.textContent = message;
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = original;
    btn.disabled = false;
  }, 2000);
}

/**
 * Schedule a local notification reminder (best-effort).
 */
function scheduleReminder() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  // Store a reminder timestamp — a real PWA would use Push API
  window.Storage.setState((draft) => {
    draft.reminderSet = new Date(Date.now() + 86400000).toISOString();
  });
}

/**
 * Register service worker for offline support.
 */
function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed — app still works without it
    });
  }
}

// Expose on window
window.App = Object.freeze({
  showScreen,
  init,
});

// Boot
document.addEventListener('DOMContentLoaded', init);
