# Relatório por endpoint

Gerado em 2026-12-12T21:19:00.302Z | RUN_ID=smoke-01

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 2.2 | 2.2 | 2.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 3 | 4.8 | 5.5 | 5.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 4 | 4.6 | 5.5 | 5.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 5 | 0.7 | 0.9 | 0.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 2 | 0.4 | 0.5 | 0.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 3 | 0.5 | 0.6 | 0.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 5 | 51.2 | 51.6 | 51.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 4 | 1.1 | 1.7 | 1.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 4 | 1.5 | 3.9 | 4.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 4 | 52.1 | 53.6 | 53.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 4 | 0.6 | 1.1 | 1.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 2 | 0.8 | 1.0 | 1.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 2 | 51.7 | 52.2 | 52.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders` | 2 | 51.3 | 51.5 | 51.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders/:id` | 2 | 0.5 | 0.6 | 0.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      2.2      2.2      2.2      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       3      4.8      5.5      5.6      0.00%    0.00%   0.00%   OK      OK
POST /auth/login          4      4.6      5.5      5.6      0.00%    0.00%   0.00%   OK      OK
GET /auth/me              5      0.7      0.9      0.9      0.00%    0.00%   0.00%   OK      OK
GET /users/me             2      0.4      0.5      0.5      0.00%    0.00%   0.00%   OK      OK
GET /categories           3      0.5      0.6      0.6      0.00%    0.00%   0.00%   OK      OK
GET /products             5      51.2     51.6     51.6     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         4      1.1      1.7      1.7      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   4      1.5      3.9      4.5      0.00%    0.00%   0.00%   OK      OK
GET /search/products      4      52.1     53.6     53.9     0.00%    0.00%   0.00%   OK      OK
GET /cart                 4      0.6      1.1      1.2      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          2      0.8      1.0      1.0      0.00%    0.00%   0.00%   OK      OK
POST /orders              2      51.7     52.2     52.3     0.00%    0.00%   0.00%   OK      OK
GET /orders               2      51.3     51.5     51.6     0.00%    0.00%   0.00%   OK      OK
GET /orders/:id           2      0.5      0.6      0.6      0.00%    0.00%   0.00%   OK      OK

http_reqs: 47 (1.04/s) | iterations: 2 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 3 | cart_items_added: 2 | orders_created: 2 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
