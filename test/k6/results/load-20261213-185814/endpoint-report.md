# Relatório por endpoint

Gerado em 2026-12-13T21:59:46.454Z | RUN_ID=load-20261213-185814

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 18.0 | 18.0 | 18.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 21 | 29.4 | 46.2 | 58.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 22 | 26.6 | 45.0 | 45.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 23 | 2.0 | 4.4 | 8.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 16 | 0.9 | 1.4 | 1.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 1 | 0.2 | 0.2 | 0.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 3 | 52.3 | 53.1 | 53.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 28 | 2.0 | 2.3 | 14.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 28 | 0.7 | 1.1 | 1.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 28 | 54.5 | 58.7 | 60.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 56 | 1.1 | 2.4 | 2.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 28 | 1.0 | 1.6 | 1.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 28 | 53.4 | 55.3 | 58.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders` | 28 | 53.5 | 54.9 | 55.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders/:id` | 28 | 1.3 | 1.9 | 1.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      18.0     18.0     18.0     0.00%    0.00%   0.00%   OK      OK
POST /auth/register       21     29.4     46.2     58.6     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          22     26.6     45.0     45.4     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              23     2.0      4.4      8.7      0.00%    0.00%   0.00%   OK      OK
GET /users/me             16     0.9      1.4      1.6      0.00%    0.00%   0.00%   OK      OK
GET /categories           1      0.2      0.2      0.2      0.00%    0.00%   0.00%   OK      OK
GET /products             3      52.3     53.1     53.2     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         28     2.0      2.3      14.0     0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   28     0.7      1.1      1.2      0.00%    0.00%   0.00%   OK      OK
GET /search/products      28     54.5     58.7     60.6     0.00%    0.00%   0.00%   OK      OK
GET /cart                 56     1.1      2.4      2.6      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          28     1.0      1.6      1.8      0.00%    0.00%   0.00%   OK      OK
POST /orders              28     53.4     55.3     58.9     0.00%    0.00%   0.00%   OK      OK
GET /orders               28     53.5     54.9     55.0     0.00%    0.00%   0.00%   OK      OK
GET /orders/:id           28     1.3      1.9      1.9      0.00%    0.00%   0.00%   OK      OK

http_reqs: 339 (3.68/s) | iterations: 44 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 21 | cart_items_added: 28 | orders_created: 28 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
