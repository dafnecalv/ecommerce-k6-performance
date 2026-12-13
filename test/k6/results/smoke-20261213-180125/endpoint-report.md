# Relatório por endpoint

Gerado em 2026-12-13T21:02:06.895Z | RUN_ID=smoke-20261213-180125

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 11.1 | 11.1 | 11.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 3 | 30.0 | 44.7 | 47.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 4 | 34.5 | 53.3 | 56.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 5 | 1.6 | 2.7 | 2.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 2 | 1.4 | 1.9 | 1.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 3 | 0.7 | 1.0 | 1.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 5 | 55.2 | 59.2 | 59.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 4 | 3.3 | 3.9 | 4.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 4 | 1.2 | 2.0 | 2.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 4 | 54.1 | 56.0 | 56.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 4 | 1.5 | 2.6 | 2.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 2 | 2.6 | 3.2 | 3.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 2 | 54.3 | 56.0 | 56.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders` | 2 | 54.2 | 55.7 | 55.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders/:id` | 2 | 0.9 | 1.2 | 1.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      11.1     11.1     11.1     0.00%    0.00%   0.00%   OK      OK
POST /auth/register       3      30.0     44.7     47.0     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          4      34.5     53.3     56.2     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              5      1.6      2.7      2.9      0.00%    0.00%   0.00%   OK      OK
GET /users/me             2      1.4      1.9      1.9      0.00%    0.00%   0.00%   OK      OK
GET /categories           3      0.7      1.0      1.1      0.00%    0.00%   0.00%   OK      OK
GET /products             5      55.2     59.2     59.3     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         4      3.3      3.9      4.0      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   4      1.2      2.0      2.1      0.00%    0.00%   0.00%   OK      OK
GET /search/products      4      54.1     56.0     56.2     0.00%    0.00%   0.00%   OK      OK
GET /cart                 4      1.5      2.6      2.7      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          2      2.6      3.2      3.3      0.00%    0.00%   0.00%   OK      OK
POST /orders              2      54.3     56.0     56.1     0.00%    0.00%   0.00%   OK      OK
GET /orders               2      54.2     55.7     55.9     0.00%    0.00%   0.00%   OK      OK
GET /orders/:id           2      0.9      1.2      1.3      0.00%    0.00%   0.00%   OK      OK

http_reqs: 47 (1.14/s) | iterations: 2 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 3 | cart_items_added: 2 | orders_created: 2 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
