# Relatório de problema de performance — E-commerce Performance Lab API

**Autora:** Dafne Rodrigues Cavalcante  
**Ferramenta:** Grafana k6 v2.4.0 (Node.js v22.21.0 na API)  
**Repositório:** https://github.com/dafnecalv/ecommerce-k6-performance  
**Execução analisada:** `load-20261213-190723`, carga alta, em 13/12/2026 às 19:07. Os artefatos estão em `test/k6/results/load-20261213-190723/`.  
**Web dashboard dessa execução:** [`dashboard-carga-alta.html`](dashboard-carga-alta.html)

---

## 1. Resumo

Os SLOs do teste valem para cada endpoint:

- duração média de no máximo 400 ms;
- taxa de erros da aplicação de no máximo 1%.

Sob carga, com média de cerca de 83 req/s, dois endpoints falham de forma grave:

| Endpoint | SLO violado | Esperado | Medido | Quanto excede |
|---|---|---|---|---|
| **`POST /orders`** (finalizar pedido) | taxa de erros | ≤ 1% | **92,13%**: 410 de 445 requisições retornaram HTTP 503 | cerca de 92 vezes o limite |
| **`GET /search/products`** (busca) | duração média | ≤ 400 ms | **1899,1 ms**, com p95 de 2016,7 ms | cerca de 4,7 vezes o limite |

Na mesma execução, também violaram os SLOs:

- `GET /orders`: 42,02% de erros;
- `GET /products`: média de 1174,2 ms.

O relatório se concentra nos dois casos da tabela, porque são os mais graves de cada tipo.

O problema **não é do script de teste**:

- os erros do script ficaram em 0%;
- as falhas de transporte ficaram em 0%;
- com carga baixa, todos os SLOs são atendidos;
- todos os erros são HTTP 503 com a mensagem da própria API.

## 2. Como o problema foi encontrado

A API foi executada localmente, com o código original e as dependências instaladas por `npm install`. Para o teste, ela foi reiniciada e, em seguida, rodou este comando:

```bash
LOAD_PROFILE=alta MODEL=both ./test/k6/scripts/run.sh load
```

Com `MODEL=both`, os modelos fechado e aberto rodam ao mesmo tempo:

| Cenário | Executor | Carga |
|---|---|---|
| `compra_fechado` (jornada de compra) | `ramping-vus` | 0 → 40 → 40 → 0 VUs; stages de 30s/2m/30s; think time de 1 a 3 s |
| `cadastro_fechado` (jornada de cadastro) | `ramping-vus` | 0 → 5 → 5 → 0 VUs |
| `navegacao_aberto` (jornada de navegação) | `constant-arrival-rate` | 12 iterações/s por 3 min |

O resultado foi de 15.637 requisições, com média de 83,48 req/s e pico de cerca de 91 req/s. O k6 terminou com **exit code 99**, que indica thresholds violados.

![Saída do k6 com thresholds violados](prints/01-k6-resumo-carga-alta.png)

*Print 1. Resumo por endpoint gerado pelo `handleSummary` da suíte. As linhas marcadas como **VIOLA** e os thresholds marcados com ✗ são os problemas encontrados.*

## 3. As requisições realizadas

### 3.1 `POST /orders`

Na jornada de compra, cada VU segue estes passos:

1. Usa o **próprio usuário**. Ele é cadastrado e autenticado uma vez, e o token JWT é reaproveitado nas iterações seguintes.
2. Adiciona ao carrinho 1 unidade de um produto que tem estoque.
3. Finaliza o pedido.

Código do teste (`test/k6/services/order.service.js`):

```js
export function createOrder(token, expectedProductId) {
  const res = request('POST', EP.ORDER_CREATE, '/orders', { token, expected: [201] });
  const body = json(res) || {};
  check(res, {
    'order create: status 201': (r) => r.status === 201,
    'order create: PENDING com total > 0': () => res.ok && body.status === 'PENDING' && body.total > 0,
    'order create: contém o produto do carrinho': () => res.ok
      && (body.items || []).some((i) => i.productId === expectedProductId),
  }, { endpoint: EP.ORDER_CREATE.tag });
  ...
}
```

Requisição HTTP equivalente:

```http
POST http://localhost:3000/orders
Authorization: Bearer <token JWT do usuário da VU>
Accept: application/json
```

Antes dela, o carrinho foi preenchido com `POST /cart/items`, enviando `{"productId": <id obtido na busca>, "quantity": 1}`.

