# Substitutos de dependências (somente para o ambiente das evidências)

**Não use estes arquivos para avaliar a API.** O caminho normal é `cd api && npm install && npm start`.

Eles existem porque as evidências deste trabalho foram geradas num ambiente sem acesso ao registro do npm. Para rodar a API do professor **sem modificar nenhum arquivo dela**, as quatro dependências foram trocadas por implementações mínimas, carregadas com `NODE_PATH`:

| Pacote | Substituto | Diferença em relação ao original |
|---|---|---|
| `express` | roteador HTTP mínimo (rotas com `:param`, middlewares, handler de erro de 4 argumentos, `express.json()`) | não implementa o resto da API do Express; query string sem `qs` (parâmetros simples) |
| `jsonwebtoken` | HS256 com `crypto` (sign/verify/exp) | mesmo formato de token |
| `bcryptjs` | PBKDF2-SHA256 com `2^rounds × 100` iterações | **o custo de CPU é aproximado**, o que afeta só a latência de `/auth/register` e `/auth/login` |
| `swagger-ui-express` | página HTML com link para `/api-docs/openapi.json` | sem a interface do Swagger UI |

A lógica de lentidão e falhas (`api/src/utils/performance.js` e `api/src/services/requestRateMonitor.js`) é a original e não depende de nenhum desses pacotes.

Comando usado:

```bash
cd api && NODE_PATH=../docs/ambiente-sem-npm/shims node src/server.js
```
