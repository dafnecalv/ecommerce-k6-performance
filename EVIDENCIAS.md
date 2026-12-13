# Documento de Evidências — Testes de Performance (Grafana k6)

**API alvo:** E-commerce Performance Lab API ([tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api), commit `2aa7a15`)
**Data das execuções:** 12/12/2026, entre 18:14 e 18:32 (horário de Brasília)
**Artefatos:** `test/k6/results/<execução>/`

Todos os números deste documento foram copiados dos artefatos das execuções (`endpoint-report.md`, `summary.json`, `raw-metrics.json.gz`, `k6-output.log` e `api-server.log`). Nada foi estimado ou inventado.

---

## 1. Metodologia

1. **Análise da API.** Foram lidos o README, `src/app.js` (rotas e contratos), o OpenAPI (`/api-docs/openapi.json`) e `tests/api.test.js`. Também foram identificados os mecanismos de degradação de `src/utils/performance.js`. Eles são acionados pela taxa global de requisições no último 1 segundo (`requestRateMonitor.js`):

   | Endpoint | Perfil | Comportamento no código |
   |---|---|---|
   | `GET /products` | `gradual-latency` | atraso de 50 ms (≤30 req/s), 200 ms (≤60), 800 ms (≤100) e 2500 ms (>100) |
   | `GET /search/products` | `abrupt-latency` | atraso de 50 ms (≤60 req/s) e 2000 ms (>60) |
   | `GET /orders` | `gradual-errors` | 503 com probabilidade de 0% (≤30 req/s), 15% (≤60), 30% (≤100) e 80% (>100) |
   | `POST /orders` | `abrupt-errors` | 503 com probabilidade de 0% (≤10 req/s) e 90% (>10) |

   Os demais endpoints não têm atraso artificial.

2. **Preparação dos dados.** O dataset `search-terms.json` foi montado e **validado contra a API**: todas as 15 linhas retornam resultado. Na primeira versão, a linha `busca-01` (`notebook` + `Electronics` com faixa de 50 a 1500) retornava 0 itens. A faixa foi corrigida para 40 a 2000, que retorna 67 itens.

3. **Smoke test primeiro.** As três primeiras execuções do smoke falharam por **problemas do script**, que foram corrigidos antes da carga:
   - `TypeError: Cannot assign to property kind of a host object`. O `http-client.js` tentava escrever na `Response` do k6, que é imutável. A correção foi passar a devolver um objeto invólucro.
   - `setup()` falhou com "Nenhum produto com estoque suficiente". O invólucro repassava `json(undefined)` ao k6, que devolve `undefined`. A correção foi chamar `res.json()` sem argumento.

   Depois das correções, o smoke passou com 100% dos checks e todos os thresholds atendidos (`smoke-01`).

4. **Ajuste da jornada.** Na primeira execução de carga (descartada e não usada como evidência), `GET /orders` só era chamado após um pedido criado com sucesso, o que gerou só 23 amostras. A jornada passou a consultar o histórico ("Meus pedidos") também após uma falha, que é o comportamento realista. **Nenhum threshold foi alterado.**

5. **Carga.** Foram feitas duas execuções do perfil `media`, para confirmar a repetibilidade, e uma do perfil `alta`. A API foi **reiniciada antes de cada execução**, para partir do mesmo estado de seed. Também houve duas execuções curtas do perfil `baixa` (só modelo fechado e só modelo aberto), para comprovar a configuração dos modelos e servir de controle.

6. **Análise.** Foram analisadas as métricas por endpoint (`handleSummary`), a linha do tempo de req/s × latência × erros por janela de 15 s (`scripts/timeline.py` sobre `raw-metrics.json.gz`) e a correlação com o log da API (503 registrados no `api-server.log`).

## 2. Ambiente

| Item | Valor |
|---|---|
| SO / hardware | Linux x86_64, 2 vCPUs, 8 GB RAM (container de nuvem) |
| Node.js | v22.23.5 |
| k6 | v1.4.2 (`commit/5b725e8a6a, go1.25.4, linux/amd64`) |
| Topologia | API e k6 **na mesma máquina** (`http://localhost:3000`) |
| Dependências da API | **substitutos mínimos** de `express`, `jsonwebtoken`, `bcryptjs` e `swagger-ui-express` (ver abaixo) |

