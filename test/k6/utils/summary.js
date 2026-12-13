// handleSummary: gera resumo JSON completo, relatório por endpoint (Markdown) e texto no console.
import { ALL_ENDPOINTS } from '../config/endpoints.js';
import { SLO } from '../config/thresholds.js';
import { ENV } from '../config/env.js';

const fmtMs = (v) => (typeof v === 'number' ? `${v.toFixed(1)}` : '-');
const fmtPct = (v) => (typeof v === 'number' ? `${(v * 100).toFixed(2)}%` : '-');
const pad = (s, n) => String(s).padEnd(n);

function thresholdsOk(metric) {
  if (!metric || !metric.thresholds) return null;
  return Object.values(metric.thresholds).every((t) => t.ok);
}

export function endpointRows(data) {
  const m = data.metrics;
  return ALL_ENDPOINTS.map((ep) => {
    const dur = m[`http_req_duration{endpoint:${ep.tag}}`];
    const app = m[`app_errors{endpoint:${ep.tag}}`];
    const scr = m[`script_errors{endpoint:${ep.tag}}`];
    const trn = m[`transport_errors{endpoint:${ep.tag}}`];
    const reqs = app ? app.values.passes + app.values.fails : 0;
    return {
      endpoint: ep.name,
      tag: ep.tag,
      requests: reqs,
      avg: dur && reqs ? dur.values.avg : null,
      p95: dur && reqs ? dur.values['p(95)'] : null,
      max: dur && reqs ? dur.values.max : null,
      appErrorRate: app && reqs ? app.values.rate : null,
      appErrors: app ? app.values.passes : 0,
      scriptErrorRate: scr && reqs ? scr.values.rate : null,
      transportErrorRate: trn && reqs ? trn.values.rate : null,
      sloAvgOk: reqs ? thresholdsOk(dur) : null,
      sloErrOk: reqs ? thresholdsOk(app) : null,
    };
  }).filter((r) => r.requests > 0);
}

function verdict(ok) {
  if (ok === null) return 'n/a';
  return ok ? 'OK' : 'VIOLA';
}

function textReport(data, rows) {
  const m = data.metrics;
  const lines = [];
  lines.push('');
  lines.push(`=== Resumo por endpoint (SLO: média <= ${SLO.AVG_DURATION_MS} ms | erros da aplicação <= ${SLO.MAX_APP_ERROR_RATE * 100}%) ===`);
  lines.push(`${pad('endpoint', 26)}${pad('reqs', 7)}${pad('avg ms', 9)}${pad('p95 ms', 9)}${pad('max ms', 9)}${pad('app err', 9)}${pad('script', 8)}${pad('transp', 8)}${pad('SLO avg', 8)}SLO err`);
  rows.forEach((r) => lines.push(
    `${pad(r.endpoint, 26)}${pad(r.requests, 7)}${pad(fmtMs(r.avg), 9)}${pad(fmtMs(r.p95), 9)}${pad(fmtMs(r.max), 9)}`
    + `${pad(fmtPct(r.appErrorRate), 9)}${pad(fmtPct(r.scriptErrorRate), 8)}${pad(fmtPct(r.transportErrorRate), 8)}`
    + `${pad(verdict(r.sloAvgOk), 8)}${verdict(r.sloErrOk)}`,
  ));
  const v = (name, key) => (m[name] ? m[name].values[key] : 0);
  lines.push('');
  lines.push(`http_reqs: ${v('http_reqs', 'count')} (${v('http_reqs', 'rate').toFixed(2)}/s) | iterations: ${v('iterations', 'count')} | dropped_iterations: ${v('dropped_iterations', 'count')}`);
  lines.push(`checks: ${fmtPct(v('checks', 'rate'))} | app_errors: ${fmtPct(v('app_errors', 'rate'))} | script_errors: ${fmtPct(v('script_errors', 'rate'))} | transport_errors: ${fmtPct(v('transport_errors', 'rate'))}`);
  lines.push(`users_registered: ${v('users_registered', 'count')} | cart_items_added: ${v('cart_items_added', 'count')} | orders_created: ${v('orders_created', 'count')} | orders_failed: ${v('orders_failed', 'count')} | stock_guard_skips: ${v('stock_guard_skips', 'count')}`);

  const failed = Object.keys(m).filter((k) => m[k].thresholds && Object.values(m[k].thresholds).some((t) => !t.ok));
  lines.push('');
  lines.push(failed.length ? `Thresholds VIOLADOS (${failed.length}):` : 'Todos os thresholds foram atendidos.');
  failed.sort().forEach((k) => lines.push(`  ✗ ${k}: ${Object.keys(m[k].thresholds).filter((t) => !m[k].thresholds[t].ok).join(', ')}`));
  lines.push('');
  return lines.join('\n');
}

function markdownReport(data, rows) {
  const header = '| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |\n|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|';
  const body = rows.map((r) => `| \`${r.endpoint}\` | ${r.requests} | ${fmtMs(r.avg)} | ${fmtMs(r.p95)} | ${fmtMs(r.max)} | ${fmtPct(r.appErrorRate)} (${r.appErrors}) | ${fmtPct(r.scriptErrorRate)} | ${fmtPct(r.transportErrorRate)} | ${verdict(r.sloAvgOk)} | ${verdict(r.sloErrOk)} |`).join('\n');
  return `# Relatório por endpoint\n\nGerado em ${new Date().toISOString()} | RUN_ID=${ENV.RUN_ID}\n\n${header}\n${body}\n\n\`\`\`\n${textReport(data, rows)}\n\`\`\`\n`;
}

export function buildSummary(data) {
  const rows = endpointRows(data);
  const dir = ENV.RESULTS_DIR;
  return {
    stdout: textReport(data, rows),
    [`${dir}/summary.json`]: JSON.stringify(data, null, 2),
    [`${dir}/endpoints.json`]: JSON.stringify(rows, null, 2),
    [`${dir}/endpoint-report.md`]: markdownReport(data, rows),
  };
}
