# Relatório por endpoint

Gerado em 2026-12-12T21:29:42.878Z | RUN_ID=config-baixa-open

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 3.5 | 3.5 | 3.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 1 | 2.1 | 2.1 | 2.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 2 | 0.9 | 1.3 | 1.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 82 | 0.6 | 0.8 | 1.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 84 | 51.0 | 51.4 | 52.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 81 | 0.5 | 0.7 | 3.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 81 | 0.4 | 0.8 | 2.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 81 | 51.3 | 52.1 | 52.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      3.5      3.5      3.5      0.00%    0.00%   0.00%   OK      OK
POST /auth/login          1      2.1      2.1      2.1      0.00%    0.00%   0.00%   OK      OK
GET /auth/me              2      0.9      1.3      1.3      0.00%    0.00%   0.00%   OK      OK
GET /categories           82     0.6      0.8      1.0      0.00%    0.00%   0.00%   OK      OK
GET /products             84     51.0     51.4     52.2     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         81     0.5      0.7      3.1      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   81     0.4      0.8      2.0      0.00%    0.00%   0.00%   OK      OK
GET /search/products      81     51.3     52.1     52.7     0.00%    0.00%   0.00%   OK      OK

http_reqs: 413 (10.25/s) | iterations: 81 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 0 | cart_items_added: 0 | orders_created: 0 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