> **Limitação importante, declarada de forma explícita.**
>
> Neste ambiente não havia acesso ao registro do npm, então `npm install` falhou. Também não havia daemon Docker. Para executar a API **sem alterar o código dela**, as quatro dependências foram trocadas por implementações mínimas (`docs/ambiente-sem-npm/shims`), carregadas com `NODE_PATH`.
>
> Os mecanismos que geram as violações estão inteiros no código original: `applyProfile`, `requestRateMonitor` e os atrasos e erros por faixa de req/s. Já a latência de `POST /auth/register` e `POST /auth/login` depende do custo do bcrypt. Ela pode ser diferente com o `bcryptjs` real, porque o substituto usa PBKDF2 com custo aproximado.
>
> Como gerador de carga e API dividiram 2 vCPUs, os tempos absolutos podem variar em outra máquina. Recomenda-se reexecutar com `npm install` real, conforme o `README.md`.

## 3. Configuração da carga

| Execução | Perfil | Cenários (executor) | Configuração | Duração |
|---|---|---|---|---|
| `smoke-01` | smoke | `smoke` (per-vu-iterations) | 1 VU × 2 iterações (cadastro + navegação + compra) | 44 s |
| `config-baixa-closed` | baixa, `MODEL=closed` | `compra_fechado`, `cadastro_fechado` (ramping-vus) | 5 VUs e 1 VU; stages 10s/20s/10s | 40 s |
| `config-baixa-open` | baixa, `MODEL=open` | `navegacao_aberto` (constant-arrival-rate) | 2 it/s; 5 a 30 VUs | 40 s |
| `load-media-01` e `load-media-02` | media, `MODEL=both` | os 3 cenários | compra 0→20→20→0 VUs; cadastro 0→3→3→0 VUs; stages 30s/1m/30s; navegação 6 it/s (20 a 100 VUs) | 2 min |
| `load-alta-01` | alta, `MODEL=both` | os 3 cenários | compra 0→40→40→0 VUs; cadastro 0→5→5→0 VUs; stages 30s/2m/30s; navegação 12 it/s (40 a 200 VUs) | 3 min |

O think time foi de 1 a 3 s (aleatório) entre as etapas, só no modelo fechado.

Os SLOs foram os mesmos em **todas** as execuções e são constantes em `config/thresholds.js`:

- `http_req_duration{endpoint:X}` com `avg<=400`;
- `app_errors{endpoint:X}` com `rate<=0.01`.

## 4. Exemplos de requisições válidas

Capturados na API local:

```text
$ curl -s -X POST http://localhost:3000/auth/register -H 'Content-Type: application/json' \
    -d '{"name":"Ana Silva (k6 VU 1)","email":"k6.exemplo.vu1.it0@k6.perf.local","password":"Perf@123456"}'
{"user":{"id":101,"name":"Ana Silva (k6 VU 1)","email":"k6.exemplo.vu1.it0@k6.perf.local"}}

$ curl -s -X POST http://localhost:3000/auth/login -H 'Content-Type: application/json' \
    -d '{"email":"k6.exemplo.vu1.it0@k6.perf.local","password":"Perf@123456"}'
{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEwMSwiaWF0IjoxNzk3MTExMDgzLCJleHAiOjE3OTcxMzk4ODN9.E71nqvq0…", "user":{…}}

$ curl -s 'http://localhost:3000/search/products?q=keyboard&category=Gaming&minPrice=100&maxPrice=2500&page=1&limit=2'
{"items":[{"id":4,"name":"Gaming Keyboard 1","description":"Produto de qualidade da categoria Gaming","categoryId":4,"price":162.19,"stock":23,…},{"id":54,…}], …}

$ curl -s http://localhost:3000/products/4/stock
{"productId":4,"stock":23}

$ curl -s -X POST http://localhost:3000/cart/items -H "Authorization: Bearer $TK" -H 'Content-Type: application/json' -d '{"productId":4,"quantity":1}'
{"items":[{"productId":4,"quantity":1}]}

$ curl -s -X POST http://localhost:3000/orders -H "Authorization: Bearer $TK"
{"id":2,"userId":101,"items":[{"productId":4,"name":"Gaming Keyboard 1","quantity":1,"unitPrice":162.19}],"total":162.19,"status":"PENDING","createdAt":"2026-12-12T21:31:23.956Z"}

$ curl -s 'http://localhost:3000/orders?status=PENDING' -H "Authorization: Bearer $TK"
{"items":[{"id":2,"userId":101,…,"status":"PENDING",…}]}
```

