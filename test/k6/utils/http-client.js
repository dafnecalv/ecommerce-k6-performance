// Cliente HTTP único da suíte: aplica tags estáveis, valida status esperado e
// separa erros da APLICAÇÃO (5xx), do SCRIPT (4xx inesperado) e de TRANSPORTE (sem resposta).
import http from 'k6/http';
import exec from 'k6/execution';
import { ENV } from '../config/env.js';
import {
  appErrors, scriptErrors, transportErrors, appErrorCount, serverWaiting,
} from '../metrics/custom-metrics.js';

const loggedPerEndpoint = {};

export function buildQuery(params = {}) {
  const parts = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export function classify(res, expected) {
  if (!res || res.status === 0) return 'transport';
  if (res.status >= 500) return 'app';
  if (!expected.includes(res.status)) return 'script';
  return 'ok';
}

function logProblem(kind, ep, method, url, res) {
  const key = `${kind}:${ep.tag}`;
  loggedPerEndpoint[key] = (loggedPerEndpoint[key] || 0) + 1;
  if (loggedPerEndpoint[key] > ENV.LOG_ERRORS_PER_VU) return;
  let vu = 'setup';
  try { vu = exec.vu.idInTest; } catch (e) { /* fora de VU (setup/teardown) */ }
  const body = res && res.body ? String(res.body).slice(0, 160) : '';
  console.warn(JSON.stringify({
    kind, endpoint: ep.name, method, url, status: res ? res.status : 0,
    error: res ? res.error : 'sem resposta', error_code: res ? res.error_code : 0, vu, body,
  }));
}

/**
 * @param {string} method
 * @param {{tag:string,name:string}} ep  endpoint de config/endpoints.js
 * @param {string} path  caminho real (ex.: /products/10)
 * @param {object} opts  { body, token, query, expected: [status...], tags }
 */
export function request(method, ep, path, opts = {}) {
  const expected = opts.expected || [200];
  const url = `${ENV.BASE_URL}${path}${buildQuery(opts.query)}`;
  const headers = { Accept: 'application/json' };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

  const tags = { endpoint: ep.tag, name: ep.name, ...(opts.tags || {}) };
  const res = http.request(method, url, opts.body !== undefined ? JSON.stringify(opts.body) : null, {
    headers,
    tags,
    timeout: ENV.HTTP_TIMEOUT,
    // http_req_failed passa a refletir o contrato de cada chamada
    responseCallback: http.expectedStatuses(...expected),
  });

  const kind = classify(res, expected);
  const metricTags = { endpoint: ep.tag };
  appErrors.add(kind === 'app', metricTags);
  scriptErrors.add(kind === 'script', metricTags);
  transportErrors.add(kind === 'transport', metricTags);
  if (kind === 'app') appErrorCount.add(1, metricTags);
  if (kind !== 'transport') serverWaiting.add(res.timings.waiting, metricTags);
  if (kind !== 'ok') logProblem(kind, ep, method, url, res);

  // A Response do k6 é um objeto do host (imutável): devolvemos um invólucro simples.
  return {
    status: res.status,
    body: res.body,
    timings: res.timings,
    error: res.error,
    kind,
    ok: kind === 'ok',
    json: (selector) => (selector === undefined ? res.json() : res.json(selector)),
    raw: res,
  };
}

export function json(res, selector) {
  try {
    return selector ? res.json(selector) : res.json();
  } catch (e) {
    return undefined;
  }
}
