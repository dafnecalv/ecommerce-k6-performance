# Relatório por endpoint

Gerado em 2026-12-13T22:04:10.253Z | RUN_ID=load-20261213-190204

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 22.9 | 22.9 | 22.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 86 | 34.7 | 45.1 | 90.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 87 | 31.2 | 45.5 | 57.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 88 | 1.4 | 2.3 | 23.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 66 | 0.7 | 1.1 | 2.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 722 | 1.9 | 2.8 | 46.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 724 | 202.4 | 212.8 | 803.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id` | 878 | 1.0 | 1.4 | 43.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 878 | 1.1 | 1.1 | 40.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 878 | 58.3 | 56.7 | 2002.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /cart` | 314 | 1.4 | 2.4 | 30.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `DELETE /cart` | 136 | 1.0 | 1.4 | 20.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 157 | 1.0 | 1.5 | 2.6 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 157 | 55.2 | 76.4 | 93.2 | 86.62% (136) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders` | 157 | 53.9 | 55.5 | 93.4 | 17.83% (28) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders/:id` | 21 | 1.2 | 1.6 | 1.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      22.9     22.9     22.9     0.00%    0.00%   0.00%   OK      OK
POST /auth/register       86     34.7     45.1     90.5     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          87     31.2     45.5     57.0     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              88     1.4      2.3      23.8     0.00%    0.00%   0.00%   OK      OK
GET /users/me             66     0.7      1.1      2.3      0.00%    0.00%   0.00%   OK      OK
GET /categories           722    1.9      2.8      46.9     0.00%    0.00%   0.00%   OK      OK
GET /products             724    202.4    212.8    803.8    0.00%    0.00%   0.00%   OK      OK
GET /products/:id         878    1.0      1.4      43.1     0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   878    1.1      1.1      40.4     0.00%    0.00%   0.00%   OK      OK
GET /search/products      878    58.3     56.7     2002.8   0.00%    0.00%   0.00%   OK      OK
GET /cart                 314    1.4      2.4      30.4     0.00%    0.00%   0.00%   OK      OK
DELETE /cart              136    1.0      1.4      20.9     0.00%    0.00%   0.00%   OK      OK
POST /cart/items          157    1.0      1.5      2.6      0.00%    0.00%   0.00%   OK      OK
POST /orders              157    55.2     76.4     93.2     86.62%   0.00%   0.00%   OK      VIOLA
GET /orders               157    53.9     55.5     93.4     17.83%   0.00%   0.00%   OK      VIOLA
GET /orders/:id           21     1.2      1.6      1.8      0.00%    0.00%   0.00%   OK      OK

http_reqs: 5350 (42.76/s) | iterations: 944 | dropped_iterations: 0
checks: 96.11% | app_errors: 3.07% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 86 | cart_items_added: 157 | orders_created: 21 | orders_failed: 136 | stock_guard_skips: 0

Thresholds VIOLADOS (2):
  ✗ app_errors{endpoint:order_create}: rate<=0.01
  ✗ app_errors{endpoint:orders_list}: rate<=0.01

```
