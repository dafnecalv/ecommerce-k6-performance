// Teste de carga: modelo fechado (ramping-vus + think time) e/ou modelo aberto
// (constant-arrival-rate). Perfil por LOAD_PROFILE e MODEL; ver config/load-profiles.js.
import { loadScenarios } from '../config/scenarios.js';
import { buildThresholds } from '../config/thresholds.js';
import { prepareTestData, verifyAfterTest } from '../setup/setup.js';
import { buildSummary } from '../utils/summary.js';

export { onboardingJourney } from '../scenarios/onboarding.journey.js';
export { browseJourney } from '../scenarios/browse.journey.js';
export { purchaseJourney } from '../scenarios/purchase.journey.js';

const load = loadScenarios();

export const options = {
  scenarios: load.scenarios,
  thresholds: buildThresholds({ includeDropped: load.hasOpen }),
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'max'],
  tags: { suite: 'ecommerce-perf', load_profile: load.profile.name },
};

export function setup() {
  return prepareTestData();
}

export function teardown(data) {
  verifyAfterTest(data);
}

export function handleSummary(data) {
  return buildSummary(data);
}
