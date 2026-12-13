# Documento de Evidências — Testes de Performance (Grafana k6)

**API alvo:** E-commerce Performance Lab API ([tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api), commit `2aa7a15`)
**Autora:** Dafne Rodrigues Cavalcante
**Data das execuções:** 13/12/2026, entre 18:01 e 19:10 (horário de Brasília)
**Artefatos:** `test/k6/results/<execução>/`
**Relatório do problema encontrado:** [`entrega/RELATORIO-PROBLEMA-PERFORMANCE.pdf`](entrega/RELATORIO-PROBLEMA-PERFORMANCE.pdf)

Todos os números deste documento foram copiados dos artefatos das execuções: `endpoint-report.md`, `summary.json`, `raw-metrics.json.gz` e `k6-output.log`. Nada foi estimado ou inventado.

---

## 1. Metodologia

1. **Análise da API.** Foram lidos o README, `src/app.js` (rotas e contratos), o OpenAPI (`/api-docs/openapi.json`) e `tests/api.test.js`. A partir disso, foram identificados os mecanismos de degradação de `src/utils/performance.js`. Eles são acionados pela taxa global de requisições no último 1 segundo (`requestRateMonitor.js`):

   | Endpoint | Perfil | Comportamento no código |
   |---|---|---|
   | `GET /products` | `gradual-latency` | atraso de 50 ms (≤30 req/s), 200 ms (≤60), 800 ms (≤100) e 2500 ms (>100) |
   | `GET /search/products` | `abrupt-latency` | atraso de 50 ms (≤60 req/s) e 2000 ms (>60) |
   | `GET /orders` | `gradual-errors` | 503 com probabilidade de 0% (≤30 req/s), 15% (≤60), 30% (≤100) e 80% (>100) |
   | `POST /orders` | `abrupt-errors` | 503 com probabilidade de 0% (≤10 req/s) e 90% (>10) |

   Os demais endpoints não têm atraso artificial.

2. **Preparação dos dados.** O dataset `search-terms.json` foi validado contra a API: todas as 15 linhas retornam resultado.

3. **Smoke test primeiro.** O smoke foi executado duas vezes. Nas duas, os checks passaram em 100% e todos os thresholds foram atendidos. Só depois disso a carga foi executada.

4. **Carga, do menor para o maior perfil.** As execuções seguiram esta ordem: baixa (só modelo fechado), baixa (só modelo aberto), média e alta. **A API foi reiniciada antes de cada execução de carga**, para partir do mesmo estado de seed.

5. **Análise.** Foram analisadas as métricas por endpoint (`handleSummary`) e a linha do tempo de req/s × latência × erros, em janelas de 15 s (`scripts/timeline.py` sobre `raw-metrics.json.gz`). Os erros registrados no `k6-output.log` também foram classificados.

## 2. Ambiente

| Item | Valor |
|---|---|
| Máquina | MacBook Air (Apple Silicon, arm64), macOS |
| k6 | v2.4.0 |
| Node.js | v22.21.0 |
| Topologia | API e k6 **na mesma máquina** (`http://localhost:3000`) |
| API | código original, dependências instaladas com `npm install`: express 4.22.3, jsonwebtoken 9.0.3, bcryptjs 2.4.3 e swagger-ui-express 5.0.1 |
| Execução | CLI local, `./test/k6/scripts/run.sh` |

Como o gerador de carga e a API dividiram a mesma máquina, os tempos absolutos podem variar em outro hardware. Os comportamentos de degradação dependem só da taxa de req/s e se repetem.

## 3. Execuções e configuração da carga

| Execução (pasta) | Tipo | Cenários (executor) | Configuração | Duração |
|---|---|---|---|---|
| `smoke-20261213-180125` e `smoke-20261213-180812` | smoke | `smoke` (per-vu-iterations) | 1 VU × 2 iterações (cadastro + navegação + compra) | cerca de 45 s |
| `load-20261213-185814` | baixa, `MODEL=closed` | `compra_fechado` e `cadastro_fechado` (ramping-vus) | 5 VUs e 1 VU; stages de 20s/40s/20s | 1 min 20 s |
| `load-20261213-190009` | baixa, `MODEL=open` | `navegacao_aberto` (constant-arrival-rate) | 2 it/s; 5 a 30 VUs | 1 min 20 s |
| `load-20261213-190204` | **média**, `MODEL=both` | os 3 cenários | compra 0→20→20→0 VUs; cadastro 0→3→3→0 VUs; stages de 30s/1m/30s; navegação a 6 it/s (20 a 100 VUs) | 2 min |
| `load-20261213-190723` | **alta**, `MODEL=both` | os 3 cenários | compra 0→40→40→0 VUs; cadastro 0→5→5→0 VUs; stages de 30s/2m/30s; navegação a 12 it/s (40 a 200 VUs) | 3 min |

