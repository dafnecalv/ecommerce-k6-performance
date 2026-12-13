# Relatório por endpoint

Gerado em 2026-12-13T21:09:01.640Z | RUN_ID=smoke-20261213-180812

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 0.7 | 0.7 | 0.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 3 | 27.7 | 41.4 | 43.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 4 | 22.1 | 41.6 | 45.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 5 | 1.6 | 2.6 | 2.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 2 | 1.0 | 1.4 | 1.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 3 | 0.4 | 0.6 | 0.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 5 | 52.8 | 54.7 | 54.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 4 | 1.4 | 1.9 | 1.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 4 | 1.1 | 2.5 | 2.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 4 | 53.4 | 54.5 | 54.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 4 | 1.1 | 1.5 | 1.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 2 | 1.0 | 1.2 | 1.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 2 | 53.2 | 53.8 | 53.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders` | 2 | 54.1 | 54.1 | 54.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders/:id` | 2 | 1.6 | 1.9 | 1.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      0.7      0.7      0.7      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       3      27.7     41.4     43.9     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          4      22.1     41.6     45.3     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              5      1.6      2.6      2.6      0.00%    0.00%   0.00%   OK      OK
GET /users/me             2      1.0      1.4      1.4      0.00%    0.00%   0.00%   OK      OK
GET /categories           3      0.4      0.6      0.7      0.00%    0.00%   0.00%   OK      OK
GET /products             5      52.8     54.7     54.9     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         4      1.4      1.9      1.9      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   4      1.1      2.5      2.9      0.00%    0.00%   0.00%   OK      OK
GET /search/products      4      53.4     54.5     54.8     0.00%    0.00%   0.00%   OK      OK
GET /cart                 4      1.1      1.5      1.5      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          2      1.0      1.2      1.2      0.00%    0.00%   0.00%   OK      OK
POST /orders              2      53.2     53.8     53.8     0.00%    0.00%   0.00%   OK      OK
GET /orders               2      54.1     54.1     54.2     0.00%    0.00%   0.00%   OK      OK
GET /orders/:id           2      1.6      1.9      1.9      0.00%    0.00%   0.00%   OK      OK

http_reqs: 47 (0.95/s) | iterations: 2 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 3 | cart_items_added: 2 | orders_created: 2 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
