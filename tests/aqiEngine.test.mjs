/**
 * @fileoverview Native Node.js unit tests for AuraClean AI ES modules.
 * Runs with zero external dependencies via `node --test`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { CITIES } from '../src/js/data.js';
import {
  classifyAqi,
  computeCigaretteEquivalent,
  simulateChoiceImpact,
  buildTailoredPlan,
  buildCommunityAdvisory
} from '../src/js/aqiEngine.js';
import { generateContextualFallback } from '../src/js/geminiClient.js';

test('classifyAqi maps all Indian CPCB severity tiers and GRAP stages', () => {
  assert.equal(classifyAqi(460).grapStage, 'GRAP Stage IV');
  assert.equal(classifyAqi(430).grapStage, 'GRAP Stage III');
  assert.equal(classifyAqi(350).grapStage, 'GRAP Stage II');
  assert.equal(classifyAqi(250).grapStage, 'GRAP Stage I');
  assert.equal(classifyAqi(150).category, 'Moderate');
  assert.equal(classifyAqi(45).category, 'Good');
  assert.equal(classifyAqi(-10).category, 'Good');
});

test('computeCigaretteEquivalent follows Berkeley Earth 22 ug/m3 standard', () => {
  assert.equal(computeCigaretteEquivalent(298), 13.5);
  assert.equal(computeCigaretteEquivalent(22), 1);
  assert.equal(computeCigaretteEquivalent(0), 0);
  assert.equal(computeCigaretteEquivalent(-5), 0);
});

test('simulateChoiceImpact quantifies PM2.5 reduction, cigarettes avoided, and CO2', () => {
  const result = simulateChoiceImpact(298, ['shift_outdoor_window', 'metro_commute', 'diy_cr_box']);
  assert.ok(result.reductionPct >= 50 && result.reductionPct <= 88);
  assert.ok(result.effectivePm25 < result.baselinePm25);
  assert.ok(result.cigarettesAvoidedWeek > 40);
  assert.ok(result.co2SavedKgDay >= 2.5);
  assert.equal(result.explanations.length, 3);
});

test('simulateChoiceImpact handles empty choices safely', () => {
  const result = simulateChoiceImpact(200, []);
  assert.equal(result.reductionPct, 0);
  assert.equal(result.effectivePm25, 200);
  assert.equal(result.co2SavedKgDay, 0);
});

test('buildTailoredPlan adapts recommendations to vulnerabilities and budget', () => {
  const plan = buildTailoredPlan(CITIES.delhi, {
    hasKids: true,
    hasElderly: true,
    hasAsthma: true,
    commuteMode: 'two_wheeler',
    heatingFuel: 'biomass',
    purifierBudget: 'diy'
  });
  assert.ok(plan.routines.some((r) => r.title.includes('School')));
  assert.ok(plan.indoorHacks.some((h) => h.title.includes('Corsi-Rosenthal')));
  assert.ok(plan.sustainableShifts.some((s) => s.title.includes('Biomass')));
});

test('buildCommunityAdvisory generates localized RWA notices', () => {
  const broadcast = buildCommunityAdvisory(CITIES.delhi, 'broadcast');
  assert.ok(broadcast.includes('GRAP Stage'));
  const shelter = buildCommunityAdvisory(CITIES.patna, 'shelter');
  assert.ok(shelter.includes('Patna'));
});

test('generateContextualFallback provides domain-specific answers', () => {
  const ctx = {
    city: CITIES.delhi,
    profile: { hasKids: true, hasElderly: false, hasAsthma: true, commuteMode: 'two_wheeler', heatingFuel: 'lpg', purifierBudget: 'diy' }
  };
  assert.ok(generateContextualFallback('Cloth mask vs N95?', ctx).includes('N95'));
  assert.ok(generateContextualFallback('Best indoor plants?', ctx).includes('Snake Plant'));
  assert.ok(generateContextualFallback('How to build DIY Corsi filter?', ctx).includes('MERV-13'));
});
