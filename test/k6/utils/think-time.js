// Requisito 2 — Think time com sleep no modelo fechado.
// No modelo aberto (arrival-rate) a pausa é desligada: a vazão é ditada pela taxa
// de chegada e um sleep apenas prenderia VUs, gerando dropped_iterations artificiais.
import { sleep } from 'k6';
import exec from 'k6/execution';
import { ENV } from '../config/env.js';

const OPEN_EXECUTORS = ['constant-arrival-rate', 'ramping-arrival-rate'];

export function isOpenModel() {
  try {
    return OPEN_EXECUTORS.includes(exec.scenario.executor);
  } catch (e) {
    return false;
  }
}

export function thinkTime(min = ENV.THINK_TIME_MIN, max = ENV.THINK_TIME_MAX) {
  if (isOpenModel()) return 0;
  const seconds = min + Math.random() * Math.max(0, max - min);
  sleep(seconds);
  return seconds;
}