O think time foi de 1 a 3 s, aleatório, entre as etapas do modelo fechado.

Os SLOs foram os mesmos em **todas** as execuções e são constantes em `config/thresholds.js`:

- `http_req_duration{endpoint:X}`: `avg<=400`;
- `app_errors{endpoint:X}`: `rate<=0.01`.

## 4. Exemplos de requisições válidas

Estas são as requisições feitas pela suíte. Os corpos e as validações estão em `test/k6/services/`.

```http
POST /auth/register
Content-Type: application/json

{"name":"Ana Silva (k6 VU 12)","email":"k6.<RUN_ID>.compra_fechado.vu12.it0.<timestamp>.<aleatorio>@k6.perf.local","password":"Perf@123456"}
→ 201 {"user":{"id":…,"name":"…","email":"…"}}
```

```http
POST /auth/login
Content-Type: application/json

{"email":"<e-mail gerado>","password":"Perf@123456"}
→ 200 {"token":"<JWT>","user":{…}}
```

```http
GET /search/products?q=keyboard&category=Gaming&minPrice=100&maxPrice=2500&page=1&limit=10
→ 200 {"items":[{"id":4,"name":"Gaming Keyboard 1",…}],"page":1,"limit":10,"total":…}
```

```http
POST /cart/items
Authorization: Bearer <JWT do usuário da VU>
Content-Type: application/json

{"productId":<id obtido na busca>,"quantity":1}
→ 201 {"items":[{"productId":…,"quantity":1}]}
```

```http
POST /orders
Authorization: Bearer <JWT do usuário da VU>
→ 201 {"id":…,"items":[…],"total":…,"status":"PENDING",…}   (ou 503 sob carga)
```

```http
GET /orders?status=PENDING
Authorization: Bearer <JWT do usuário da VU>
→ 200 {"items":[…]}   (ou 503 sob carga)
```

Abaixo, um exemplo de **erro da aplicação** registrado pelo k6 durante a carga alta (`load-20261213-190723/k6-output.log`):

```text
time="2026-12-13T19:07:34-03:00" level=warning msg="{\"kind\":\"app\",\"endpoint\":\"POST /orders\",\"method\":\"POST\",
\"url\":\"http://localhost:3000/orders\",\"status\":503,\"error_code\":1503,\"vu\":46,
\"body\":\"{\\\"error\\\":\\\"Falha temporária ao processar a solicitação\\\"}\"}"
```

## 5. Resultados

### 5.1 Visão geral das execuções

| Execução | Exit code | Requisições | req/s (média) | Duração média HTTP | p95 HTTP | VUs máx | dropped_iterations | checks | http_req_failed | script_errors | transport_errors |
|---|:-:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `smoke-20261213-180125` | 0 | 47 | 1,14 | 21,1 ms | 56,2 ms | 1 | 0 | 100% | 0% | 0% | 0% |
| `smoke-20261213-180812` | 0 | 47 | 0,95 | 19,0 ms | 54,1 ms | 1 | 0 | 100% | 0% | 0% | 0% |
| `load-20261213-185814` (baixa, fechado) | 0 | 339 | 3,68 | 18,2 ms | 54,8 ms | 6 | 0 | 100% | 0% | 0% | 0% |
| `load-20261213-190009` (baixa, aberto) | 0 | 813 | 10,12 | 22,0 ms | 54,2 ms | 5 | 0 | 100% | 0% | 0% | 0% |
| `load-20261213-190204` (média) | **99** | 5.350 | 42,76 | 42,0 ms | 202,8 ms | 43 | 0 | 96,11% | 3,07% | 0% | 0% |
| `load-20261213-190723` (alta) | **99** | 15.637 | 83,48 | 482,3 ms | 2006,2 ms | 94 | **9** | 95,15% | 3,82% | 0% | 0% |

O exit code 99 indica thresholds violados.

Em **todas** as execuções, `script_errors` e `transport_errors` ficaram em 0%. Todas as falhas observadas foram classificadas como **erro da aplicação** (HTTP 503).

### 5.2 Smoke e carga baixa: todos os SLOs atendidos

