// Requisito 10 — Métricas customizadas com Trend, Rate e Counter.
import { Trend, Rate, Counter } from 'k6/metrics';

// Rate: classificação de cada requisição (tag `endpoint`)
export const appErrors = new Rate('app_errors'); //       5xx devolvido pela API
export const scriptErrors = new Rate('script_errors'); // 4xx inesperado / dado inválido gerado pelo teste
export const transportErrors = new Rate('transport_errors'); // sem resposta HTTP (timeout, reset, recusa)

// Counter: volumes de negócio e de erros
export const appErrorCount = new Counter('app_error_count');
export const ordersCreated = new Counter('orders_created');
export const ordersFailed = new Counter('orders_failed');
export const usersRegistered = new Counter('users_registered');
export const cartItemsAdded = new Counter('cart_items_added');
export const stockGuardSkips = new Counter('stock_guard_skips');

// Trend: tempos de negócio
export const journeyDuration = new Trend('journey_duration', true); //  jornada completa (tag `journey`)
export const serverWaiting = new Trend('server_waiting_time', true); // TTFB por endpoint (tag `endpoint`)
