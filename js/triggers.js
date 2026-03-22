/* ============================================
   triggers.js — Trigger mapping logic
   ============================================ */

const WHEN_TRIGGERS = [
  'Morning coffee',
  'After meals',
  'Work breaks',
  'Driving',
  'Before bed',
  'Social events',
  'On the phone',
  'When bored',
];

const WHY_TRIGGERS = [
  { id: 'stress',   label: 'Stress Relief',   icon: '😤' },
  { id: 'habit',    label: 'Pure Habit',       icon: '🔄' },
  { id: 'boredom',  label: 'Boredom',          icon: '😑' },
  { id: 'social',   label: 'Social Pressure',  icon: '👥' },
];

let selectedWhen = [];
let selectedWhy = [];

/**
 * Render trigger chips and cards into the DOM.
 */
function renderTriggers() {
  const chipsContainer = document.getElementById('trigger-chips');
  const gridContainer = document.getElementById('trigger-grid');

  if (!chipsContainer || !gridContainer) return;

  // Load existing selections from state
  const state = window.Storage.getState();
  selectedWhen = [...(state.triggers.when || [])];
  selectedWhy = [...(state.triggers.why || [])];

  // Render when-chips
  chipsContainer.innerHTML = WHEN_TRIGGERS.map((t) => {
    const isSelected = selectedWhen.includes(t);
    return `<button class="chip ${isSelected ? 'selected' : ''}" data-trigger-when="${t}">${t}</button>`;
  }).join('');

  // Render why-cards
  gridContainer.innerHTML = WHY_TRIGGERS.map((t) => {
    const isSelected = selectedWhy.includes(t.id);
    return `
      <div class="reason-card ${isSelected ? 'selected' : ''}" data-trigger-why="${t.id}">
        <span class="reason-card__icon">${t.icon}</span>
        <span class="reason-card__label">${t.label}</span>
      </div>
    `;
  }).join('');

  // Attach chip handlers
  chipsContainer.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const value = chip.dataset.triggerWhen;
      if (selectedWhen.includes(value)) {
        selectedWhen = selectedWhen.filter((v) => v !== value);
        chip.classList.remove('selected');
      } else {
        selectedWhen = [...selectedWhen, value];
        chip.classList.add('selected');
      }
    });
  });

  // Attach card handlers
  gridContainer.querySelectorAll('.reason-card').forEach((card) => {
    card.addEventListener('click', () => {
      const value = card.dataset.triggerWhy;
      if (selectedWhy.includes(value)) {
        selectedWhy = selectedWhy.filter((v) => v !== value);
        card.classList.remove('selected');
      } else {
        selectedWhy = [...selectedWhy, value];
        card.classList.add('selected');
      }
    });
  });
}

/**
 * Get the currently selected triggers.
 * @returns {{ when: string[], why: string[] }}
 */
function getSelections() {
  return {
    when: [...selectedWhen],
    why: [...selectedWhy],
  };
}

/**
 * Save current trigger selections to localStorage.
 */
function saveTriggers() {
  window.Storage.setState((draft) => {
    draft.triggers = {
      when: [...selectedWhen],
      why: [...selectedWhy],
    };
  });
}

window.Triggers = Object.freeze({
  renderTriggers,
  getSelections,
  saveTriggers,
  WHEN_TRIGGERS,
  WHY_TRIGGERS,
});