Nos dois smokes e nas duas execuções de carga baixa, todos os endpoints ficaram com média ≤ 55 ms e 0% de erros. Os SLOs não foram violados.

Na carga baixa com modelo fechado, foram 28 pedidos criados, nenhum com falha. Isso serve de **contraprova**: o script funciona, e as violações abaixo dependem da carga.

### 5.3 Carga média (`load-20261213-190204`)

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|:-:|:-:|
| `POST /auth/register` | 86 | 34,7 | 45,1 | 90,5 | 0,00% | OK | OK |
| `POST /auth/login` | 87 | 31,2 | 45,5 | 57,0 | 0,00% | OK | OK |
| `GET /categories` | 722 | 1,9 | 2,8 | 46,9 | 0,00% | OK | OK |
| `GET /products` | 724 | 202,4 | 212,8 | 803,8 | 0,00% | OK | OK |
| `GET /products/:id` | 878 | 1,0 | 1,4 | 43,1 | 0,00% | OK | OK |
| `GET /search/products` | 878 | 58,3 | 56,7 | 2002,8 | 0,00% | OK | OK |
| `POST /cart/items` | 157 | 1,0 | 1,5 | 2,6 | 0,00% | OK | OK |
| **`POST /orders`** | 157 | 55,2 | 76,4 | 93,2 | **86,62%** | OK | **VIOLA** |
| **`GET /orders`** | 157 | 53,9 | 55,5 | 93,4 | **17,83%** | OK | **VIOLA** |
| `GET /orders/:id` | 21 | 1,2 | 1,6 | 1,8 | 0,00% | OK | OK |

A tabela completa, com os 16 endpoints, está em `test/k6/results/load-20261213-190204/endpoint-report.md`.

### 5.4 Carga alta (`load-20261213-190723`)

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|:-:|:-:|
| **`GET /products`** | 2.155 | **1174,2** | 2501,9 | 2544,5 | 0,00% | **VIOLA** | OK |
| **`GET /search/products`** | 2.597 | **1899,1** | 2016,7 | 2060,4 | 0,00% | **VIOLA** | OK |
| **`POST /orders`** | 445 | 55,9 | 78,2 | 99,5 | **92,13%** | OK | **VIOLA** |
| **`GET /orders`** | 445 | 55,2 | 77,2 | 107,4 | **42,02%** | OK | **VIOLA** |
| `GET /products/:id` | 2.597 | 1,1 | 2,2 | 43,8 | 0,00% | OK | OK |
| `POST /cart/items` | 445 | 1,3 | 2,0 | 43,3 | 0,00% | OK | OK |
| `POST /auth/register` | 226 | 36,7 | 45,5 | 92,9 | 0,00% | OK | OK |

Nesta execução, o k6 informou estes thresholds violados:

```text
✗ app_errors{endpoint:order_create}: rate<=0.01
✗ app_errors{endpoint:orders_list}: rate<=0.01
✗ dropped_iterations: count==0
✗ http_req_duration{endpoint:products_list}: avg<=400
✗ http_req_duration{endpoint:products_search}: avg<=400
```

Os números de negócio dessa execução foram: 226 usuários cadastrados, 445 itens adicionados ao carrinho, **35 pedidos criados e 410 que falharam**.

### 5.5 Linha do tempo: carga × degradação

Gerada a partir de `raw-metrics.json.gz`, em janelas de 15 s. As tabelas completas estão nos arquivos `timeline.md` de cada execução.

**Média (`load-20261213-190204`)**

| Janela (s) | req/s | `GET /products` média (ms) | `GET /search/products` média (ms) | `POST /orders` erros | `GET /orders` erros |
|---|---:|---:|---:|---:|---:|
| 0–15 | 34,9 | 172 | 53 | 100% (4/4) | 33% (1/3) |
| 15–30 | 44,5 | 208 | 55 | 94% (15/16) | 14% (2/14) |
| 45–60 | 47,9 | 204 | 55 | 92% (24/26) | 19% (5/26) |
| 75–90 | 47,3 | 202 | 53 | 79% (19/24) | 17% (4/23) |
| 105–120 | 39,2 | 203 | 53 | 93% (14/15) | 25% (4/16) |

**Alta (`load-20261213-190723`)**

