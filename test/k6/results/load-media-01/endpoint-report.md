# Relatório por endpoint

Gerado em 2026-12-12T21:21:13.205Z | RUN_ID=load-media-01

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 7.6 | 7.6 | 7.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 88 | 4.7 | 6.1 | 12.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 89 | 4.6 | 6.3 | 8.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 90 | 0.6 | 0.9 | 1.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 68 | 0.4 | 0.6 | 1.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 722 | 0.6 | 0.8 | 7.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 724 | 199.2 | 201.6 | 800.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 880 | 0.4 | 0.7 | 5.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 880 | 0.3 | 0.6 | 3.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 880 | 57.7 | 52.0 | 2001.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 318 | 0.5 | 0.9 | 5.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `DELETE /cart` | 141 | 0.4 | 0.7 | 1.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 159 | 0.4 | 0.9 | 2.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 159 | 50.9 | 51.8 | 53.2 | 88.68% (141) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders` | 159 | 50.8 | 51.6 | 52.4 | 10.06% (16) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders/:id` | 18 | 0.5 | 0.7 | 0.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      7.6      7.6      7.6      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       88     4.7      6.1      12.3     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          89     4.6      6.3      8.5      0.00%    0.00%   0.00%   OK      OK
GET /auth/me              90     0.6      0.9      1.0      0.00%    0.00%   0.00%   OK      OK
GET /users/me             68     0.4      0.6      1.5      0.00%    0.00%   0.00%   OK      OK
GET /categories           722    0.6      0.8      7.3      0.00%    0.00%   0.00%   OK      OK
GET /products             724    199.2    201.6    800.7    0.00%    0.00%   0.00%   OK      OK
GET /products/:id         880    0.4      0.7      5.3      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   880    0.3      0.6      3.5      0.00%    0.00%   0.00%   OK      OK
GET /search/products      880    57.7     52.0     2001.3   0.00%    0.00%   0.00%   OK      OK
GET /cart                 318    0.5      0.9      5.6      0.00%    0.00%   0.00%   OK      OK
DELETE /cart              141    0.4      0.7      1.6      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          159    0.4      0.9      2.0      0.00%    0.00%   0.00%   OK      OK
POST /orders              159    50.9     51.8     53.2     88.68%   0.00%   0.00%   OK      VIOLA
GET /orders               159    50.8     51.6     52.4     10.06%   0.00%   0.00%   OK      VIOLA
GET /orders/:id           18     0.5      0.7      0.8      0.00%    0.00%   0.00%   OK      OK

http_reqs: 5376 (41.43/s) | iterations: 948 | dropped_iterations: 0
checks: 96.29% | app_errors: 2.92% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 88 | cart_items_added: 159 | orders_created: 18 | orders_failed: 141 | stock_guard_skips: 0

Thresholds VIOLADOS (2):
  ✗ app_errors{endpoint:order_create}: rate<=0.01
  ✗ app_errors{endpoint:orders_list}: rate<=0.01

```