Exemplo de **erro da aplicação** registrado pelo k6 durante a carga (`load-alta-01/k6-output.log`):

```text
level=warning msg="{\"kind\":\"app\",\"endpoint\":\"POST /orders\",\"method\":\"POST\",\"url\":\"http://localhost:3000/orders\",\"status\":503,
\"error_code\":1503,\"vu\":41,\"body\":\"{\\\"error\\\":\\\"Falha temporária ao processar a solicitação\\\"}\"}"
```

O mesmo erro aparece no log da API (`load-alta-01/api-server.log`):

```text
[2026-12-12T21:23:33.638Z] Error: Falha temporária ao processar a solicitação
```

## 5. Resultados

### 5.1 Visão geral das execuções

| Execução | Exit code | Requisições | req/s (média) | Duração média HTTP | p95 HTTP | VUs máx | dropped_iterations | checks | http_req_failed | script_errors | transport_errors |
|---|:-:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `smoke-01` | 0 | 47 | 1,04 | 15,5 ms | 51,8 ms | 1 | – | 100% | 0% | 0% | 0% |
| `config-baixa-closed` | 0 | 186 | 4,05 | 14,2 ms | 51,6 ms | 6 | – | 100% | 0% | 0% | 0% |
| `config-baixa-open` | 0 | 413 | 10,25 | 20,7 ms | 51,6 ms | 5 | 0 | 100% | 0% | 0% | 0% |
| `load-media-01` | **99** | 5.376 | 41,43 | 39,7 ms | 201,0 ms | 43 | 0 | 96,29% | 2,92% | 0% | 0% |
| `load-media-02` | **99** | 5.398 | 42,45 | 41,5 ms | 200,9 ms | 43 | 0 | 96,03% | 3,13% | 0% | 0% |
| `load-alta-01` | **99** | 15.722 | 84,21 | 473,3 ms | 2001,6 ms | 94 | **9** | 95,06% | 3,89% | 0% | 0% |

O exit code 99 indica thresholds violados.

Em **todas** as execuções, `script_errors` e `transport_errors` ficaram em 0%. Todas as falhas observadas foram classificadas como **erro da aplicação** (HTTP 503).

A contagem bate com o log da API:

| Execução | 503 registrados pela API | 503 contados pelo k6 (`POST /orders` + `GET /orders`) |
|---|---:|---:|
| `load-media-01` | 157 | 141 + 16 = 157 |
| `load-media-02` | 169 | 141 + 28 = 169 |
| `load-alta-01` | 612 | 417 + 195 = 612 |

### 5.2 Smoke (`smoke-01`): todos os SLOs atendidos

Todos os 15 endpoints exercitados ficaram com média ≤ 53 ms e 0% de erros. O cadastro, o login, o carrinho, o pedido e a consulta do pedido funcionaram de ponta a ponta. Foram 3 usuários cadastrados, 2 itens no carrinho e 2 pedidos criados.

### 5.3 Carga média: `load-media-01` (confirmada por `load-media-02`)

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|:-:|:-:|
| `POST /auth/register` | 88 | 4,7 | 6,1 | 12,3 | 0,00% | OK | OK |
| `POST /auth/login` | 89 | 4,6 | 6,3 | 8,5 | 0,00% | OK | OK |
| `GET /categories` | 722 | 0,6 | 0,8 | 7,3 | 0,00% | OK | OK |
| `GET /products` | 724 | 199,2 | 201,6 | 800,7 | 0,00% | OK | OK |
| `GET /products/:id` | 880 | 0,4 | 0,7 | 5,3 | 0,00% | OK | OK |
| `GET /search/products` | 880 | 57,7 | 52,0 | 2001,3 | 0,00% | OK | OK |
| `POST /cart/items` | 159 | 0,4 | 0,9 | 2,0 | 0,00% | OK | OK |
| **`POST /orders`** | 159 | 50,9 | 51,8 | 53,2 | **88,68% (141)** | OK | **VIOLA** |
| **`GET /orders`** | 159 | 50,8 | 51,6 | 52,4 | **10,06% (16)** | OK | **VIOLA** |
| `GET /orders/:id` | 18 | 0,5 | 0,7 | 0,8 | 0,00% | OK | OK |

