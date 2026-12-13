// Smoke test: 1 VU executa todas as jornadas para validar script, contratos e ambiente.
import { smokeScenarios } from '../config/scenarios.js';
import { buildThresholds } from '../config/thresholds.js';
import { prepareTestData, verifyAfterTest } from '../setup/setup.js';
import { onboardingJourney } from '../scenarios/onboarding.journey.js';
import { browseJourney } from '../scenarios/browse.journey.js';
import { purchaseJourney } from '../scenarios/purchase.journey.js';
import { buildSummary } from '../utils/summary.js';

export const options = {
  scenarios: smokeScenarios(),
  thresholds: buildThresholds(),
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'max'],
  tags: { suite: 'ecommerce-perf' },
};

export function setup() {
  return prepareTestData();
}

export function smokeJourney(data) {
  onboardingJourney();
  browseJourney();
  purchaseJourney(data);
}

export function teardown(data) {
  verifyAfterTest(data);
}

export function handleSummary(data) {
  return buildSummary(data);
}