| Janela (s) | req/s | `GET /products` média (ms) | `GET /search/products` média (ms) | `POST /orders` erros | `GET /orders` erros |
|---|---:|---:|---:|---:|---:|
| 0–15 | 64,9 | 625 | 1437 | 100% (5/5) | 0% (0/4) |
| 15–30 | 84,9 | 816 | 2004 | 100% (26/26) | 17% (4/23) |
| 45–60 | 88,7 | 1323 | 1939 | 89% (39/44) | 52% (23/44) |
| 90–105 | 90,7 | 1342 | 1852 | 95% (41/43) | 33% (14/43) |
| 150–165 | 88,4 | 1319 | 1884 | 93% (40/43) | 48% (19/40) |

### 5.6 Verificação da classificação de erros

Nas cargas não houve erros de script nem de transporte (0%). Por isso, a classificação foi verificada separadamente com `tests/error-classification.check.js`. A saída está em `results/verificacao-classificacao-erros/k6-output.log`.

```text
✓ classifica falha de conexão como transport
✓ classifica 401 inesperado como script
✓ classifica 503 como app (classify)
checks_succeeded...: 100.00% 3 out of 3
```

Detalhes registrados no log:
- **transport:** `GET http://127.0.0.1:3999/status` retornou status 0 com `dial: connection refused` (`error_code` 1212).
- **script:** `GET /cart` com token inválido retornou 401, mas o esperado era 200.

### 5.7 Web dashboard

O relatório HTML nativo do k6 (`dashboard.html`) foi exportado em todas as execuções. A cópia da carga alta está em [`entrega/dashboard-carga-alta.html`](entrega/dashboard-carga-alta.html), e há uma captura dele em `entrega/prints/04-dashboard-carga-alta.png`.

## 6. Endpoints problemáticos

| # | Endpoint | SLO violado | Evidência | Causa no código da API |
|---|---|---|---|---|
| 1 | **`POST /orders`** | erros ≤ 1% | 86,62% (média) e 92,13% (alta) | `abrupt-errors`: 90% de chance de 503 acima de 10 req/s |
| 2 | **`GET /orders`** | erros ≤ 1% | 17,83% (média) e 42,02% (alta) | `gradual-errors`: 15%, 30% e 80% conforme a faixa de req/s |
| 3 | **`GET /search/products`** | média ≤ 400 ms | 1899,1 ms (alta). Na média, a média foi de 58,3 ms, mas houve picos de 2002,8 ms | `abrupt-latency`: passa de 50 ms para 2000 ms acima de 60 req/s |
| 4 | **`GET /products`** | média ≤ 400 ms | 1174,2 ms (alta). Na média, a média foi de 202,4 ms, com máximo de 803,8 ms | `gradual-latency`: 200 ms, 800 ms e 2500 ms conforme a faixa |

**Observações da análise:**

- **`POST /orders` é rápido, mas falha.** A média de cerca de 55 ms cumpre o SLO de tempo, mas a disponibilidade é péssima. Olhar só a latência esconderia o problema. A taxa observada, de 87 a 92%, é coerente com a probabilidade de 90% definida no código.
- **`GET /orders` erra mais do que o esperado na carga alta.** A taxa medida foi de 42,02%, acima dos 30% esperados para a faixa de 61 a 100 req/s. O k6 calcula a média por janela de 15 s, enquanto a API mede o último 1 s. **Hipótese, não comprovada:** picos acima de 100 req/s dentro de um segundo acionam a faixa de 80%.
- **`GET /search/products` mostra a diferença entre degradação abrupta e gradual.** Na carga média, a média ficou abaixo do SLO, mas o máximo já chegou a 2 s, por causa de picos acima de 60 req/s. Na carga alta, a média saltou para cerca de 1,9 s. Já `GET /products` degradou de forma progressiva: cerca de 200 ms na média e de 600 a 1400 ms na alta.
- **O modelo aberto sentiu a lentidão.** Na carga alta, 9 iterações foram descartadas (`dropped_iterations`). A navegação passou a durar cerca de 3 s por iteração, e o k6 precisou alocar mais VUs do que os pré-alocados.
- **O teste não alterou o estado da API.** Não houve 409 de estoque nem de e-mail duplicado (`script_errors` = 0%), e `stock_guard_skips` ficou em 0. Também não houve carrinho compartilhado: cada VU usou o próprio usuário.

## 7. Trechos de código relevantes

Classificação de erros (`test/k6/utils/http-client.js`):

```js
export function classify(res, expected) {
  if (!res || res.status === 0) return 'transport';
  if (res.status >= 500) return 'app';
  if (!expected.includes(res.status)) return 'script';
  return 'ok';
}
```

