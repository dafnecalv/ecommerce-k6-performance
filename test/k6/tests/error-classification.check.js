// Verificação pontual da classificação de erros (não é teste de carga).
// 1) transporte: porta sem servidor → status 0     2) script: token inválido → 401 inesperado
// Uso: k6 run test/k6/tests/error-classification.check.js -e DEAD_URL=http://127.0.0.1:3999
import { check } from 'k6';
import { EP } from '../config/endpoints.js';
import { request, classify } from '../utils/http-client.js';
import { ENV } from '../config/env.js';

export const options = {
  vus: 1, iterations: 1,
  thresholds: { checks: ['rate==1'] },
};

export default function () {
  // Transporte: a URL base é trocada por uma porta fechada
  const deadUrl = __ENV.DEAD_URL || 'http://127.0.0.1:3999';
  const saved = ENV.BASE_URL;
  ENV.BASE_URL = deadUrl;
  const t = request('GET', EP.STATUS, '/status');
  ENV.BASE_URL = saved;
  check(t, { 'classifica falha de conexão como transport': (r) => r.kind === 'transport' && r.status === 0 });

  // Script: token inválido em rota protegida (esperado 200, recebe 401)
  const s = request('GET', EP.CART_GET, '/cart', { token: 'token-invalido' });
  check(s, { 'classifica 401 inesperado como script': (r) => r.kind === 'script' && r.status === 401 });

  // Aplicação: classify() pura, sem depender de carga
  check(null, { 'classifica 503 como app (classify)': () => classify({ status: 503 }, [201]) === 'app' });
}
