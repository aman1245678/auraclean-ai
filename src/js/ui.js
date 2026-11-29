/**
 * @fileoverview Safe, zero-XSS DOM renderer using DocumentFragment and textContent.
 * Renders telemetry, hourly SVG inversion chart, tailored plans, impact simulator, and toasts.
 */

import { SUSTAINABLE_CHOICES } from './data.js';
import { classifyAqi, computeCigaretteEquivalent } from './aqiEngine.js';

/**
 * Displays an accessible non-blocking toast notification.
 * @param {string} message - Plain text notification message.
 */
export function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 4500);
}

/**
 * Updates live city telemetry card and GRAP emergency banner.
 * @param {object} city - Active city telemetry object.
 */
export function renderTelemetry(city) {
  const status = classifyAqi(city.aqi);
  const cigs = computeCigaretteEquivalent(city.pm25);

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(value);
  };

  setText('locationName', city.name);
  setText('weatherCond', `${city.condition} • Wind: ${city.windVector}`);
  setText('aqiValue', city.aqi);
  setText('aqiBadge', status.category);
  setText('pm25Val', `${city.pm25} ug/m3`);
  setText('pm25Ratio', `${(city.pm25 / 15).toFixed(1)}x WHO Limit`);
  setText('pm10Val', `${city.pm10} ug/m3`);
  setText('pm10Ratio', `${(city.pm10 / 45).toFixed(1)}x WHO Limit`);
  setText('safeWindowVal', city.safeWindow);
  setText('cigEqVal', `~${cigs} Cigarettes`);

  const aqiValEl = document.getElementById('aqiValue');
  if (aqiValEl) aqiValEl.className = `aqi-number ${status.cssClass}`;

  const aqiCard = document.getElementById('aqiCard');
  if (aqiCard) aqiCard.classList.toggle('card-severe', status.isSevere);

  const grapBanner = document.getElementById('grapBanner');
  if (grapBanner) {
    grapBanner.className = status.isSevere ? 'grap-banner' : 'grap-banner level-moderate';
  }
  setText('grapStageBadge', status.grapStage);
  setText('grapMessage', `${status.grapStage}: ${status.grapAdvice}`);

  renderHourlyChart(city.hourlyAqi, city.name);
}

/**
 * Renders a lightweight accessible SVG bar chart of the 24-hour thermal inversion curve.
 * @param {readonly number[]} hourlyAqi - 8 AQI data points across 24 hours.
 * @param {string} cityName - City name for ARIA label.
 */
function renderHourlyChart(hourlyAqi, cityName) {
  const svg = document.getElementById('inversionChart');
  if (!svg) return;

  const labels = ['12AM', '3AM', '6AM', '9AM', '12PM', '3PM', '6PM', '9PM'];
  const maxVal = Math.max(500, ...hourlyAqi);
  const svgNS = 'http://www.w3.org/2000/svg';

  svg.replaceChildren();
  svg.setAttribute('aria-label', `24-hour thermal inversion AQI chart for ${cityName}. Lowest AQI during afternoon solar dispersion.`);

  const frag = document.createDocumentFragment();
  hourlyAqi.forEach((val, idx) => {
    const x = 14 + idx * 72;
    const barHeight = Math.max(12, Math.round((val / maxVal) * 86));
    const y = 104 - barHeight;
    const isSafeSlot = idx === 4 || idx === 5; // 12PM - 3PM solar dispersion

    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', '42');
    rect.setAttribute('height', String(barHeight));
    rect.setAttribute('rx', '6');
    rect.setAttribute('fill', isSafeSlot ? '#2dd4bf' : (val > 400 ? '#f87171' : '#fb923c'));
    frag.appendChild(rect);

    const valText = document.createElementNS(svgNS, 'text');
    valText.setAttribute('x', String(x + 21));
    valText.setAttribute('y', String(y - 5));
    valText.setAttribute('text-anchor', 'middle');
    valText.setAttribute('fill', '#e2e8f0');
    valText.setAttribute('font-size', '11');
    valText.setAttribute('font-weight', '700');
    valText.textContent = String(val);
    frag.appendChild(valText);

    const lblText = document.createElementNS(svgNS, 'text');
    lblText.setAttribute('x', String(x + 21));
    lblText.setAttribute('y', '124');
    lblText.setAttribute('text-anchor', 'middle');
    lblText.setAttribute('fill', isSafeSlot ? '#2dd4bf' : '#94a3b8');
    lblText.setAttribute('font-size', '11');
    lblText.textContent = labels[idx];
    frag.appendChild(lblText);
  });

  svg.appendChild(frag);
}

