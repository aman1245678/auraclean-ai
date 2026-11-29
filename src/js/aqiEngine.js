/**
 * @fileoverview Pure, memoized atmospheric & health impact computation engine.
 * Implements AQI classification, GRAP stages, Berkeley Earth cigarette equivalence,
 * Corsi-Rosenthal CADR sizing, and choice-by-choice impact explainability.
 */

import { SUSTAINABLE_CHOICES } from './data.js';

const computationCache = new Map();

/**
 * Classifies AQI into Indian CPCB standard severity tiers and GRAP stages.
 * @param {number} aqi - Air Quality Index value (0-500+).
 * @returns {{category: string, cssClass: string, grapStage: string, grapAdvice: string, isSevere: boolean}}
 */
export function classifyAqi(aqi) {
  const safeAqi = Math.max(0, Number.isFinite(aqi) ? aqi : 0);
  const key = `aqi:${Math.round(safeAqi)}`;
  if (computationCache.has(key)) return computationCache.get(key);

  let result;
  if (safeAqi >= 450) {
    result = {
      category: 'Severe+ Emergency',
      cssClass: 'severity-severe',
      grapStage: 'GRAP Stage IV',
      grapAdvice: 'Emergency curbs active: BS-III petrol/BS-IV diesel restricted, schools shifted hybrid, outdoor sports suspended.',
      isSevere: true
    };
  } else if (safeAqi > 400) {
    result = {
      category: 'Severe Winter Inversion',
      cssClass: 'severity-severe',
      grapStage: 'GRAP Stage III',
      grapAdvice: 'Severe smog alert: Non-essential construction halted, N95 mandatory outdoors, keep windows sealed until afternoon.',
      isSevere: true
    };
  } else if (safeAqi > 300) {
    result = {
      category: 'Very Poor',
      cssClass: 'severity-verypoor',
      grapStage: 'GRAP Stage II',
      grapAdvice: 'Very poor air: Diesel generators restricted, damp-mop sweeping advised, avoid early morning exercise.',
      isSevere: true
    };
  } else if (safeAqi > 200) {
    result = {
      category: 'Poor Smog',
      cssClass: 'severity-poor',
      grapStage: 'GRAP Stage I',
      grapAdvice: 'Dust mitigation active: Vulnerable groups (kids, elderly, asthmatics) should limit prolonged outdoor exposure.',
      isSevere: false
    };
  } else if (safeAqi > 100) {
    result = {
      category: 'Moderate',
      cssClass: 'severity-moderate',
      grapStage: 'Standard Advisory',
      grapAdvice: 'Moderate urban haze: Sensitive individuals should avoid peak traffic corridors.',
      isSevere: false
    };
  } else {
    result = {
      category: 'Good',
      cssClass: 'severity-good',
      grapStage: 'Clear Air',
      grapAdvice: 'Safe air quality for normal outdoor routines and cross-ventilation.',
      isSevere: false
    };
  }

  computationCache.set(key, result);
  return result;
}

/**
 * Computes daily cigarette-smoke equivalence using the Berkeley Earth formula:
 * 22 ug/m3 of PM2.5 inhaled over 24h ~= 1 cigarette.
 * @param {number} pm25 - PM2.5 concentration in ug/m3.
 * @returns {number} Equivalent cigarettes per day rounded to 1 decimal.
 */
export function computeCigaretteEquivalent(pm25) {
  const safePm25 = Math.max(0, Number.isFinite(pm25) ? pm25 : 0);
  return Math.round((safePm25 / 22) * 10) / 10;
}

/**
 * Simulates direct health and environmental impact of selected sustainable choices.
 * @param {number} baselinePm25 - Current city PM2.5 in ug/m3.
 * @param {string[]} activeChoiceIds - Array of enabled SUSTAINABLE_CHOICES ids.
 * @returns {{
 *   baselinePm25: number,
 *   effectivePm25: number,
 *   reductionPct: number,
 *   cigarettesAvoidedWeek: number,
 *   co2SavedKgDay: number,
 *   annualTreesEquivalent: number,
 *   explanations: string[]
 * }}
 */
