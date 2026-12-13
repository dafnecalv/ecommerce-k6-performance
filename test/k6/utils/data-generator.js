// Requisito 5 — Geração dinâmica de dados únicos para cadastro.
// O e-mail combina RUN_ID + cenário + VU + iteração + timestamp + sufixo aleatório,
// evitando 409 (e-mail já cadastrado) entre VUs, iterações e execuções.
import exec from 'k6/execution';
import { ENV } from '../config/env.js';

const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Felipe', 'Gabi', 'Heitor', 'Iara', 'João'];
const LAST = ['Silva', 'Souza', 'Costa', 'Lima', 'Rocha', 'Alves', 'Melo', 'Pires', 'Ramos', 'Dias'];

const randomSuffix = () => Math.random().toString(36).slice(2, 8);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function uniqueUser() {
  let scenario = 'setup';
  let vu = 0;
  let iter = 0;
  try {
    scenario = exec.scenario.name;
    vu = exec.vu.idInTest;
    iter = exec.vu.iterationInScenario;
  } catch (e) { /* chamado fora de VU */ }

  const local = `k6.${ENV.RUN_ID}.${scenario}.vu${vu}.it${iter}.${Date.now()}.${randomSuffix()}`;
  return {
    name: `${pick(FIRST)} ${pick(LAST)} (k6 VU ${vu})`,
    email: `${local}@${ENV.EMAIL_DOMAIN}`.toLowerCase(),
    password: ENV.USER_PASSWORD,
  };
}