Thresholds por endpoint (`test/k6/config/thresholds.js`):

```js
for (const ep of ALL_ENDPOINTS) {
  thresholds[`http_req_duration{endpoint:${ep.tag}}`] = [`avg<=${SLO.AVG_DURATION_MS}`];
  thresholds[`app_errors{endpoint:${ep.tag}}`] = [`rate<=${SLO.MAX_APP_ERROR_RATE}`];
  ...
}
```

Proteção de estoque e reaproveitamento de IDs (`test/k6/scenarios/purchase.journey.js`):

```js
function chooseProduct(candidateIds, pool) {
  for (const id of candidateIds) {
    const stock = getStock(id);
    if (stock.ok && stock.stock >= ENV.MIN_STOCK) return id;
    if (stock.ok) stockGuardSkips.add(1);
  }
  ...
}
...
const created = createOrder(session.token, productId);
if (!created.ok) clearCart(session.token); // não deixa item "preso" para a próxima iteração
...
completed = getOrder(session.token, created.order.id).ok && history.ok;
```

## 8. Conclusões

1. A suíte cumpre os 13 requisitos. Foi executada localmente contra a API original, com as dependências reais: dois smokes, duas cargas baixas, uma média e uma alta.
2. **Pelo menos dois endpoints violam os SLOs:**
    - `POST /orders` e `GET /orders` violaram o SLO de erros nas cargas média e alta;
    - na carga alta, `GET /products` e `GET /search/products` também violaram o SLO de média de 400 ms.
3. **As falhas são da aplicação, não do script:**
    - `script_errors` e `transport_errors` ficaram em 0%;
    - todas as falhas foram HTTP 503 com a mensagem da própria API;
    - com carga baixa, todos os thresholds são atendidos;
    - os thresholds não foram alterados.
4. **Recomendações para a API:**
    - tratar o caminho de criação de pedido, que falha 90% das vezes acima de 10 req/s;
    - usar retry e idempotência no cliente de `POST /orders`;
    - adicionar cache ou índices na busca e na listagem, que filtram 5000 produtos em memória a cada chamada;
    - monitorar p95 e taxa de erro, além da média.

---

## 9. Matriz de rastreabilidade do enunciado

Legenda: **Implementado** = onde está no código. **Executado** = em quais execuções rodou. **Comprovado** = a evidência.

