// Perfis de carga configuráveis. Escolha com LOAD_PROFILE=baixa|media|alta e
// sobrescreva qualquer campo com a variável de ambiente de mesmo nome.
import { str, int } from './env.js';

const PROFILES = {
  // ~10-20 req/s no pico: abaixo dos limiares internos mais sensíveis da API
  baixa: {
    PURCHASE_VUS: 5, ONBOARDING_VUS: 1, RAMP_UP: '20s', HOLD: '40s', RAMP_DOWN: '20s',
    OPEN_RATE: 2, OPEN_PRE_VUS: 5, OPEN_MAX_VUS: 30,
  },
  // Perfil padrão de carga
  media: {
    PURCHASE_VUS: 20, ONBOARDING_VUS: 3, RAMP_UP: '30s', HOLD: '1m', RAMP_DOWN: '30s',
    OPEN_RATE: 6, OPEN_PRE_VUS: 20, OPEN_MAX_VUS: 100,
  },
  // Pico mais agressivo
  alta: {
    PURCHASE_VUS: 40, ONBOARDING_VUS: 5, RAMP_UP: '30s', HOLD: '2m', RAMP_DOWN: '30s',
    OPEN_RATE: 12, OPEN_PRE_VUS: 40, OPEN_MAX_VUS: 200,
  },
};

export function resolveProfile(name) {
  const base = PROFILES[name];
  if (!base) throw new Error(`LOAD_PROFILE inválido: "${name}". Use: ${Object.keys(PROFILES).join(', ')}`);
  return {
    name,
    PURCHASE_VUS: int('PURCHASE_VUS', base.PURCHASE_VUS),
    ONBOARDING_VUS: int('ONBOARDING_VUS', base.ONBOARDING_VUS),
    RAMP_UP: str('RAMP_UP', base.RAMP_UP),
    HOLD: str('HOLD', base.HOLD),
    RAMP_DOWN: str('RAMP_DOWN', base.RAMP_DOWN),
    OPEN_RATE: int('OPEN_RATE', base.OPEN_RATE),
    OPEN_PRE_VUS: int('OPEN_PRE_VUS', base.OPEN_PRE_VUS),
    OPEN_MAX_VUS: int('OPEN_MAX_VUS', base.OPEN_MAX_VUS),
  };
}
