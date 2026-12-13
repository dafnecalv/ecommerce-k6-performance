# Testes de Performance com Grafana k6 — E-commerce Performance Lab API

Suíte de testes de performance em JavaScript com **Grafana k6**. O alvo é a API de e-commerce disponibilizada pelo professor ([tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api), commit `2aa7a15`). Trabalho acadêmico de pós-graduação.

- O código da API está em `api/` **sem nenhuma alteração**. Lentidões e falhas originais foram mantidas.
- A suíte fica em `test/k6/`.
- As evidências das execuções reais estão em [`EVIDENCIAS.md`](EVIDENCIAS.md) e em `test/k6/results/`.

> **Sobre o ambiente das evidências**
>
> As execuções registradas foram feitas num ambiente Linux sem acesso ao registro do npm. Por isso, as 4 dependências da API (`express`, `jsonwebtoken`, `bcryptjs` e `swagger-ui-express`) foram trocadas por **substitutos mínimos** que ficam fora do código da API (veja [`docs/ambiente-sem-npm/`](docs/ambiente-sem-npm/README.md)). Toda a lógica de lentidão e de falhas (`api/src/utils/performance.js`) é a original.
>
> Para reproduzir com as bibliotecas reais, siga a seção [Instalação](#2-instalação) (`npm install`). Os comportamentos analisados dependem apenas do código original da API: as faixas de req/s que disparam latência ou erro. Por isso, devem se repetir.

---

## 1. Estrutura

```
.
├── api/                          # API do professor (cópia sem alterações)
├── docker/api.Dockerfile         # imagem da API para o Docker Compose
├── docker-compose.yml            # API + k6 em containers
├── EVIDENCIAS.md                 # documento de evidências (resultados reais)
├── docs/ambiente-sem-npm/        # substitutos de dependências usados SÓ no ambiente das evidências
└── test/k6/
    ├── config/
    │   ├── env.js                # variáveis de ambiente (URL, credenciais, intensidade)
    │   ├── load-profiles.js      # perfis baixa | media | alta
    │   ├── scenarios.js          # stages, ramping-vus e constant-arrival-rate
    │   ├── thresholds.js         # SLOs por endpoint
    │   └── endpoints.js          # tags estáveis por endpoint
    ├── data/
    │   ├── search-terms.json     # massa de dados externa (Data Driven)
    │   └── dataset.js            # SharedArray
    ├── metrics/custom-metrics.js # Trend, Rate e Counter
    ├── services/                 # um módulo por domínio da API
    │   ├── auth.service.js  catalog.service.js  cart.service.js  order.service.js
    ├── scenarios/                # jornadas de usuário
    │   ├── session.js  browse.journey.js  onboarding.journey.js  purchase.journey.js
    ├── setup/setup.js            # setup()/teardown(): autenticação e preparação
    ├── utils/
    │   ├── http-client.js        # cliente HTTP: tags, expected status e classificação de erros
    │   ├── data-generator.js     # usuários únicos
    │   ├── think-time.js         # sleep só no modelo fechado
    │   └── summary.js            # handleSummary: JSON + relatório por endpoint
    ├── tests/
    │   ├── smoke.test.js         # smoke test
    │   ├── load.test.js          # carga (modelo fechado e/ou aberto)
    │   └── error-classification.check.js  # verificação pontual da classificação de erros
    ├── scripts/
    │   ├── run.sh                # CLI Linux/macOS/Git Bash
    │   ├── run.ps1               # CLI Windows PowerShell
    │   ├── run-docker.sh         # entrypoint do container k6
    │   └── timeline.py           # análise das métricas brutas por janela de tempo
    └── results/<RUN_ID>/         # artefatos de cada execução
```

## 2. Instalação

### 2.1 API (local)

Pré-requisito: Node.js 18 ou superior.

```bash
cd api
npm install
npm start            # http://localhost:3000  |  Swagger: http://localhost:3000/api-docs
```

> A API guarda tudo em memória. **Reinicie-a antes de cada execução de carga** para partir do mesmo estado inicial: estoque, usuários e pedidos voltam ao seed, e a janela de req/s é zerada.

### 2.2 k6 (local)

Versão usada nas evidências: **k6 v1.4.2**.

| SO | Comando |
|---|---|
| Windows | `winget install k6 --source winget` ou `choco install k6` |
| macOS | `brew install k6` |
| Linux | pacote oficial (veja https://grafana.com/docs/k6/latest/set-up/install-k6/) ou binário das releases do GitHub |

Confira com `k6 version`.

## 3. Execução

### 3.1 CLI local (recomendado)

Com a API rodando, a partir da **raiz do repositório**:

```bash
# Linux / macOS / Git Bash
./test/k6/scripts/run.sh smoke
./test/k6/scripts/run.sh load                                  # perfil "media", modelos fechado + aberto
LOAD_PROFILE=alta ./test/k6/scripts/run.sh load
LOAD_PROFILE=baixa MODEL=closed ./test/k6/scripts/run.sh load
./test/k6/scripts/run.sh load -e PURCHASE_VUS=30 -e OPEN_RATE=10   # sobrescritas pontuais
```

```powershell
# Windows PowerShell
.\test\k6\scripts\run.ps1 smoke
$env:LOAD_PROFILE="alta"; .\test\k6\scripts\run.ps1 load
```

Os scripts:

- ativam `K6_WEB_DASHBOARD=true`;
- exportam o HTML com `K6_WEB_DASHBOARD_EXPORT`;
- gravam as métricas brutas (`--out json`) e o log;
- salvam tudo em `test/k6/results/<RUN_ID>/`.

Durante a execução, o dashboard ao vivo fica em http://localhost:5665.

Também é possível chamar o k6 diretamente:

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=test/k6/results/manual/dashboard.html \
RESULTS_DIR=test/k6/results/manual \
k6 run test/k6/tests/load.test.js -e LOAD_PROFILE=media --out json=test/k6/results/manual/raw-metrics.json.gz
```

(crie a pasta `test/k6/results/manual` antes).

### 3.2 Docker Compose

```bash
docker compose up -d --build api       # sobe a API (healthcheck em /status)
docker compose run --rm k6 smoke       # smoke
docker compose run --rm k6 load        # carga
LOAD_PROFILE=alta docker compose run --rm k6 load
docker compose down
```

O container do k6 (`grafana/k6:1.4.2`) monta `./test/k6` e grava os resultados em `test/k6/results/` no host. A cada novo teste de carga, use `docker compose restart api` para zerar o estado.

> O `docker-compose.yml` **não foi executado** no ambiente das evidências (não havia daemon Docker). O script `run-docker.sh` usado como entrypoint foi executado localmente com `sh`, sem Docker (execução `smoke-posix-runner`).

### 3.3 Quando os thresholds falham (esperado)

O k6 termina com **código 99** quando algum threshold é violado. Nesta API isso é **esperado nos perfis `media` e `alta`**, porque ela foi feita para degradar sob carga. **Não é erro do script.** Os scripts de execução mostram um aviso e geram normalmente:

- `dashboard.html`
- `summary.json`
- `endpoint-report.md`
- `raw-metrics.json.gz`

Outros códigos indicam erro de execução. Por exemplo, 107 = exceção no script, inclusive `fail()` no `setup()` quando a API está fora do ar ou a credencial é inválida (verificado com `ADMIN_PASSWORD=errada`). Nesses casos, consulte `k6-output.log`.

Para comprovar que o script está saudável, observe:

- `script_errors = 0%`;
- `transport_errors = 0%`;
- smoke test com todos os thresholds atendidos;
- perfil `baixa` sem violações.

Nada disso depende de afrouxar os SLOs.

## 4. Variáveis de ambiente

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | URL da API |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@ecommerce.local` / `123456` | credenciais do `setup()` |
| `USER_PASSWORD` | `Perf@123456` | senha dos usuários gerados |
| `EMAIL_DOMAIN` | `k6.perf.local` | domínio dos e-mails gerados |
| `LOAD_PROFILE` | `media` | `baixa`, `media` ou `alta` |
| `MODEL` | `both` | `closed` (ramping-vus), `open` (constant-arrival-rate) ou `both` |
| `PURCHASE_VUS`, `ONBOARDING_VUS` | do perfil | pico de VUs do modelo fechado |
| `RAMP_UP`, `HOLD`, `RAMP_DOWN` | do perfil | duração dos stages |
| `OPEN_RATE`, `OPEN_PRE_VUS`, `OPEN_MAX_VUS` | do perfil | iterações/s e VUs do modelo aberto |
| `THINK_TIME_MIN` / `THINK_TIME_MAX` | `1` / `3` | think time em segundos (modelo fechado) |
| `MIN_STOCK` | `10` | não coloca no carrinho produto com estoque menor que isso |
| `PRODUCT_POOL_PAGES` | `3` | páginas lidas no `setup()` para montar o pool de produtos |
| `SMOKE_ITERATIONS` | `2` | iterações do smoke |
| `HTTP_TIMEOUT` | `30s` | timeout por requisição |
| `RUN_ID`, `RESULTS_DIR` | gerados | identificação e pasta dos resultados |
| `LOG_ERRORS_PER_VU` | `3` | limite de logs por tipo de erro, por endpoint e por VU |

Os **SLOs (400 ms e 1%) não são configuráveis de propósito**, para que não possam ser afrouxados por variável de ambiente.

### Perfis de carga (`config/load-profiles.js`)

| Perfil | VUs compra (fechado) | VUs cadastro (fechado) | Taxa navegação (aberto) | Ramp-up / patamar / ramp-down |
|---|---:|---:|---:|---|
| `baixa` | 5 | 1 | 2 it/s | 20s / 40s / 20s |
| `media` | 20 | 3 | 6 it/s | 30s / 1m / 30s |
| `alta` | 40 | 5 | 12 it/s | 30s / 2m / 30s |

## 5. Jornadas

| Jornada | Função | Cenário (modelo) | Passos |
|---|---|---|---|
| Cadastro | `onboardingJourney` | `cadastro_fechado` (ramping-vus) | `POST /auth/register` (usuário único) → `POST /auth/login` → `GET /auth/me` → `GET /users/me` |
| Navegação | `browseJourney` | `navegacao_aberto` (constant-arrival-rate) | `GET /categories` → `GET /products` com filtros do dataset → `GET /products/:id` (id da listagem) → `GET /products/:id/stock` → `GET /search/products` |
| Compra | `purchaseJourney` | `compra_fechado` (ramping-vus) | sessão própria da VU (cadastro + login uma vez) → busca → detalhe → estoque → `GET /cart` (limpa sobras com `DELETE /cart`) → `POST /cart/items` → `GET /cart` → `POST /orders` → `GET /orders?status=PENDING` → `GET /orders/:id` |
| Smoke | `smokeJourney` | `smoke` (1 VU, per-vu-iterations) | as três jornadas em sequência |

Cuidados com o estado da API:

- **Sem carrinho compartilhado.** Cada VU cadastra o próprio usuário (`scenarios/session.js`). O carrinho na API é por usuário e as iterações de uma VU são sequenciais.
- **Sem esgotar estoque.** Cada compra tem quantidade 1. Antes de adicionar ao carrinho, o script consulta `GET /products/:id/stock` e só segue se o estoque for maior ou igual a `MIN_STOCK`. Caso contrário, usa um produto do pool do `setup()`, que só tem itens com estoque ≥ `5 × MIN_STOCK` (`chooseProduct` em `purchase.journey.js`).
- **Carrinho limpo.** Quando `POST /orders` falha, o carrinho é esvaziado, para a próxima iteração não herdar itens.
- **Sem cadastros duplicados.** O e-mail é único por execução, cenário, VU, iteração, timestamp e sufixo aleatório.

## 6. Os 13 requisitos obrigatórios

### 1. Ramp-up e ramp-down com `stages`

**Onde:** `test/k6/config/scenarios.js`, função `rampStages()`, usada nos cenários `compra_fechado` e `cadastro_fechado`.

```js
export const rampStages = (target, p) => [
  { duration: p.RAMP_UP, target },     // ramp-up
  { duration: p.HOLD, target },        // patamar
  { duration: p.RAMP_DOWN, target: 0 } // ramp-down
];
```

### 2. Think time com `sleep` no modelo fechado

**Onde:** `test/k6/utils/think-time.js`, função `thinkTime()`. É chamada entre as etapas das jornadas (`scenarios/*.journey.js`).

A pausa só acontece em executores de modelo fechado. Nos executores `*-arrival-rate`, a função retorna sem dormir: ali a vazão é dada pela taxa de chegada.

```js
export function thinkTime(min = ENV.THINK_TIME_MIN, max = ENV.THINK_TIME_MAX) {
  if (isOpenModel()) return 0;
  const seconds = min + Math.random() * Math.max(0, max - min);
  sleep(seconds);
  return seconds;
}
```

### 3. Checks de status HTTP e conteúdo

**Onde:** `test/k6/services/*.service.js`. Cada função de serviço valida o status e o corpo da resposta. Alguns exemplos:

- token JWT no formato `xxx.yyy.zzz`;
- senha não exposta no cadastro;
- itens da busca contendo o termo pesquisado;
- produtos dentro da faixa de preço;
- pedido criado como `PENDING` com o produto do carrinho;
- filtro de status respeitado em `GET /orders`.

```js
// services/order.service.js
check(res, {
  'order create: status 201': (r) => r.status === 201,
  'order create: PENDING com total > 0': () => res.ok && body.status === 'PENDING' && body.total > 0,
  'order create: contém o produto do carrinho': () => res.ok && (body.items || []).some((i) => i.productId === expectedProductId),
}, { endpoint: EP.ORDER_CREATE.tag });
```

Além disso, `http-client.js` define `responseCallback: http.expectedStatuses(...)` por chamada. Assim, `http_req_failed` reflete o contrato de cada endpoint (por exemplo, 201 no cadastro e 204 no `DELETE /cart`).

### 4. Thresholds por endpoint (média ≤ 400 ms e erros da aplicação ≤ 1%)

**Onde:** `test/k6/config/thresholds.js`, função `buildThresholds()`. Gera dois thresholds para cada um dos 16 endpoints de `config/endpoints.js`.

```js
for (const ep of ALL_ENDPOINTS) {
  thresholds[`http_req_duration{endpoint:${ep.tag}}`] = [`avg<=${SLO.AVG_DURATION_MS}`];   // 400
  thresholds[`app_errors{endpoint:${ep.tag}}`] = [`rate<=${SLO.MAX_APP_ERROR_RATE}`];        // 0.01
  ...
}
```

### 5. Dados únicos para cadastro

**Onde:** `test/k6/utils/data-generator.js`, função `uniqueUser()`. É usada em `session.js` (compra) e em `onboarding.journey.js` (cadastro).

```js
const local = `k6.${ENV.RUN_ID}.${scenario}.vu${vu}.it${iter}.${Date.now()}.${randomSuffix()}`;
```

### 6. Reaproveitamento de tokens JWT e IDs

**Onde:**

- `test/k6/scenarios/session.js`, função `getSession()`. A VU faz login uma vez e reutiliza o token em todas as iterações (carrinho e pedidos). Se receber 401, a sessão é invalidada.
- `browse.journey.js`: o `id` vem de `GET /products` e é usado em `GET /products/:id` e `GET /products/:id/stock`.
- `purchase.journey.js`:
  - o `id` vem da busca e é usado no detalhe, no estoque e no carrinho;
  - o `order.id` vem de `POST /orders` e é usado em `GET /orders/:id` e na verificação de `GET /orders`.
- `setup/setup.js`, função `verifyAfterTest()`: reutiliza no `teardown()` o JWT obtido no `setup()`.

```js
let session = null; // escopo de módulo = escopo da VU
export function getSession() {
  if (session) return session;
  ...
  session = { email: user.email, token: auth.token, userId: auth.userId };
  return session;
}
```

### 7. Variáveis de ambiente

**Onde:** `test/k6/config/env.js` (objeto `ENV`) e `config/load-profiles.js` (`resolveProfile()`). A lista completa está na seção 4.

```js
BASE_URL: str('BASE_URL', 'http://localhost:3000').replace(/\/$/, ''),
ADMIN_EMAIL: str('ADMIN_EMAIL', 'admin@ecommerce.local'),
LOAD_PROFILE: str('LOAD_PROFILE', 'media'),
```

### 8. Data Driven Testing com `SharedArray` e JSON externo

**Onde:**

- `test/k6/data/search-terms.json`: 15 linhas com termo, categoria e faixa de preço. Todas foram validadas contra a API (resultado não vazio).
- `test/k6/data/dataset.js`: `SharedArray` `search-terms` e `catalog-filters`.

O dataset é consumido em `searchProducts()` e `listProducts()`. O `setup()` confere se as categorias do JSON existem na API.

```js
export const searchTerms = new SharedArray('search-terms', function () {
  return JSON.parse(open('./search-terms.json'));
});
```

### 9. Função `setup` para autenticação e preparação dos dados

**Onde:** `test/k6/setup/setup.js`, função `prepareTestData()`. É chamada por `setup()` em `tests/smoke.test.js` e `tests/load.test.js`.

Ela executa estas etapas:

1. Verifica `/status`.
2. Faz login com `ADMIN_EMAIL`/`ADMIN_PASSWORD` e valida o token em `/auth/me`.
3. Confere as categorias do dataset contra a API.
4. Monta o pool de produtos com estoque folgado.

Retorna `{ adminToken, productPool, ... }` para as VUs. Se algo falhar, interrompe com `fail()`.

### 10. Métricas customizadas `Trend`, `Rate` e `Counter`

**Onde:** `test/k6/metrics/custom-metrics.js`.

| Tipo | Métrica | Significado |
|---|---|---|
| Rate | `app_errors` | 5xx devolvido pela API (base do SLO de 1%) |
| Rate | `script_errors` | 4xx inesperado: problema do teste ou dos dados |
| Rate | `transport_errors` | sem resposta HTTP (timeout, reset, recusa) |
| Counter | `app_error_count`, `orders_created`, `orders_failed`, `users_registered`, `cart_items_added`, `stock_guard_skips` | volumes |
| Trend | `journey_duration` (tag `journey`), `server_waiting_time` (tag `endpoint`) | duração das jornadas e TTFB |

### 11. Modelo fechado com `ramping-vus`

**Onde:** `test/k6/config/scenarios.js`, cenários `compra_fechado` e `cadastro_fechado` (`executor: 'ramping-vus'`, `stages: rampStages(...)`).

### 12. Modelo aberto com `constant-arrival-rate`

**Onde:** `test/k6/config/scenarios.js`, cenário `navegacao_aberto`:

```js
scenarios.navegacao_aberto = {
  executor: 'constant-arrival-rate', rate: p.OPEN_RATE, timeUnit: '1s',
  duration: `${Math.round(total)}s`, preAllocatedVUs: p.OPEN_PRE_VUS, maxVUs: p.OPEN_MAX_VUS,
  exec: 'browseJourney',
};
```

`dropped_iterations` é monitorado com o threshold `count==0` (só quando o modelo aberto está ativo). O valor aparece no resumo de cada execução.

### 13. Modularização

| Camada | Pasta |
|---|---|
| Serviços | `test/k6/services/` |
| Cenários e jornadas | `test/k6/scenarios/` |
| Configurações | `test/k6/config/` |
| Métricas | `test/k6/metrics/` |
| Utilitários | `test/k6/utils/` |
| Dados | `test/k6/data/` |
| Setup | `test/k6/setup/` |
| Pontos de entrada | `test/k6/tests/` |

Os testes (`tests/*.test.js`) só compõem os módulos.

## 7. Classificação de erros e tags

Toda requisição passa por `request()` em `utils/http-client.js`, que:

- aplica as tags estáveis `endpoint` (snake_case, usada nos thresholds) e `name` (rota com `:id`, para agrupar URLs dinâmicas);
- classifica o resultado com `classify()`:

| Classe | Regra | Métrica |
|---|---|---|
| Transporte | `status === 0` (sem resposta HTTP) | `transport_errors` |
| Aplicação | `status >= 500` | `app_errors`, `app_error_count` |
| Script | status 4xx diferente do esperado para a chamada (token inválido, dado inválido, 404 ou 409 causado pelo teste) | `script_errors` |

Cada classe é registrada no log (`k6-output.log`) com endpoint, status e trecho do corpo, com limite por VU para não inundar o arquivo.

## 8. Artefatos gerados em `test/k6/results/<RUN_ID>/`

| Arquivo | Conteúdo |
|---|---|
| `dashboard.html` | relatório HTML nativo do k6 (`K6_WEB_DASHBOARD_EXPORT`) |
| `summary.json` | resumo completo do `handleSummary` |
| `endpoints.json` / `endpoint-report.md` | tabela por endpoint com média, p95, máximo, erros e veredito dos SLOs |
| `raw-metrics.json.gz` | métricas brutas ponto a ponto (`--out json`) |
| `k6-output.log` | saída do console, incluindo os logs de erro classificados |
| `exit-code.txt` | código de saída do k6 |
| `api-server.log` | log da API durante a execução (só nas execuções de evidência) |
| `timeline.md` | req/s × latência × erros por janela de 15 s (`scripts/timeline.py`) |

Para gerar a linha do tempo de uma execução nova:

```bash
python3 test/k6/scripts/timeline.py test/k6/results/<RUN_ID>/raw-metrics.json.gz 15
```

## 9. Resultados

Veja [`EVIDENCIAS.md`](EVIDENCIAS.md): metodologia, ambiente, métricas reais por execução, endpoints que violam os SLOs e a matriz de rastreabilidade do enunciado.
