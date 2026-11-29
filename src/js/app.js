/**
 * @fileoverview Main application controller for AuraClean AI v3.0.
 * Wires event delegation, state persistence, debouncing, and Service Worker registration.
 */

import { CITIES } from './data.js';
import { buildTailoredPlan, simulateChoiceImpact, buildCommunityAdvisory } from './aqiEngine.js';
import { askAirCopilot } from './geminiClient.js';
import {
  renderTelemetry,
  renderInfoList,
  renderChoiceToggles,
  renderImpactSummary,
  appendChatMessage,
  showToast
} from './ui.js';

const STORAGE_KEY = 'auraclean_state_v3';

const defaultState = {
  cityId: 'delhi',
  customAqi: null,
  profile: {
    hasKids: true,
    hasElderly: true,
    hasAsthma: true,
    commuteMode: 'two_wheeler',
    heatingFuel: 'lpg',
    purifierBudget: 'diy'
  },
  activeChoices: ['shift_outdoor_window', 'metro_commute', 'diy_cr_box']
};

let state = loadState();
let sessionApiKey = '';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    if (!parsed || !CITIES[parsed.cityId]) return structuredClone(defaultState);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      profile: { ...defaultState.profile, ...(parsed.profile || {}) }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function getActiveCity() {
  const base = CITIES[state.cityId] || CITIES.delhi;
  if (Number.isFinite(state.customAqi) && state.customAqi >= 0) {
    const scale = state.customAqi / Math.max(1, base.aqi);
    return {
      ...base,
      aqi: Math.round(state.customAqi),
      pm25: Math.round(base.pm25 * scale),
      pm10: Math.round(base.pm10 * scale)
    };
  }
  return base;
}

function syncControlsFromState() {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  const setChecked = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.checked = Boolean(val);
  };

  setVal('citySelect', state.cityId);
  setVal('commuteSelect', state.profile.commuteMode);
  setVal('fuelSelect', state.profile.heatingFuel);
  setVal('budgetSelect', state.profile.purifierBudget);
  setChecked('hasKids', state.profile.hasKids);
  setChecked('hasElderly', state.profile.hasElderly);
  setChecked('hasAsthma', state.profile.hasAsthma);
}

function renderAll() {
  const city = getActiveCity();
  renderTelemetry(city);

  const plan = buildTailoredPlan(city, state.profile);
  renderInfoList('routineContent', plan.routines);
  renderInfoList('indoorContent', plan.indoorHacks);
  renderInfoList('impactContent', plan.sustainableShifts);

  const impact = simulateChoiceImpact(city.pm25, state.activeChoices);
  renderImpactSummary(impact);
}

function debounce(fn, waitMs) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), waitMs);
  };
}

function bindEvents() {
  document.getElementById('citySelect')?.addEventListener('change', (e) => {
    state.cityId = e.target.value;
    state.customAqi = null;
    const customInput = document.getElementById('customAqiInput');
    if (customInput) customInput.value = '';
    saveState();
    renderAll();
  });

  const handleCustomAqi = debounce((value) => {
    const num = Number(value);
    state.customAqi = value.trim() === '' || Number.isNaN(num) ? null : Math.min(999, Math.max(0, num));
    saveState();
    renderAll();
  }, 200);

  document.getElementById('customAqiInput')?.addEventListener('input', (e) => {
    handleCustomAqi(e.target.value);
  });

  document.getElementById('profileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile = {
      hasKids: Boolean(document.getElementById('hasKids')?.checked),
      hasElderly: Boolean(document.getElementById('hasElderly')?.checked),
      hasAsthma: Boolean(document.getElementById('hasAsthma')?.checked),
      commuteMode: document.getElementById('commuteSelect')?.value || 'two_wheeler',
      heatingFuel: document.getElementById('fuelSelect')?.value || 'lpg',
      purifierBudget: document.getElementById('budgetSelect')?.value || 'diy'
    };
    saveState();
    renderAll();
    showToast('Personalized GenAI smog defense plan updated for your household.');
  });

  // Event delegation for Choice Impact Simulator toggles
  document.getElementById('choiceToggles')?.addEventListener('change', (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.choiceToggle) return;

    if (target.checked) {
      if (!state.activeChoices.includes(target.value)) state.activeChoices.push(target.value);
    } else {
      state.activeChoices = state.activeChoices.filter((id) => id !== target.value);
    }
    saveState();
    const impact = simulateChoiceImpact(getActiveCity().pm25, state.activeChoices);
    renderImpactSummary(impact);
  });

  // Community Action Hub buttons (event delegation)
  document.getElementById('communityActions')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-community-action]');
    if (!btn) return;
    const advisory = buildCommunityAdvisory(getActiveCity(), btn.dataset.communityAction);
    const out = document.getElementById('communityOutput');
    if (out) out.textContent = advisory;
    showToast('Community clean-air advisory generated and ready to share.');
  });

  // Optional Gemini API key (memory-only, never persisted to localStorage)
  document.getElementById('geminiKeyInput')?.addEventListener('change', (e) => {
    sessionApiKey = e.target.value.trim();
    showToast(sessionApiKey ? 'Gemini live API key active for this session (memory-only).' : 'Switched to offline contextual GenAI engine.');
  });

  // Chat quick prompt chips
  document.getElementById('quickPrompts')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-prompt]');
    if (!btn) return;
    const input = document.getElementById('userQuery');
    if (input) {
      input.value = btn.dataset.prompt;
      submitChatQuery();
    }
  });

  document.getElementById('chatForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    submitChatQuery();
  });
}

async function submitChatQuery() {
  const input = document.getElementById('userQuery');
  if (!input) return;
  const query = input.value.trim();
  if (!query) return;

  appendChatMessage('user', query);
  input.value = '';

  const context = { city: getActiveCity(), profile: state.profile };
  const reply = await askAirCopilot(query, context, sessionApiKey);
  const badge = reply.source === 'gemini' ? 'Gemini 2.0 Flash Live' : 'AuraClean Contextual Engine';
  appendChatMessage('ai', reply.answer, badge);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', () => {
  syncControlsFromState();
  renderChoiceToggles(state.activeChoices);
  renderAll();
  bindEvents();
  registerServiceWorker();
});
