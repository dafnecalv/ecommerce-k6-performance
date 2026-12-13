// Requisito 9 — setup(): autenticação e preparação dos dados, executado uma única vez.
import { fail } from 'k6';
import { ENV } from '../config/env.js';
import { status, listCategories, listProducts } from '../services/catalog.service.js';
import { login, me } from '../services/auth.service.js';
import { searchTerms } from '../data/dataset.js';

export function prepareTestData() {
  // 1. API disponível?
  if (!status().ok) fail(`API indisponível em ${ENV.BASE_URL}/status`);

  // 2. Autenticação com credenciais vindas de variáveis de ambiente
  const auth = login(ENV.ADMIN_EMAIL, ENV.ADMIN_PASSWORD);
  if (!auth.ok || !auth.token) fail(`Falha no login de ${ENV.ADMIN_EMAIL} (status ${auth.res.status})`);
  if (!me(auth.token, ENV.ADMIN_EMAIL).ok) fail('Token do setup não foi aceito em /auth/me');

  // 3. Dataset coerente com as categorias reais da API
  const categories = listCategories().items.map((c) => c.name.toLowerCase());
  const missing = searchTerms.filter((r) => r.category && !categories.includes(r.category.toLowerCase()));
  if (missing.length) fail(`Categorias do dataset inexistentes na API: ${missing.map((m) => m.category).join(', ')}`);

  // 4. Pool de produtos com estoque folgado (fallback da proteção de estoque)
  const productPool = [];
  for (let page = 1; page <= ENV.PRODUCT_POOL_PAGES; page += 1) {
    const result = listProducts({ page, limit: 100 });
    result.items.filter((p) => p.stock >= ENV.MIN_STOCK * 5).forEach((p) => productPool.push(p.id));
  }
  if (productPool.length === 0) fail('Nenhum produto com estoque suficiente para o teste');

  console.log(`[setup] RUN_ID=${ENV.RUN_ID} | pool=${productPool.length} produtos | dataset=${searchTerms.length} linhas`);
  return {
    adminToken: auth.token,
    adminEmail: ENV.ADMIN_EMAIL,
    productPool,
    runId: ENV.RUN_ID,
    startedAt: new Date().toISOString(),
  };
}

export function verifyAfterTest(data) {
  // Reaproveita o JWT obtido no setup para confirmar que a sessão continua válida ao final.
  const result = me(data.adminToken, data.adminEmail);
  console.log(`[teardown] token do setup ainda válido: ${result.ok} | início: ${data.startedAt}`);
}
