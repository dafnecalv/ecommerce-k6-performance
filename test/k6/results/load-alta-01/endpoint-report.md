# Relatório por endpoint

Gerado em 2026-12-12T21:26:33.432Z | RUN_ID=load-alta-01

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 3.5 | 3.5 | 3.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 227 | 4.9 | 7.6 | 16.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 228 | 4.8 | 6.6 | 13.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 229 | 0.5 | 0.8 | 2.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 187 | 0.5 | 0.7 | 19.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 2153 | 0.5 | 0.7 | 5.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 2155 | 1176.6 | 2500.9 | 2506.0 | 0.00% (0) | 0.00% | 0.00% | VIOLA | OK |
| `GET /products/:id` | 2606 | 0.4 | 0.7 | 10.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 2606 | 0.3 | 0.6 | 6.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 2606 | 1862.4 | 2001.8 | 2036.3 | 0.00% (0) | 0.00% | 0.00% | VIOLA | OK |
| `GET /cart` | 908 | 0.4 | 0.8 | 2.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `DELETE /cart` | 417 | 0.4 | 0.7 | 3.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 454 | 0.4 | 0.7 | 2.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 454 | 51.0 | 51.8 | 62.5 | 91.85% (417) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders` | 454 | 50.8 | 51.6 | 55.7 | 42.95% (195) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders/:id` | 37 | 0.5 | 0.9 | 1.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      3.5      3.5      3.5      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       227    4.9      7.6      16.0     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          228    4.8      6.6      13.4     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              229    0.5      0.8      2.5      0.00%    0.00%   0.00%   OK      OK
GET /users/me             187    0.5      0.7      19.6     0.00%    0.00%   0.00%   OK      OK
GET /categories           2153   0.5      0.7      5.8      0.00%    0.00%   0.00%   OK      OK
GET /products             2155   1176.6   2500.9   2506.0   0.00%    0.00%   0.00%   VIOLA   OK
GET /products/:id         2606   0.4      0.7      10.0     0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   2606   0.3      0.6      6.3      0.00%    0.00%   0.00%   OK      OK
GET /search/products      2606   1862.4   2001.8   2036.3   0.00%    0.00%   0.00%   VIOLA   OK
GET /cart                 908    0.4      0.8      2.5      0.00%    0.00%   0.00%   OK      OK
DELETE /cart              417    0.4      0.7      3.1      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          454    0.4      0.7      2.9      0.00%    0.00%   0.00%   OK      OK
POST /orders              454    51.0     51.8     62.5     91.85%   0.00%   0.00%   OK      VIOLA
GET /orders               454    50.8     51.6     55.7     42.95%   0.00%   0.00%   OK      VIOLA
GET /orders/:id           37     0.5      0.9      1.7      0.00%    0.00%   0.00%   OK      OK

http_reqs: 15722 (84.21/s) | iterations: 2793 | dropped_iterations: 9
checks: 95.06% | app_errors: 3.89% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 227 | cart_items_added: 454 | orders_created: 37 | orders_failed: 417 | stock_guard_skips: 0

Thresholds VIOLADOS (5):
  ✗ app_errors{endpoint:order_create}: rate<=0.01
  ✗ app_errors{endpoint:orders_list}: rate<=0.01
  ✗ dropped_iterations: count==0
  ✗ http_req_duration{endpoint:products_list}: avg<=400
  ✗ http_req_duration{endpoint:products_search}: avg<=400

```
