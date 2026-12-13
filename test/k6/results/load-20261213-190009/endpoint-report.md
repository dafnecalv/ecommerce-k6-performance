# Relatório por endpoint

Gerado em 2026-12-13T22:01:30.374Z | RUN_ID=load-20261213-190009

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 27.2 | 27.2 | 27.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 1 | 11.1 | 11.1 | 11.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 2 | 5.9 | 9.6 | 10.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 162 | 1.7 | 2.3 | 8.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 164 | 53.1 | 54.1 | 55.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 161 | 0.9 | 1.3 | 5.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 161 | 0.6 | 0.9 | 2.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 161 | 53.7 | 57.0 | 59.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      27.2     27.2     27.2     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          1      11.1     11.1     11.1     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              2      5.9      9.6      10.0     0.00%    0.00%   0.00%   OK      OK
GET /categories           162    1.7      2.3      8.4      0.00%    0.00%   0.00%   OK      OK
GET /products             164    53.1     54.1     55.7     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         161    0.9      1.3      5.1      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   161    0.6      0.9      2.2      0.00%    0.00%   0.00%   OK      OK
GET /search/products      161    53.7     57.0     59.0     0.00%    0.00%   0.00%   OK      OK

http_reqs: 813 (10.12/s) | iterations: 161 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 0 | cart_items_added: 0 | orders_created: 0 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