A tabela completa, com os 16 endpoints, está em `test/k6/results/load-media-01/endpoint-report.md`.

**Confirmação em `load-media-02`:**
- `POST /orders`: 87,58% de erros (141 de 161), viola;
- `GET /orders`: 17,39% de erros (28 de 161), viola;
- `GET /products`: média de 203,1 ms, OK;
- `GET /search/products`: média de 66,4 ms, OK.

Os mesmos dois thresholds foram violados.

### 5.4 Carga alta (`load-alta-01`)

| Endpoint | Reqs | Média (ms) | p95 (ms) | Máx (ms) | Erros app | SLO média | SLO erros |
|---|---:|---:|---:|---:|---:|:-:|:-:|
| **`GET /products`** | 2.155 | **1176,6** | 2500,9 | 2506,0 | 0,00% | **VIOLA** | OK |
| **`GET /search/products`** | 2.606 | **1862,4** | 2001,8 | 2036,3 | 0,00% | **VIOLA** | OK |
| **`POST /orders`** | 454 | 51,0 | 51,8 | 62,5 | **91,85% (417)** | OK | **VIOLA** |
| **`GET /orders`** | 454 | 50,8 | 51,6 | 55,7 | **42,95% (195)** | OK | **VIOLA** |
| `GET /products/:id` | 2.606 | 0,4 | 0,7 | 10,0 | 0,00% | OK | OK |
| `POST /cart/items` | 454 | 0,4 | 0,7 | 2,9 | 0,00% | OK | OK |
| `POST /auth/register` | 227 | 4,9 | 7,6 | 16,0 | 0,00% | OK | OK |

Também foi violado `dropped_iterations` (`count==0`), com **9** iterações do modelo aberto não iniciadas.

Thresholds violados nesta execução, conforme a saída do k6:

```text
✗ app_errors{endpoint:order_create}: rate<=0.01
✗ app_errors{endpoint:orders_list}: rate<=0.01
✗ dropped_iterations: count==0
✗ http_req_duration{endpoint:products_list}: avg<=400
✗ http_req_duration{endpoint:products_search}: avg<=400
```

### 5.5 Linha do tempo: carga × degradação

Gerada a partir das métricas brutas (`timeline.md` de cada execução), em janelas de 15 s.

**`load-media-01`**

| Janela (s) | req/s | `GET /products` média (ms) | `GET /search/products` média (ms) | `POST /orders` erros | `GET /orders` erros |
|---|---:|---:|---:|---:|---:|
| 0–15 | 35,1 | 173 | 51 | 75% (3/4) | 0% (0/2) |
| 30–45 | 47,9 | 207 | 51 | 88% (22/25) | 0% (0/21) |
| 60–75 | 47,4 | 201 | 51 | 86% (19/22) | 12% (3/26) |
| 90–105 | 46,5 | 207 | 86 | 88% (22/25) | 7% (2/27) |
| 105–120 | 38,5 | 196 | 51 | 92% (11/12) | 27% (4/15) |

**`load-alta-01`**

| Janela (s) | req/s | `GET /products` média (ms) | `GET /search/products` média (ms) | `POST /orders` erros | `GET /orders` erros |
|---|---:|---:|---:|---:|---:|
| 0–15 | 65,4 | 620 | 1319 | 80% (4/5) | 50% (1/2) |
| 15–30 | 84,7 | 801 | 2001 | 85% (23/27) | 16% (4/25) |
| 45–60 | 91,3 | 1410 | 1797 | 91% (39/43) | 48% (22/46) |
| 90–105 | 90,0 | 1375 | 1966 | 98% (41/42) | 55% (26/47) |
| 150–165 | 88,3 | 1363 | 1790 | 98% (41/42) | 33% (14/43) |

