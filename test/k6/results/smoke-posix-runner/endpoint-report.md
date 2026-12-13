# Relatório por endpoint

Gerado em 2026-12-12T21:27:45.622Z | RUN_ID=smoke-posix-runner

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 4.1 | 4.1 | 4.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 3 | 5.8 | 6.7 | 6.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 4 | 4.5 | 5.9 | 6.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 5 | 0.8 | 1.2 | 1.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 2 | 0.4 | 0.6 | 0.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 3 | 1.1 | 2.2 | 2.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 5 | 51.9 | 53.2 | 53.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 4 | 1.1 | 2.0 | 2.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 4 | 0.7 | 1.1 | 1.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 4 | 51.6 | 52.0 | 52.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 4 | 0.8 | 1.2 | 1.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 2 | 1.0 | 1.3 | 1.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 2 | 52.2 | 53.0 | 53.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders` | 2 | 51.8 | 52.3 | 52.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders/:id` | 2 | 0.8 | 1.0 | 1.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      4.1      4.1      4.1      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       3      5.8      6.7      6.7      0.00%    0.00%   0.00%   OK      OK
POST /auth/login          4      4.5      5.9      6.0      0.00%    0.00%   0.00%   OK      OK
GET /auth/me              5      0.8      1.2      1.2      0.00%    0.00%   0.00%   OK      OK
GET /users/me             2      0.4      0.6      0.6      0.00%    0.00%   0.00%   OK      OK
GET /categories           3      1.1      2.2      2.4      0.00%    0.00%   0.00%   OK      OK
GET /products             5      51.9     53.2     53.5     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         4      1.1      2.0      2.2      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   4      0.7      1.1      1.2      0.00%    0.00%   0.00%   OK      OK
GET /search/products      4      51.6     52.0     52.0     0.00%    0.00%   0.00%   OK      OK
GET /cart                 4      0.8      1.2      1.3      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          2      1.0      1.3      1.3      0.00%    0.00%   0.00%   OK      OK
POST /orders              2      52.2     53.0     53.1     0.00%    0.00%   0.00%   OK      OK
GET /orders               2      51.8     52.3     52.4     0.00%    0.00%   0.00%   OK      OK
GET /orders/:id           2      0.8      1.0      1.1      0.00%    0.00%   0.00%   OK      OK

http_reqs: 47 (1.09/s) | iterations: 2 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 3 | cart_items_added: 2 | orders_created: 2 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
