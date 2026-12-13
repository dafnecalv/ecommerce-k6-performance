# Relatório por endpoint

Gerado em 2026-12-13T22:10:30.910Z | RUN_ID=load-20261213-190723

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | Erros script | Transporte | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|---:|---:|:-:|:-:|
| `GET /status` | 1 | 3.9 | 3.9 | 3.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/register` | 226 | 36.7 | 45.5 | 92.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /auth/login` | 227 | 35.0 | 45.5 | 70.0 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /auth/me` | 228 | 2.3 | 10.1 | 41.1 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /users/me` | 186 | 1.0 | 1.5 | 26.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /categories` | 2153 | 2.3 | 13.9 | 44.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products` | 2155 | 1174.2 | 2501.9 | 2544.5 | 0.00% (0) | 0.00% | 0.00% | VIOLA | OK |
| `GET /products/:id` | 2597 | 1.1 | 2.2 | 43.8 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /products/:id/stock` | 2597 | 0.7 | 1.1 | 43.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `GET /search/products` | 2597 | 1899.1 | 2016.7 | 2060.4 | 0.00% (0) | 0.00% | 0.00% | VIOLA | OK |
| `GET /cart` | 890 | 2.0 | 3.4 | 46.9 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `DELETE /cart` | 410 | 0.9 | 1.4 | 28.4 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /cart/items` | 445 | 1.3 | 2.0 | 43.3 | 0.00% (0) | 0.00% | 0.00% | OK | OK |
| `POST /orders` | 445 | 55.9 | 78.2 | 99.5 | 92.13% (410) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders` | 445 | 55.2 | 77.2 | 107.4 | 42.02% (187) | 0.00% | 0.00% | OK | VIOLA |
| `GET /orders/:id` | 35 | 1.1 | 1.6 | 5.5 | 0.00% (0) | 0.00% | 0.00% | OK | OK |

```

=== Resumo por endpoint (SLO: média <= 400 ms | erros da aplicação <= 1%) ===
endpoint                  reqs   avg ms   p95 ms   max ms   app err  script  transp  SLO avg SLO err
GET /status               1      3.9      3.9      3.9      0.00%    0.00%   0.00%   OK      OK
POST /auth/register       226    36.7     45.5     92.9     0.00%    0.00%   0.00%   OK      OK
POST /auth/login          227    35.0     45.5     70.0     0.00%    0.00%   0.00%   OK      OK
GET /auth/me              228    2.3      10.1     41.1     0.00%    0.00%   0.00%   OK      OK
GET /users/me             186    1.0      1.5      26.8     0.00%    0.00%   0.00%   OK      OK
GET /categories           2153   2.3      13.9     44.5     0.00%    0.00%   0.00%   OK      OK
GET /products             2155   1174.2   2501.9   2544.5   0.00%    0.00%   0.00%   VIOLA   OK
GET /products/:id         2597   1.1      2.2      43.8     0.00%    0.00%   0.00%   OK      OK
GET /products/:id/stock   2597   0.7      1.1      43.3     0.00%    0.00%   0.00%   OK      OK
GET /search/products      2597   1899.1   2016.7   2060.4   0.00%    0.00%   0.00%   VIOLA   OK
GET /cart                 890    2.0      3.4      46.9     0.00%    0.00%   0.00%   OK      OK
DELETE /cart              410    0.9      1.4      28.4     0.00%    0.00%   0.00%   OK      OK
POST /cart/items          445    1.3      2.0      43.3     0.00%    0.00%   0.00%   OK      OK
POST /orders              445    55.9     78.2     99.5     92.13%   0.00%   0.00%   OK      VIOLA
GET /orders               445    55.2     77.2     107.4    42.02%   0.00%   0.00%   OK      VIOLA
GET /orders/:id           35     1.1      1.6      5.5      0.00%    0.00%   0.00%   OK      OK

http_reqs: 15637 (83.48/s) | iterations: 2783 | dropped_iterations: 9
checks: 95.15% | app_errors: 3.82% | script_errors: 0.00% | transport_errors: 0.00%
users_registered: 226 | cart_items_added: 445 | orders_created: 35 | orders_failed: 410 | stock_guard_skips: 0

Thresholds VIOLADOS (5):
  ✗ app_errors{endpoint:order_create}: rate<=0.01
  ✗ app_errors{endpoint:orders_list}: rate<=0.01
  ✗ dropped_iterations: count==0
  ✗ http_req_duration{endpoint:products_list}: avg<=400
  ✗ http_req_duration{endpoint:products_search}: avg<=400

```
