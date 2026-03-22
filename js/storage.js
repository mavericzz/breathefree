/* ============================================
   storage.js — Immutable localStorage wrapper
   ============================================ */

const STORAGE_KEY = 'breathefree_state';

const DEFAULT_STATE = Object.freeze({
  quitDate: null,
  triggers: { when: [], why: [] },
  commitment: '',
  totalCigarettesAvoided: 0,
  totalMoneySaved: 0,
  totalLifeRegained: 0,
  urges: [],
  relapses: [],
  streakStart: null,
  onboarded: false,
  settings: {
    cigarettesPerDay: 20,
    pricePerCigarette: 0.475,
  },
});

/**
 * Returns a deep-frozen copy of the current state.
 * @returns {object}
 */
function getState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(DEFAULT_STATE);
    }
    const parsed = JSON.parse(raw);
    // Merge with defaults so new keys always exist
    const merged = {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      triggers: {
        ...structuredClone(DEFAULT_STATE.triggers),
        ...(parsed.triggers || {}),
      },
      settings: {
        ...structuredClone(DEFAULT_STATE.settings),
        ...(parsed.settings || {}),
      },
    };
    return Object.freeze(merged);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

/**
 * Applies an updater function to produce a new state and persists it.
 * The updater receives a mutable clone; the original state is never mutated.
 * @param {(draft: object) => void} updater
 * @returns {object} The new frozen state
 */
function setState(updater) {
  const current = structuredClone(getState());
  updater(current);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  return Object.freeze(current);
}

/**
 * Initialises a new quit session.
 * @returns {object}
 */
function startQuit(triggers, commitment) {
  const now = new Date().toISOString();
  return setState((draft) => {
    draft.quitDate = now;
    draft.streakStart = now;
    draft.triggers = { ...triggers };
    draft.commitment = commitment || '';
    draft.onboarded = true;
  });
}

/**
 * Logs an urge event.
 * @param {number} duration  Seconds the user resisted
 * @param {boolean} completed  Whether the 90-second timer finished
 * @returns {object}
 */
function logUrge(duration, completed) {
  return setState((draft) => {
    draft.urges = [
      ...draft.urges,
      {
        timestamp: new Date().toISOString(),
        duration,
        completed,
      },
    ];
  });
}

/**
 * Logs a relapse event and performs a smart streak restart.
 * Preserves cumulative stats, resets streak counter.
 * @param {string} trigger
 * @param {object} statsAtRelapse  { cigarettes, money, life }
 * @returns {object}
 */
function logRelapse(trigger, statsAtRelapse) {
  return setState((draft) => {
    draft.relapses = [
      ...draft.relapses,
      {
        timestamp: new Date().toISOString(),
        trigger: trigger || 'unknown',
      },
    ];
    // Accumulate totals before resetting streak
    draft.totalCigarettesAvoided += statsAtRelapse.cigarettes || 0;
    draft.totalMoneySaved += statsAtRelapse.money || 0;
    draft.totalLifeRegained += statsAtRelapse.life || 0;
    // Reset streak
    draft.streakStart = new Date().toISOString();
  });
}

/**
 * Resets all data back to defaults.
 */
function resetAll() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Updates settings.
 * @param {object} patch
 * @returns {object}
 */
function updateSettings(patch) {
  return setState((draft) => {
    draft.settings = { ...draft.settings, ...patch };
  });
}

// Expose on window for other modules
window.Storage = Object.freeze({
  getState,
  setState,
  startQuit,
  logUrge,
  logRelapse,
  resetAll,
  updateSettings,
});