export function simulateChoiceImpact(baselinePm25, activeChoiceIds) {
  const safePm25 = Math.max(0, Number.isFinite(baselinePm25) ? baselinePm25 : 0);
  const sortedIds = [...new Set(activeChoiceIds)].sort();
  const cacheKey = `sim:${Math.round(safePm25)}:${sortedIds.join(',')}`;
  if (computationCache.has(cacheKey)) return computationCache.get(cacheKey);

  // Multiplicative diminishing returns model so combined reduction stays realistic (capped <= 88%)
  let remainingExposure = 1.0;
  let co2SavedKgDay = 0;
  const explanations = [];

  for (const choice of SUSTAINABLE_CHOICES) {
    if (sortedIds.includes(choice.id)) {
      remainingExposure *= (1 - choice.pm25ReductionPct / 100);
      co2SavedKgDay += choice.co2SavedKgDay;
      explanations.push(`${choice.title}: ${choice.explanation}`);
    }
  }

  const rawReduction = (1 - remainingExposure) * 100;
  const reductionPct = Math.min(88, Math.round(rawReduction));
  const effectivePm25 = Math.round(safePm25 * (1 - reductionPct / 100));
  const cigsBefore = computeCigaretteEquivalent(safePm25);
  const cigsAfter = computeCigaretteEquivalent(effectivePm25);
  const cigarettesAvoidedWeek = Math.round(Math.max(0, cigsBefore - cigsAfter) * 7 * 10) / 10;
  // 1 mature tree absorbs ~21 kg CO2/year
  const annualTreesEquivalent = Math.round(((co2SavedKgDay * 365) / 21) * 10) / 10;

  const result = {
    baselinePm25: Math.round(safePm25),
    effectivePm25,
    reductionPct,
    cigarettesAvoidedWeek,
    co2SavedKgDay: Math.round(co2SavedKgDay * 10) / 10,
    annualTreesEquivalent,
    explanations
  };

  computationCache.set(cacheKey, result);
  return result;
}

/**
 * Generates tailored daily routines, indoor air hacks, and lifestyle recommendations.
 * @param {object} city - City telemetry object from CITIES.
 * @param {object} profile - Household vulnerabilities and lifestyle configuration.
 * @returns {{routines: Array<{title: string, desc: string}>, indoorHacks: Array<{title: string, desc: string}>, sustainableShifts: Array<{title: string, desc: string}>}}
 */