As tabelas completas estão em `test/k6/results/load-*/timeline.md`.

### 5.6 Controle: carga baixa sem violações

Em `config-baixa-closed` (4,05 req/s) e `config-baixa-open` (10,25 req/s), todos os thresholds foram atendidos. `POST /orders` não teve erros, porque a taxa ficou abaixo de 10 req/s na maior parte do tempo.

Isso mostra duas coisas:

- as violações das execuções `media` e `alta` dependem da carga;
- as violações não vêm de defeito do script.

### 5.7 Verificação da classificação de erros

Como nenhuma falha de transporte nem erro de script ocorreu nas cargas, a classificação foi verificada à parte com `tests/error-classification.check.js` (`results/verificacao-classificacao-erros/`). Os 3 checks passaram:

- conexão recusada (`127.0.0.1:3999`): `status 0`, `error_code 1212`, classificada como **transport**;
- token inválido em `GET /cart` (esperado 200, recebido 401): classificado como **script**;
- `classify({status:503}, [201])`: classificado como **app**.

### 5.8 Web dashboard

O relatório HTML nativo foi exportado em todas as execuções (`dashboard.html`, cerca de 170 a 180 KB cada, autocontido). Há uma captura do dashboard de `load-alta-01` em `test/k6/results/load-alta-01/dashboard-print.png`.

## 6. Endpoints problemáticos

| # | Endpoint | SLO violado | Evidência | Causa no código da API |
|---|---|---|---|---|
| 1 | **`POST /orders`** | erros ≤ 1% | 88,68% / 87,58% (media) e 91,85% (alta) | `abrupt-errors`: 90% de chance de 503 quando a taxa passa de 10 req/s |
| 2 | **`GET /orders`** | erros ≤ 1% | 10,06% / 17,39% (media) e 42,95% (alta) | `gradual-errors`: 15%, 30% e 80% conforme a faixa de req/s |
| 3 | **`GET /search/products`** | média ≤ 400 ms | 1862,4 ms (alta); no perfil media fica em 57,7 ms e 66,4 ms, com picos de 2001 ms | `abrupt-latency`: salta de 50 ms para 2000 ms acima de 60 req/s |
| 4 | **`GET /products`** | média ≤ 400 ms | 1176,6 ms (alta); no perfil media fica em 199,2 ms e 203,1 ms, com máx de 800 ms | `gradual-latency`: 200 ms (31 a 60 req/s), 800 ms (61 a 100) e 2500 ms (>100) |

**Observações da análise:**

- `POST /orders` tem **tempo bom** (média de cerca de 51 ms) e **disponibilidade péssima**. É o caso clássico em que olhar só a latência esconde o problema. A taxa observada (cerca de 88 a 92%) é coerente com a probabilidade de 90% definida no código.
- Em `GET /orders`, a taxa de erro no perfil `alta` (42,95%) ficou acima dos 30% esperados para a faixa de 61 a 100 req/s. A média do k6 é calculada por janela de 15 s, enquanto a API mede o último 1 s. **Hipótese não comprovada:** picos de mais de 100 req/s dentro de um segundo acionam a faixa de 80%.
- `GET /search/products` mostra a diferença entre degradação **abrupta** e **gradual**:
  - no perfil media, a média ficou abaixo do SLO, mas o máximo já foi de 2001 ms (picos acima de 60 req/s);
  - no perfil alta, a média saltou para cerca de 1,9 s.
  - `GET /products` degradou de forma progressiva (cerca de 200 ms → 600 a 1400 ms).
- Os 9 `dropped_iterations` do perfil alto mostram o efeito da lentidão no modelo aberto. As iterações de navegação passam a durar cerca de 3 s (products + search), e o k6 precisou alocar mais VUs (até 94 no total) do que os pré-alocados.
- A proteção de estoque funcionou: `stock_guard_skips = 0` e nenhum 409 "Estoque insuficiente". Também não houve 409 de e-mail duplicado (`script_errors = 0%`) nem carrinho compartilhado. Cada VU usou o próprio usuário: 88 a 227 usuários cadastrados por execução.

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

