/**
 * @fileoverview Google Gemini API client with strict timeout, input validation,
 * and context-aware offline fallback engine for AuraClean AI Co-Pilot.
 */

import { classifyAqi, computeCigaretteEquivalent } from './aqiEngine.js';

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const REQUEST_TIMEOUT_MS = 10000;

/**
 * Queries Google Gemini API if a user-supplied session key is configured;
 * otherwise seamlessly falls back to the deterministic context-aware advisor.
 * @param {string} userQuestion - Raw user query.
 * @param {object} context - Active city telemetry + household/lifestyle profile.
 * @param {string} [apiKey] - Optional Gemini API key stored only in memory.
 * @returns {Promise<{answer: string, source: 'gemini' | 'offline_engine'}>}
 */
export async function askAirCopilot(userQuestion, context, apiKey = '') {
  const cleanQuestion = String(userQuestion || '').trim().slice(0, 500);
  if (!cleanQuestion) {
    return { answer: 'Please enter a smog, health, or lifestyle question.', source: 'offline_engine' };
  }

  const trimmedKey = String(apiKey || '').trim();
  if (trimmedKey && /^[A-Za-z0-9_-]{20,80}$/.test(trimmedKey)) {
    const liveAnswer = await queryGeminiApi(cleanQuestion, context, trimmedKey);
    if (liveAnswer) {
      return { answer: liveAnswer, source: 'gemini' };
    }
  }

  return {
    answer: generateContextualFallback(cleanQuestion, context),
    source: 'offline_engine'
  };
}

/**
 * Calls Gemini REST API with AbortController timeout and strict system guardrails.
 * @param {string} question
 * @param {object} context
 * @param {string} apiKey
 * @returns {Promise<string | null>}
 */
async function queryGeminiApi(question, context, apiKey) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const systemInstruction = [
    'You are AuraClean AI, a concise, evidence-based Urban Air Quality & Winter Smog Assistant for Indian families and communities.',
    `Live Context: City=${context.city.name}, AQI=${context.city.aqi}, PM2.5=${context.city.pm25} ug/m3, Safe Window=${context.city.safeWindow}.`,
    `Household: Kids=${context.profile.hasKids}, Elderly=${context.profile.hasElderly}, Asthma=${context.profile.hasAsthma}, Commute=${context.profile.commuteMode}, Fuel=${context.profile.heatingFuel}, Budget=${context.profile.purifierBudget}.`,
    'Give 3 concise, actionable bullet points tailored to this location and lifestyle, clearly quantifying the direct health or emission impact. Plain text only.'
  ].join(' ');

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${systemInstruction}\n\nUser Question: ${question}` }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 320 }
      })
    });

    if (!response.ok) return null;
    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === 'string' && text.trim() ? text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Context-aware deterministic fallback engine when offline or without API key.
 * @param {string} question
 * @param {object} context
 * @returns {string}
 */
export function generateContextualFallback(question, context) {
  const q = question.toLowerCase();
  const { city, profile } = context;
  const status = classifyAqi(city.aqi);
  const cigs = computeCigaretteEquivalent(city.pm25);

  if (q.includes('plant')) {
    return [
      `Top NASA-Vetted Indoor Plants for ${city.name} (AQI ${city.aqi}):`,
      '1. Snake Plant (Sansevieria): Releases oxygen overnight and absorbs formaldehyde/VOCs in sealed bedrooms.',
      '2. Areca Palm: Naturally humidifies dry winter air (ideal 40-50% RH) while trapping settled dust.',
      '3. Spider Plant: Hardy indoor carbon monoxide absorber—pair with a DIY MERV-13 fan filter for PM2.5.'
    ].join('\n');
  }

  if (q.includes('mask') || q.includes('cloth') || q.includes('n95')) {
    return [
      `Masking Guidance for ${city.name} (PM2.5: ${city.pm25} ug/m3, ~${cigs} cigarettes/day):`,
      '• Cloth/Surgical Masks: Block only ~15-20% of sub-micron PM2.5 due to fiber gaps and cheek leakage.',
      '• NIOSH N95 / FFP2 Respirators: Capture 95%+ of 0.3-micron particles. Crimp the metallic nose clip tightly.',
      '• Direct Impact: Wearing a fitted N95 during commutes cuts deep alveolar PM2.5 deposition by >70%.'
    ].join('\n');
  }

  if (q.includes('filter') || q.includes('corsi') || q.includes('diy') || q.includes('purifier')) {
    return [
      'DIY Corsi-Rosenthal Air Purifier Blueprint (Under Rs 1,500):',
      '1. Take a standard 12-inch or 16-inch domestic box fan.',
      '2. Seal a pleated MERV-13 / H13 HEPA filter sheet tightly to the intake side with duct tape.',
      '3. Impact: Delivers 200+ CFM CADR (~92% PM2.5 capture), matching a Rs 15,000 commercial purifier at 1/10th cost.'
    ].join('\n');
  }

  if (q.includes('asthma') || q.includes('elderly') || q.includes('parent') || q.includes('kid') || q.includes('child')) {
    return [
      `Vulnerable Household Protocol (${city.name} - ${status.grapStage}):`,
      '1. Keep indoor humidity at 40-50% and perform saline steam inhalation before sleep to clear bronchial particulates.',
      `2. Restrict outdoor exposure strictly to the Safe Window (${city.safeWindow}) and keep rescue inhalers warm.`,
      '3. Seal exterior balcony door gaps with damp towels after 6:00 PM when winter thermal inversion drops.'
    ].join('\n');
  }

  return [
    `AuraClean Analysis for ${city.name} (${status.category}, AQI ${city.aqi}, ~${cigs} cig/day):`,
    `1. Routine: Keep windows sealed until ${city.safeWindow} (peak solar dispersion) and avoid dawn outdoor exertion.`,
    `2. Lifestyle (${profile.commuteMode.replace('_', ' ')}): Shift to filtered public transit or carpooling to cut intake by up to 74% and save 2.6 kg CO2/day.`,
    '3. Indoor Defense: Combine damp-mop dust control with a DIY MERV-13 fan filter for safe overnight air.'
  ].join('\n');
}
