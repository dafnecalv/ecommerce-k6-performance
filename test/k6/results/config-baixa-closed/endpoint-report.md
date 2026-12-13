# Relatório por endpoint

Gerado em 2026-12-12T21:28:59.494Z | RUN_ID=config-baixa-closed

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 4.6 | 4.6 | 4.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 12 | 4.9 | 5.8 | 5.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 13 | 4.7 | 5.8 | 5.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 14 | 0.6 | 0.8 | 0.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 7 | 0.4 | 0.5 | 0.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 1 | 0.4 | 0.4 | 0.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 3 | 51.3 | 51.3 | 51.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 15 | 0.7 | 0.9 | 0.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 15 | 0.3 | 0.5 | 0.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 15 | 51.8 | 53.8 | 53.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 30 | 0.6 | 1.0 | 1.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 15 | 0.5 | 0.8 | 1.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 15 | 51.0 | 51.7 | 51.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders` | 15 | 51.2 | 51.5 | 52.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /orders/:id` | 15 | 0.6 | 0.7 | 0.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      4.6      4.6      4.6      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       12     4.9      5.8      5.9      0.00%    0.00%   0.00%   OK      OK
POST /auth/login          13     4.7      5.8      5.8      0.00%    0.00%   0.00%   OK      OK
GET /auth/me              14     0.6      0.8      0.9      0.00%    0.00%   0.00%   OK      OK
GET /users/me             7      0.4      0.5      0.5      0.00%    0.00%   0.00%   OK      OK
GET /categories           1      0.4      0.4      0.4      0.00%    0.00%   0.00%   OK      OK
GET /products             3      51.3     51.3     51.3     0.00%    0.00%   0.00%   OK      OK
GET /products/:id         15     0.7      0.9      0.9      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   15     0.3      0.5      0.7      0.00%    0.00%   0.00%   OK      OK
GET /search/products      15     51.8     53.8     53.9     0.00%    0.00%   0.00%   OK      OK
GET /cart                 30     0.6      1.0      1.7      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          15     0.5      0.8      1.0      0.00%    0.00%   0.00%   OK      OK
POST /orders              15     51.0     51.7     51.8     0.00%    0.00%   0.00%   OK      OK
GET /orders               15     51.2     51.5     52.0     0.00%    0.00%   0.00%   OK      OK
GET /orders/:id           15     0.6      0.7      0.7      0.00%    0.00%   0.00%   OK      OK

http_reqs: 186 (4.05/s) | iterations: 22 | dropped_iterations: 0
checks: 100.00% | app_errors: 0.00% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 12 | cart_items_added: 15 | orders_created: 15 | orders_failed: 0 | stock_guard_skips: 0

Todos os thresholds foram atendidos.

```