- **Resposta esperada:** `201 Created`, com o pedido `PENDING`.
- **Resposta obtida sob carga:** `503 Service Unavailable`, com o corpo `{"error":"Falha temporária ao processar a solicitação"}`.

### 3.2 `GET /search/products`

Os termos de busca vêm do arquivo de dados `test/k6/data/search-terms.json`, carregado com `SharedArray`. Exemplo de requisição:

```http
GET http://localhost:3000/search/products?q=keyboard&category=Gaming&minPrice=100&maxPrice=2500&page=1&limit=10
```

Código do teste (`test/k6/services/catalog.service.js`):

```js
const res = request('GET', EP.SEARCH, '/search/products', { query });
check(res, {
  'search: status 200': (r) => r.status === 200,
  'search: total mínimo do dataset': () => res.ok && body.total >= (row.expectedMinTotal || 0),
  'search: itens contêm o termo': () => res.ok && (body.items || []).every(
    (p) => `${p.name} ${p.description}`.toLowerCase().includes(term)),
}, { endpoint: EP.SEARCH.tag, dataset_row: row.id });
```

A resposta continua correta (200, com os itens certos), mas **demora cerca de 2 s**.

### 3.3 Como cada erro é classificado

Toda requisição passa por `test/k6/utils/http-client.js`, que separa os erros em três tipos:

```js
export function classify(res, expected) {
  if (!res || res.status === 0) return 'transport';    // sem resposta HTTP
  if (res.status >= 500) return 'app';                 // erro da aplicação → SLO de 1%
  if (!expected.includes(res.status)) return 'script'; // 4xx inesperado → problema do teste
  return 'ok';
}
```

Os thresholds são definidos por endpoint, com valores fixos (`test/k6/config/thresholds.js`):

```js
thresholds[`http_req_duration{endpoint:${ep.tag}}`] = [`avg<=${SLO.AVG_DURATION_MS}`];   // 400 ms
thresholds[`app_errors{endpoint:${ep.tag}}`]        = [`rate<=${SLO.MAX_APP_ERROR_RATE}`]; // 1%
```

## 4. Métricas acima do esperado

| Endpoint | Reqs | Média | p95 | Máx | Erros da aplicação | Erros script | Transporte |
|---|---:|---:|---:|---:|---:|---:|---:|
| **`POST /orders`** | 445 | 55,9 ms | 78,2 ms | 99,5 ms | **92,13%** | 0% | 0% |
| **`GET /search/products`** | 2.597 | **1899,1 ms** | 2016,7 ms | 2060,4 ms | 0% | 0% | 0% |
| `GET /orders` | 445 | 55,2 ms | 77,2 ms | 107,4 ms | **42,02%** | 0% | 0% |
| `GET /products` | 2.155 | **1174,2 ms** | 2501,9 ms | 2544,5 ms | 0% | 0% | 0% |
| `GET /products/:id` (comparação) | 2.597 | 1,1 ms | 2,2 ms | 43,8 ms | 0% | 0% | 0% |
| `POST /cart/items` (comparação) | 445 | 1,3 ms | 2,0 ms | 43,3 ms | 0% | 0% | 0% |

Duas observações sobre a tabela:

- **`POST /orders` é rápido, mas falha.** A média de 56 ms passaria no SLO de tempo, então olhar só a latência esconderia o problema. Dos 445 pedidos tentados, só **35** foram criados.
- **A lentidão da busca é do próprio endpoint.** Na mesma carga, `GET /products/:id` responde em cerca de 1 ms. Ou seja, não é uma saturação geral do servidor.

### Evolução ao longo do teste

Os dados abaixo saem de `raw-metrics.json.gz`, em janelas de 15 s:

| Janela | req/s | `GET /search/products` média | `POST /orders` erros |
|---|---:|---:|---:|
| 0–15 s | 64,9 | 1437 ms | 100% (5/5) |
| 15–30 s | 84,9 | 2004 ms | 100% (26/26) |
| 45–60 s | 88,7 | 1939 ms | 89% (39/44) |
| 90–105 s | 90,7 | 1852 ms | 95% (41/43) |
| 150–165 s | 88,4 | 1884 ms | 93% (40/43) |

O problema aparece **assim que a vazão sobe** e continua durante todo o patamar de carga.

![Web dashboard do k6](prints/04-dashboard-carga-alta.png)

