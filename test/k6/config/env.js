// Requisito 7 — Variáveis de ambiente para URL, credenciais e intensidade da carga.
// Todos os valores podem ser sobrescritos com `-e NOME=valor` (CLI) ou `environment:` (Docker Compose).

const str = (name, fallback) => (__ENV[name] !== undefined && __ENV[name] !== '' ? __ENV[name] : fallback);
const int = (name, fallback) => {
  const value = parseInt(str(name, ''), 10);
  return Number.isFinite(value) ? value : fallback;
};
const float = (name, fallback) => {
  const value = parseFloat(str(name, ''));
  return Number.isFinite(value) ? value : fallback;
};

export const ENV = {
  // Alvo e credenciais
  BASE_URL: str('BASE_URL', 'http://localhost:3000').replace(/\/$/, ''),
  ADMIN_EMAIL: str('ADMIN_EMAIL', 'admin@ecommerce.local'),
  ADMIN_PASSWORD: str('ADMIN_PASSWORD', '123456'),
  USER_PASSWORD: str('USER_PASSWORD', 'Perf@123456'),
  EMAIL_DOMAIN: str('EMAIL_DOMAIN', 'k6.perf.local'),

  // Identificação da execução (entra no e-mail dos usuários gerados)
  RUN_ID: str('RUN_ID', `${Date.now().toString(36)}`),
  RESULTS_DIR: str('RESULTS_DIR', 'test/k6/results/latest'),

  // Perfil de carga pré-definido (ver config/load-profiles.js) e sobrescritas individuais
  LOAD_PROFILE: str('LOAD_PROFILE', 'media'),
  MODEL: str('MODEL', 'both'), // closed | open | both

  // Think time (segundos) — usado apenas no modelo fechado
  THINK_TIME_MIN: float('THINK_TIME_MIN', 1),
  THINK_TIME_MAX: float('THINK_TIME_MAX', 3),

  // Proteção de estoque: não coloca no carrinho produto com estoque abaixo deste valor
  MIN_STOCK: int('MIN_STOCK', 10),
  PRODUCT_POOL_PAGES: int('PRODUCT_POOL_PAGES', 3),

  // HTTP e logs
  HTTP_TIMEOUT: str('HTTP_TIMEOUT', '30s'),
  LOG_ERRORS_PER_VU: int('LOG_ERRORS_PER_VU', 3),

  // Smoke
  SMOKE_ITERATIONS: int('SMOKE_ITERATIONS', 2),
};

export { str, int, float };
