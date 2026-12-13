# Relatório por endpoint

Gerado em 2026-12-12T21:23:23.526Z | RUN_ID=load-media-02

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 2.3 | 2.3 | 2.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 89 | 4.7 | 5.9 | 17.2 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 90 | 4.5 | 5.7 | 7.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 91 | 0.5 | 0.8 | 4.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 69 | 0.3 | 0.5 | 0.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 722 | 0.5 | 0.7 | 5.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 724 | 203.1 | 201.6 | 801.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 882 | 0.4 | 0.6 | 8.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 882 | 0.3 | 0.4 | 4.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 882 | 66.4 | 51.8 | 2001.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 322 | 0.4 | 0.8 | 4.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `DELETE /cart` | 141 | 0.4 | 0.5 | 0.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 161 | 0.4 | 0.6 | 2.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 161 | 50.9 | 51.5 | 52.1 | 87.58% (141) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders` | 161 | 50.9 | 51.7 | 54.3 | 17.39% (28) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders/:id` | 20 | 0.4 | 0.7 | 0.7 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      2.3      2.3      2.3      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       89     4.7      5.9      17.2     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          90     4.5      5.7      7.3      0.00%    0.00%   0.00%   OK      OK
GET /auth/me              91     0.5      0.8      4.0      0.00%    0.00%   0.00%   OK      OK
GET /users/me             69     0.3      0.5      0.7      0.00%    0.00%   0.00%   OK      OK
GET /categories           722    0.5      0.7      5.0      0.00%    0.00%   0.00%   OK      OK
GET /products             724    203.1    201.6    801.5    0.00%    0.00%   0.00%   OK      OK
GET /products/:id         882    0.4      0.6      8.3      0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   882    0.3      0.4      4.8      0.00%    0.00%   0.00%   OK      OK
GET /search/products      882    66.4     51.8     2001.3   0.00%    0.00%   0.00%   OK      OK
GET /cart                 322    0.4      0.8      4.8      0.00%    0.00%   0.00%   OK      OK
DELETE /cart              141    0.4      0.5      0.8      0.00%    0.00%   0.00%   OK      OK
POST /cart/items          161    0.4      0.6      2.7      0.00%    0.00%   0.00%   OK      OK
POST /orders              161    50.9     51.5     52.1     87.58%   0.00%   0.00%   OK      VIOLA
GET /orders               161    50.9     51.7     54.3     17.39%   0.00%   0.00%   OK      VIOLA
GET /orders/:id           20     0.4      0.7      0.7      0.00%    0.00%   0.00%   OK      OK

http_reqs: 5398 (42.45/s) | iterations: 951 | dropped_iterations: 0
checks: 96.03% | app_errors: 3.13% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 89 | cart_items_added: 161 | orders_created: 20 | orders_failed: 141 | stock_guard_skips: 0

Thresholds VIOLADOS (2):
  ✗ app_errors{endpoint:order_create}: rate<=0.01
  ✗ app_errors{endpoint:orders_list}: rate<=0.01

```