1. A suíte cumpre os 13 requisitos e foi executada de verdade: smoke, controle de baixa carga, duas cargas médias e uma alta.
2. **Pelo menos dois endpoints violam os SLOs de forma reproduzível.** `POST /orders` e `GET /orders` violaram o SLO de erros nas três execuções de carga. Com carga alta, `GET /products` e `GET /search/products` também violam o SLO de média de 400 ms.
3. As falhas são **da aplicação**, não do script:
   - `script_errors` e `transport_errors` ficaram em 0%;
   - a contagem de 503 confere 1:1 com o log da API;
   - a carga baixa passa em todos os thresholds;
   - os thresholds não foram alterados.
4. Recomendações para a API:
   - tratar o caminho de criação de pedido, que tem 90% de falha acima de 10 req/s;
   - aplicar retry ou idempotência no cliente para `POST /orders`;
   - usar cache ou índices na busca e na listagem, que filtram 5000 produtos em memória a cada chamada;
   - acompanhar p95 e taxa de erro, além da média.
5. **Limitação:** as evidências foram geradas com substitutos das dependências e com gerador de carga e API na mesma máquina (seção 2). Para a entrega final, recomenda-se reexecutar com `npm install` real (README, seção 3).

---

## 9. Matriz de rastreabilidade do enunciado

Legenda:

- **Implementado:** onde está no código.
- **Executado:** em quais execuções rodou.
- **Comprovado:** a evidência que demonstra o item.