| # | Item do enunciado | Implementado | Executado | Comprovado |
|---|---|---|---|---|
| R1 | Ramp-up e ramp-down com stages | `config/scenarios.js` → `rampStages()` | baixa (fechado), média e alta | Sim. No `k6-output.log` aparece "Up to 40 looping VUs for 3m0s over 3 stages", e o gráfico de VUs está no `dashboard.html` |
| R2 | Think time com sleep no modelo fechado | `utils/think-time.js` → `thinkTime()` | todas | Sim. `journey_duration` médio de 9,2 s na baixa fechada, contra 113 ms na baixa aberta, que não tem sleep |
| R3 | Checks de status e conteúdo | `services/*.service.js` | todas | Sim. 100% de checks no smoke e na baixa; de 95 a 96% sob carga, porque as falhas são os 503 |
| R4 | Thresholds por endpoint (média ≤ 400 ms e erros ≤ 1%) | `config/thresholds.js` → `buildThresholds()` | todas | Sim. Os ✗ por endpoint aparecem na saída, e o exit code foi 99 |
| R5 | Dados únicos para cadastro | `utils/data-generator.js` → `uniqueUser()` | todas | Sim. De 21 a 226 cadastros por execução, sem nenhum 409 |
| R6 | Reaproveitamento de JWT e IDs | `scenarios/session.js`, `*.journey.js` e `setup.js` → `verifyAfterTest()` | todas | Sim. Checks "auth/me: token pertence ao usuário" e "order detail: mesmo id"; no teardown, "token do setup ainda válido: true" |
| R7 | Variáveis de ambiente (URL, credenciais e carga) | `config/env.js` e `config/load-profiles.js` | `LOAD_PROFILE` e `MODEL` variaram entre as execuções | Sim. Execuções baixa (fechado e aberto), média e alta |
| R8 | Data Driven com SharedArray e JSON externo | `data/search-terms.json` e `data/dataset.js` | todas | Sim. O setup registrou "dataset=15 linhas", e os checks de busca têm a tag `dataset_row` |
| R9 | setup para autenticação e preparação | `setup/setup.js` → `prepareTestData()` | todas | Sim. O setup registrou "pool=240 produtos | dataset=15 linhas" |
| R10 | Trend, Rate e Counter | `metrics/custom-metrics.js` | todas | Sim. `summary.json` traz `app_errors`, `script_errors`, `transport_errors`, `orders_created`, `journey_duration` e outras |
| R11 | Modelo fechado (ramping-vus) | `config/scenarios.js` (`compra_fechado` e `cadastro_fechado`) | baixa (fechado), média e alta | Sim |
| R12 | Modelo aberto (constant-arrival-rate) | `config/scenarios.js` (`navegacao_aberto`) | baixa (aberto), média e alta | Sim. "12.00 iterations/s"; `dropped_iterations` foi 0 na média e 9 na alta |
| R13 | Modularização | `config/`, `services/`, `scenarios/`, `metrics/`, `utils/`, `data/`, `setup/` e `tests/` | todas | Sim, pela estrutura do repositório |
| — | Jornadas de cadastro, autenticação, produtos, busca, carrinho e pedidos | `scenarios/*.journey.js` | todas | Sim. Os 16 endpoints foram exercitados |
| — | Sem carrinho compartilhado, sem esgotar estoque e sem cadastros duplicados | `session.js`, `chooseProduct()` e `uniqueUser()` | todas | Sim. `stock_guard_skips` = 0, nenhum 409 e `script_errors` = 0% |
| — | Smoke test | `tests/smoke.test.js` | 2 execuções | Sim. Exit code 0 e 100% de checks |
| — | Cenários de carga configuráveis | `config/load-profiles.js` + variáveis de ambiente | baixa (fechado e aberto), média e alta | Sim |
| — | Tags estáveis por endpoint | `config/endpoints.js` + `http-client.js` | todas | Sim. As tags `endpoint` e `name` estão em `raw-metrics.json.gz` |
| — | Monitorar dropped_iterations | `thresholds.js` + `summary.js` | execuções com modelo aberto | Sim. 0 na baixa e na média; 9 na alta |
| — | Erros da aplicação × script × transporte | `http-client.js` → `classify()` | todas + `verificacao-classificacao-erros` | Sim. Erros da aplicação: comprovados pelos 503 das cargas. Transporte e script: comprovados pela verificação dedicada (`tests/error-classification.check.js`, 13/12 às 19:32), com 3 de 3 checks aprovados. A conexão recusada (`127.0.0.1:3999`, status 0, `error_code` 1212) foi classificada como `transport`. O 401 com token inválido em `GET /cart` foi classificado como `script`. O status 503 foi classificado como `app` |
| — | Não alterar thresholds para mascarar falhas | SLOs constantes (`Object.freeze`), sem variável de ambiente | todas | Sim. Os mesmos SLOs em todas as execuções, com as violações reportadas |
| — | Executar a API localmente | `api/` (código original + `npm install`) | todas | Sim |
| — | Smoke primeiro, depois a carga | — | smoke às 18:01 e 18:08; cargas das 18:58 às 19:10 | Sim |
| — | Pelo menos 2 endpoints violando SLOs | — | média e alta | Sim. Foram 4 endpoints (seção 6) |
| — | Confirmar com novas execuções | — | média e alta | Sim. `POST /orders` e `GET /orders` violaram nas duas |
| — | Web dashboard HTML (`K6_WEB_DASHBOARD` + `K6_WEB_DASHBOARD_EXPORT`) | `scripts/run.sh`, `run.ps1` e `run-docker.sh` | todas | Sim. Há um `dashboard.html` em cada pasta, e uma cópia em `entrega/` |
| — | Métricas brutas, resumo JSON e logs | `--out json`, `handleSummary` e `tee` | todas | Sim. `raw-metrics.json.gz`, `summary.json` e `k6-output.log` |
| — | Documento de evidências | `EVIDENCIAS.md` + `entrega/RELATORIO-PROBLEMA-PERFORMANCE.pdf` | — | Sim |
| — | README com os 13 requisitos e instruções | `README.md` | — | Sim |
| — | Execução via CLI local | `scripts/run.sh` (bash) e `run.ps1` (PowerShell) | `run.sh` em todas as execuções | Sim para `run.sh`. O `run.ps1` não foi executado |
| — | Execução via Docker Compose | `docker-compose.yml`, `docker/api.Dockerfile` e `scripts/run-docker.sh` | — | **Não executado**. Está disponível, mas não foi usado nas evidências |
