// Requisitos 1, 11 e 12 — stages (ramp-up/ramp-down), modelo fechado (ramping-vus)
// e modelo aberto (constant-arrival-rate).
import { ENV } from './env.js';
import { resolveProfile } from './load-profiles.js';

const durationToSeconds = (d) => {
  const m = /^(\d+)(ms|s|m|h)$/.exec(String(d).trim());
  if (!m) throw new Error(`Duração inválida: ${d}`);
  return Number(m[1]) * { ms: 0.001, s: 1, m: 60, h: 3600 }[m[2]];
};

// Ramp-up → patamar → ramp-down
export const rampStages = (target, p) => [
  { duration: p.RAMP_UP, target },
  { duration: p.HOLD, target },
  { duration: p.RAMP_DOWN, target: 0 },
];

export function smokeScenarios() {
  return {
    smoke: {
      executor: 'per-vu-iterations',
      vus: 1,
      iterations: ENV.SMOKE_ITERATIONS,
      maxDuration: '2m',
      exec: 'smokeJourney',
      tags: { model: 'closed', test_type: 'smoke' },
    },
  };
}

export function loadScenarios() {
  const p = resolveProfile(ENV.LOAD_PROFILE);
  const scenarios = {};
  const useClosed = ENV.MODEL === 'closed' || ENV.MODEL === 'both';
  const useOpen = ENV.MODEL === 'open' || ENV.MODEL === 'both';
  if (!useClosed && !useOpen) throw new Error(`MODEL inválido: "${ENV.MODEL}". Use closed, open ou both.`);

  if (useClosed) {
    // Modelo fechado: número de usuários controla a vazão; think time entre as etapas.
    scenarios.compra_fechado = {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: rampStages(p.PURCHASE_VUS, p),
      gracefulRampDown: '30s',
      exec: 'purchaseJourney',
      tags: { model: 'closed', test_type: 'load' },
    };
    scenarios.cadastro_fechado = {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: rampStages(p.ONBOARDING_VUS, p),
      gracefulRampDown: '30s',
      exec: 'onboardingJourney',
      tags: { model: 'closed', test_type: 'load' },
    };
  }

  if (useOpen) {
    // Modelo aberto: taxa de chegada fixa, independente do tempo de resposta.
    const total = durationToSeconds(p.RAMP_UP) + durationToSeconds(p.HOLD) + durationToSeconds(p.RAMP_DOWN);
    scenarios.navegacao_aberto = {
      executor: 'constant-arrival-rate',
      rate: p.OPEN_RATE,
      timeUnit: '1s',
      duration: `${Math.round(total)}s`,
      preAllocatedVUs: p.OPEN_PRE_VUS,
      maxVUs: p.OPEN_MAX_VUS,
      exec: 'browseJourney',
      tags: { model: 'open', test_type: 'load' },
    };
  }
  return { scenarios, profile: p, hasOpen: useOpen };
}