*Print 2. Web dashboard nativo do k6, exportado com `K6_WEB_DASHBOARD_EXPORT`. Nele aparecem:*

- *taxa de requisições entre 80 e 90/s;*
- *p95 de cerca de 2 s;*
- *requisições com falha em cerca de 4% do total.*

*O HTML completo está em `dashboard-carga-alta.html`.*

## 5. Erros registrados durante o teste

Para cada erro, o `http-client.js` da suíte registra no `k6-output.log` o tipo, o endpoint, a URL, o status e o corpo da resposta:

![Logs de erro do k6](prints/03-k6-log-erros-503.png)

*Print 3. Cada falha de `POST /orders` e `GET /orders` foi classificada como `kind: app`, com status 503, `error_code` 1503 e o corpo "Falha temporária ao processar a solicitação", que é a mensagem da própria API.*

## 6. Confirmação em outra execução (carga média)

O mesmo problema em `POST /orders` apareceu na execução de carga média (`load-20261213-190204`, com média de 42,76 req/s):

![Saída do k6 — carga média](prints/02-k6-resumo-carga-media.png)

*Print 4. Na carga média, `POST /orders` teve 86,62% de erros e `GET /orders` teve 17,83%. A busca ainda ficou dentro do SLO na média (58,3 ms), mas já apresentou picos de 2002,8 ms.*

## 7. Causa no código da API

Os dois comportamentos estão em `api/src/utils/performance.js`. A função `applyProfile` decide o atraso e a chance de erro a partir da **taxa global de requisições do último segundo**:

```js
if (profile === 'abrupt-latency') delay = rate <= 60 ? 50 : 2000;
...
if (profile === 'abrupt-errors') { delay = 50; errorChance = rate <= 10 ? 0 : .90; }
...
if (Math.random() < errorChance) { const error = new Error('Falha temporária ao processar a solicitação'); error.status = 503; throw error; }
```

As rotas aplicam esses perfis em `api/src/app.js`:

```js
app.get('/search/products', async (req,res,next) => { try { await applyProfile('abrupt-latency'); ... } ... });  // linha 45
app.post('/orders', auth, async (req,res,next) => { try { await applyProfile('abrupt-errors'); ... } ... });   // linha 51
```

Isso explica o que foi medido:

- **`POST /orders`:** acima de **10 req/s** na API, somando todos os endpoints, 90% dos pedidos falham. O teste mediu 92,13%, coerente com essa probabilidade.
- **`GET /search/products`:** acima de **60 req/s**, cada busca leva 2000 ms. O teste mediu média de 1899 ms e p95 de 2017 ms. A média fica um pouco abaixo de 2000 ms porque, no começo do ramp-up, a vazão ainda estava abaixo de 60 req/s.

## 8. Contraprova: com carga baixa, tudo passa

| Execução | req/s | `POST /orders` erros | `GET /search/products` média | Resultado |
|---|---:|---:|---:|---|
| `smoke-20261213-180812` (1 VU) | 0,95 | 0% | 53,4 ms | todos os thresholds atendidos |
| `load-20261213-185814` (baixa, fechado) | 3,68 | 0% (28 pedidos criados) | 54,5 ms | todos os thresholds atendidos |
| `load-20261213-190204` (média) | 42,76 | **86,62%** | 58,3 ms (máx 2002,8 ms) | `POST /orders` e `GET /orders` violam |
| `load-20261213-190723` (alta) | 83,48 | **92,13%** | **1899,1 ms** | 4 endpoints violam |

O mesmo script, com os mesmos thresholds, passa com carga baixa e falha à medida que a vazão aumenta.

## 9. Conclusão

1. **`POST /orders` tem problema de disponibilidade.** Acima de cerca de 10 req/s na API, cerca de 9 em cada 10 tentativas de finalizar a compra recebem HTTP 503.
    - Para um e-commerce, é o endpoint mais crítico, porque é onde a receita acontece.
    - A latência baixa, de cerca de 55 ms, esconde o problema de quem acompanha só o tempo de resposta.
2. **`GET /search/products` tem degradação abrupta de latência.** Acima de 60 req/s, cada busca passa de cerca de 50 ms para cerca de 2 s, 4,7 vezes o SLO de 400 ms.
3. **As evidências confirmam o diagnóstico de forma consistente:**
    - métricas do k6 por endpoint;
    - web dashboard;
    - log com o corpo de cada erro;
    - repetição do problema em duas execuções;
    - contraprova com carga baixa;
    - causa localizada no código da API.
