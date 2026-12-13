// Requisito 4 — Thresholds por endpoint.
// Os SLOs são constantes de propósito: NÃO são lidos de variáveis de ambiente,
// para que não possam ser afrouxados para "passar" o teste.
import { ALL_ENDPOINTS } from './endpoints.js';

export const SLO = Object.freeze({
  AVG_DURATION_MS: 400, // duração média <= 400 ms
  MAX_APP_ERROR_RATE: 0.01, // erros da aplicação <= 1%
});

export function buildThresholds({ includeDropped = false } = {}) {
  const thresholds = {};

  for (const ep of ALL_ENDPOINTS) {
    thresholds[`http_req_duration{endpoint:${ep.tag}}`] = [`avg<=${SLO.AVG_DURATION_MS}`];
    thresholds[`app_errors{endpoint:${ep.tag}}`] = [`rate<=${SLO.MAX_APP_ERROR_RATE}`];
    // Mesmos critérios globais abaixo, abertos por endpoint para o relatório (não afrouxam nada)
    thresholds[`script_errors{endpoint:${ep.tag}}`] = ['rate==0'];
    thresholds[`transport_errors{endpoint:${ep.tag}}`] = ['rate<=0.01'];
  }

  // Erros do script (4xx inesperados, dados inválidos) devem ser zero: se aparecerem, o problema é do teste.
  thresholds.script_errors = ['rate==0'];
  // Falhas de transporte (timeout, conexão recusada/resetada) acompanhadas separadamente.
  thresholds.transport_errors = ['rate<=0.01'];
  // Checks de status e conteúdo.
  thresholds.checks = ['rate>=0.95'];

  if (includeDropped) {
    // Modelo aberto: iterações não iniciadas por falta de VUs indicam saturação.
    thresholds.dropped_iterations = ['count==0'];
  }
  return thresholds;
}