| # | Item do enunciado | Implementado | Executado | Comprovado |
|---|---|---|---|---|
| R1 | Ramp-up e ramp-down com stages | `config/scenarios.js` → `rampStages()` | `load-media-*`, `load-alta-01`, `config-baixa-closed` | Sim. `k6-output.log`: "Up to 20 looping VUs for 2m0s over 3 stages"; gráfico de VUs em `dashboard.html` |
| R2 | Think time com sleep no modelo fechado | `utils/think-time.js` → `thinkTime()` | todas | Sim. Duração das jornadas fechadas (`journey_duration` média de 7,5 s no smoke e 9,5 s em baixa-closed) × aberta (106 ms em baixa-open, sem sleep) |
| R3 | Checks de status e conteúdo | `services/*.service.js` | todas | Sim. `checks` = 100% no smoke e controle; 95 a 96% sob carga (falhas = respostas 503) |
| R4 | Thresholds por endpoint (avg ≤ 400 ms e erros ≤ 1%) | `config/thresholds.js` → `buildThresholds()` | todas | Sim. Saída "✗ app_errors{endpoint:order_create}" etc.; exit code 99 |
| R5 | Dados únicos para cadastro | `utils/data-generator.js` → `uniqueUser()` | todas | Sim. 88 a 227 cadastros por execução sem nenhum 409 (`script_errors` = 0%) |
| R6 | Reaproveitamento de JWT e IDs | `scenarios/session.js`, `*.journey.js`, `setup.js` → `verifyAfterTest()` | todas | Sim. Checks "auth/me: token pertence ao usuário", "product: id…", "order detail: mesmo id"; teardown: "token do setup ainda válido: true" |
| R7 | Variáveis de ambiente (URL, credenciais, carga) | `config/env.js`, `config/load-profiles.js` | `LOAD_PROFILE`, `MODEL`, `RAMP_*` e `ADMIN_PASSWORD` variaram entre execuções | Sim. Execuções baixa, media e alta; `ADMIN_PASSWORD=errada` encerrou com código 107 no setup |
| R8 | Data Driven com SharedArray e JSON externo | `data/search-terms.json`, `data/dataset.js` | todas | Sim. Log do setup: "dataset=15 linhas"; tag `dataset_row` nos checks de busca |
| R9 | setup para autenticação e preparação | `setup/setup.js` → `prepareTestData()` | todas | Sim. Log "[setup] … pool=240 produtos"; abortou corretamente com credencial errada |
| R10 | Trend, Rate e Counter | `metrics/custom-metrics.js` | todas | Sim. `summary.json`: `app_errors`, `script_errors`, `transport_errors`, `orders_created`, `journey_duration` etc. |
| R11 | Modelo fechado (ramping-vus) | `config/scenarios.js` (`compra_fechado`, `cadastro_fechado`) | `load-*`, `config-baixa-closed` | Sim |
| R12 | Modelo aberto (constant-arrival-rate) | `config/scenarios.js` (`navegacao_aberto`) | `load-*`, `config-baixa-open` | Sim. "6.00 iterations/s"; `dropped_iterations` = 0 (media) e 9 (alta) |
| R13 | Modularização | `config/`, `services/`, `scenarios/`, `metrics/`, `utils/`, `data/`, `setup/`, `tests/` | todas | Sim (estrutura do repositório) |
| — | Jornadas de cadastro, autenticação, produtos, busca, carrinho e pedidos | `scenarios/*.journey.js` | todas | Sim. Tabelas por endpoint (16 endpoints exercitados) |
| — | Sem carrinho compartilhado, sem esgotar estoque e sem cadastros duplicados | `session.js`, `chooseProduct()`, `uniqueUser()` | todas | Sim. `stock_guard_skips` = 0, nenhum 409, `script_errors` = 0% |
| — | Smoke test | `tests/smoke.test.js` | `smoke-01`, `smoke-posix-runner` | Sim. Exit code 0, 100% checks |
| — | Cenários de carga configuráveis | `config/load-profiles.js` + variáveis de ambiente | baixa (closed/open), media ×2, alta | Sim |
| — | Tags estáveis por endpoint | `config/endpoints.js` + `http-client.js` | todas | Sim. Tags `endpoint` e `name` em `raw-metrics.json.gz` |
| — | Monitorar dropped_iterations | `thresholds.js` + `summary.js` | modelo aberto | Sim. 0 e 9 |
| — | Erros da aplicação × script × transporte | `http-client.js` → `classify()` | todas + `verificacao-classificacao-erros` | Sim. App comprovado nas cargas (503 = log da API); script e transporte comprovados na verificação dedicada (não ocorreram nas cargas) |
| — | Não alterar thresholds para mascarar falhas | SLOs constantes (`Object.freeze`), sem variável de ambiente | todas | Sim. Os mesmos SLOs em todas as execuções; violações reportadas |
| — | Executar a API localmente | `api/` (código original) | todas | **Parcial.** Executada localmente com o código original, mas com substitutos das 4 dependências (seção 2) |
| — | Smoke primeiro, corrigir o script e depois a carga | — | sim | Sim. Dois bugs do script corrigidos (seção 1, item 3) |
| — | Pelo menos 2 endpoints violando SLOs | — | `load-media-01/02`, `load-alta-01` | Sim. 4 endpoints (seção 6) |
| — | Confirmar com novas execuções | — | `load-media-02` | Sim. Mesmos thresholds violados |
| — | Web dashboard HTML (`K6_WEB_DASHBOARD` e `K6_WEB_DASHBOARD_EXPORT`) | `scripts/run.sh`, `run.ps1`, `run-docker.sh` | todas | Sim. `dashboard.html` em cada pasta de resultados |
| — | Métricas brutas, resumo JSON e logs | `--out json`, `handleSummary`, `tee` | todas | Sim. `raw-metrics.json.gz`, `summary.json`, `k6-output.log`, `api-server.log` |
| — | Documento de evidências | `EVIDENCIAS.md` | — | Sim |
| — | README com os 13 requisitos e instruções | `README.md` | — | Sim |
| — | Execução via CLI local | `scripts/run.sh` (bash), `run.ps1` (PowerShell) | `run.sh` em todas as execuções | Sim para `run.sh`. **`run.ps1` não foi executado** (sem Windows neste ambiente) |
| — | Execução via Docker Compose | `docker-compose.yml`, `docker/api.Dockerfile`, `scripts/run-docker.sh` | `run-docker.sh` executado com `sh`, sem Docker (`smoke-posix-runner`) | **Não comprovado.** O Compose não foi executado (sem daemon Docker no ambiente) |