export function buildTailoredPlan(city, profile) {
  const routines = [];
  const indoorHacks = [];
  const sustainableShifts = [];

  // 1. Routines tailored to vulnerabilities & commute
  if (profile.hasKids) {
    routines.push({
      title: 'School & Child Safe-Window Protocol',
      desc: `Children breathe 50% more air per kg body weight. Keep play indoors during dawn inversion and restrict outdoor breaks to ${city.safeWindow}.`
    });
  } else {
    routines.push({
      title: `Shift Outdoor Exercise to ${city.safeWindow}`,
      desc: `Avoid 5:00-9:00 AM walks in ${city.name} when cold air traps ${city.pm25} ug/m3 PM2.5 near street level.`
    });
  }

  if (profile.hasAsthma || profile.hasElderly) {
    routines.push({
      title: 'Vulnerable Respiratory Shield (Asthma/Elderly)',
      desc: 'Keep rescue inhalers warm at body temperature, use NIOSH N95/FFP2 masks with crimped nose bridge, and perform evening saline steam inhalation.'
    });
  }

  if (profile.commuteMode === 'two_wheeler') {
    routines.push({
      title: 'High-Risk Two-Wheeler Alert -> Metro/Bus Shift',
      desc: 'Open two-wheelers expose lungs to 3-5x roadside black carbon. Switching to AC Metro or EV bus cuts daily toxic inhalation by ~74%.'
    });
  } else if (profile.commuteMode === 'car') {
    routines.push({
      title: 'Cabin Recirculation + Carpool Protocol',
      desc: 'Set car HVAC strictly to "Recirculate" (never fresh-air intake) in smog traffic and pool with 3 neighbors to slash emissions.'
    });
  } else {
    routines.push({
      title: 'Low-Emission Commute / WFH Verified',
      desc: 'Your low-emission transit/WFH routine already avoids ~2.6 kg CO2/day. Time essential errands strictly within peak solar dispersion.'
    });
  }

  // 2. Indoor hacks tailored to budget & home ventilation
  if (profile.purifierBudget === 'diy') {
    indoorHacks.push({
      title: 'DIY Corsi-Rosenthal Box Filter (Under Rs 1,500)',
      desc: 'Tape a 16-inch MERV-13 / H13 HEPA pleated sheet to a domestic box fan. Achieves 92% PM2.5 capture (200+ CFM CADR) at 1/10th commercial cost.'
    });
  } else if (profile.purifierBudget === 'zero_cost') {
    indoorHacks.push({
      title: 'Zero-Cost Draft Sealing & Damp-Mop Protocol',
      desc: 'Block balcony/window gaps with damp rolled towels during night inversion. Always wet-mop floors—dry brooming resuspends settled PM10.'
    });
  } else {
    indoorHacks.push({
      title: 'HEPA Bedroom Pre-Purge Schedule',
      desc: 'Run commercial HEPA purifier on High for 45 minutes before bedtime with doors closed, then switch to Sleep mode for clean overnight recovery.'
    });
  }

  indoorHacks.push({
    title: `Strict Micro-Ventilation (${city.safeWindow})`,
    desc: 'Cross-ventilate for 20 minutes ONLY during peak afternoon solar dispersion to flush indoor CO2 without importing peak morning smog.'
  });

  // 3. Sustainable alternatives tailored to fuel & community
  if (profile.heatingFuel === 'biomass') {
    sustainableShifts.push({
      title: 'Urgent: Replace Biomass/Wood Heat with Radiant Electric',
      desc: 'Burning wood or coal indoors spikes PM2.5 above 1,200 ug/m3. Oil-filled electric heaters eliminate 95% of toxic indoor carbon monoxide.'
    });
  } else {
    sustainableShifts.push({
      title: 'Clean Cooking & Exhaust Discipline',
      desc: 'Run kitchen exhaust hood while frying/tadka—cooking fumes alone can spike indoor PM2.5 by 300 ug/m3 in sealed winter rooms.'
    });
  }

  sustainableShifts.push({
    title: 'NASA-Vetted Bio-Filtration & Antioxidant Diet',
    desc: 'Place Snake Plant (night O2) and Areca Palm indoors; include Vitamin C, turmeric, and jaggery to support natural bronchial clearance.'
  });

  return { routines, indoorHacks, sustainableShifts };
}

/**
 * Generates a ready-to-share community RWA WhatsApp/SMS advisory.
 * @param {object} city - City telemetry object.
 * @param {string} actionType - 'carpool' | 'broadcast' | 'shelter'.
 * @returns {string} Formatted advisory text.
 */
export function buildCommunityAdvisory(city, actionType) {
  const status = classifyAqi(city.aqi);
  if (actionType === 'carpool') {
    return `AuraClean Society Carpool Alert (${city.name}, AQI ${city.aqi}): Form 4-family EV/CNG school & office pools today. Cuts gate emissions by 42% and protects children during morning inversion.`;
  }
  if (actionType === 'shelter') {
    return `Nearest HEPA Clean-Air Shelters in ${city.name}: ${city.shelters.join(' | ')}.`;
  }
  return `RWA Smog Advisory [${status.grapStage} - AQI ${city.aqi}]: (1) Mandate wet-mopping instead of dry sweeping, (2) Issue N95 masks to security guards, (3) Stop overnight waste/wood burning, (4) Open vents only ${city.safeWindow}.`;
}
