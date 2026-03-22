/* ============================================
   identity.js — Affirmations, commitment, timeline
   ============================================ */

const TIMELINE_STOPS = [
  {
    label: 'Now',
    benefit: 'Your heart rate and blood pressure begin to drop within 20 minutes of your last cigarette.',
  },
  {
    label: '1 Week',
    benefit: 'Nerve endings start to regenerate. Your sense of taste and smell sharpen noticeably.',
  },
  {
    label: '1 Month',
    benefit: 'Lung function improves by up to 30%. Circulation gets significantly better.',
  },
  {
    label: '3 Months',
    benefit: 'Coughing and shortness of breath decrease. Your immune system is bouncing back.',
  },
  {
    label: '6 Months',
    benefit: 'Sinus congestion and fatigue decrease. You have noticeably more energy throughout the day.',
  },
  {
    label: '1 Year',
    benefit: 'Your risk of coronary heart disease is now HALF that of a smoker. You did something extraordinary.',
  },
];

let currentTimelineIndex = 0;

/**
 * Initialize the identity screen elements and handlers.
 */
function initIdentity() {
  const slider = document.getElementById('timeline-slider');
  const benefitText = document.getElementById('timeline-benefit-text');
  const labelStart = document.getElementById('timeline-label-start');
  const labelEnd = document.getElementById('timeline-label-end');
  const commitInput = document.getElementById('commitment-input');
  const sealBtn = document.getElementById('seal-commitment');

  if (!slider || !benefitText) return;

  // Set slider range
  slider.min = 0;
  slider.max = TIMELINE_STOPS.length - 1;
  slider.value = 0;

  // Set labels
  if (labelStart) labelStart.textContent = TIMELINE_STOPS[0].label;
  if (labelEnd) labelEnd.textContent = TIMELINE_STOPS[TIMELINE_STOPS.length - 1].label;

  // Show initial benefit
  updateBenefit(0);

  // Slider interaction
  slider.addEventListener('input', () => {
    const idx = parseInt(slider.value, 10);
    updateBenefit(idx);
  });

  // Load existing commitment
  const state = window.Storage.getState();
  if (commitInput && state.commitment) {
    commitInput.value = state.commitment;
  }

  // Seal commitment button
  if (sealBtn) {
    sealBtn.addEventListener('click', () => {
      handleCommitment();
    });
  }

  // Identity affirmation card
  const identityAffirmation = document.getElementById('identity-affirmation');
  if (identityAffirmation) {
    identityAffirmation.addEventListener('click', () => {
      const textEl = identityAffirmation.querySelector('.affirmation-card__text');
      if (textEl) {
        textEl.style.opacity = '0';
        setTimeout(() => {
          textEl.textContent = '"' + window.Dashboard.getNextAffirmation() + '"';
          textEl.style.opacity = '1';
        }, 200);
      }
    });
  }
}

function updateBenefit(index) {
  currentTimelineIndex = index;
  const benefitText = document.getElementById('timeline-benefit-text');
  const currentLabel = document.getElementById('timeline-current-label');

  if (benefitText) {
    benefitText.style.opacity = '0';
    setTimeout(() => {
      benefitText.textContent = TIMELINE_STOPS[index].benefit;
      benefitText.style.opacity = '1';
    }, 150);
  }

  if (currentLabel) {
    currentLabel.textContent = TIMELINE_STOPS[index].label;
  }
}

function handleCommitment() {
  const commitInput = document.getElementById('commitment-input');
  const commitment = commitInput ? commitInput.value.trim() : '';
  const triggers = window.Triggers.getSelections();

  window.Storage.startQuit(triggers, commitment);
  window.App.showScreen('dashboard');
}

window.Identity = Object.freeze({
  initIdentity,
  handleCommitment,
  TIMELINE_STOPS,
});