/**
 * Renders a list of recommendation cards into a target container via DocumentFragment.
 * @param {string} containerId
 * @param {Array<{title: string, desc: string}>} items
 */
export function renderInfoList(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const frag = document.createDocumentFragment();
  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'info-item';

    const title = document.createElement('h4');
    title.className = 'info-item-title';
    title.textContent = item.title;

    const desc = document.createElement('p');
    desc.className = 'info-item-desc';
    desc.textContent = item.desc;

    card.append(title, desc);
    frag.appendChild(card);
  }
  container.replaceChildren(frag);
}

/**
 * Renders interactive choice toggles for the Direct Impact Simulator.
 * @param {string[]} activeChoiceIds
 */
export function renderChoiceToggles(activeChoiceIds) {
  const container = document.getElementById('choiceToggles');
  if (!container) return;

  const frag = document.createDocumentFragment();
  for (const choice of SUSTAINABLE_CHOICES) {
    const label = document.createElement('label');
    label.className = 'toggle-row';

    const meta = document.createElement('div');
    meta.className = 'toggle-meta';

    const title = document.createElement('span');
    title.className = 'toggle-title';
    title.textContent = choice.title;

    const desc = document.createElement('span');
    desc.className = 'toggle-desc';
    desc.textContent = choice.description;

    meta.append(title, desc);

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = choice.id;
    input.checked = activeChoiceIds.includes(choice.id);
    input.dataset.choiceToggle = 'true';
    input.setAttribute('aria-label', choice.title);

    label.append(meta, input);
    frag.appendChild(label);
  }
  container.replaceChildren(frag);
}

/**
 * Updates the Direct Impact Summary panel.
 * @param {object} impact - Result from simulateChoiceImpact().
 */
export function renderImpactSummary(impact) {
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };

  setText('impactReductionPct', `${impact.reductionPct}%`);
  setText('impactPm25Compare', `${impact.baselinePm25} -> ${impact.effectivePm25} ug/m3`);
  setText('impactCigsSaved', `${impact.cigarettesAvoidedWeek} / week`);
  setText('impactCo2Saved', `${impact.co2SavedKgDay} kg/day (~${impact.annualTreesEquivalent} trees/yr)`);

  const bar = document.getElementById('impactBarFill');
  if (bar) bar.style.width = `${impact.reductionPct}%`;

  const expList = document.getElementById('impactExplanations');
  if (expList) {
    const frag = document.createDocumentFragment();
    const lines = impact.explanations.length > 0
      ? impact.explanations
      : ['Toggle any sustainable choice on the left to see its direct scientific health and carbon impact.'];
    for (const line of lines) {
      const li = document.createElement('li');
      li.textContent = line;
      frag.appendChild(li);
    }
    expList.replaceChildren(frag);
  }
}

/**
 * Appends a single chat message safely without re-parsing existing DOM.
 * @param {'user' | 'ai'} role
 * @param {string} text
 * @param {string} [badge]
 */
export function appendChatMessage(role, text, badge = '') {
  const log = document.getElementById('chatHistory');
  if (!log) return;

  const bubble = document.createElement('div');
  bubble.className = role === 'user' ? 'chat-msg chat-msg-user' : 'chat-msg chat-msg-ai';
  bubble.textContent = badge ? `[${badge}]\n${text}` : text;

  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}
