// Sessão por VU: cada VU cadastra o PRÓPRIO usuário uma única vez e reaproveita o JWT
// nas iterações seguintes (requisito 6). Como o carrinho é por usuário, não há
// compartilhamento de carrinho entre VUs.
import { uniqueUser } from '../utils/data-generator.js';
import { register, login, me } from '../services/auth.service.js';

let session = null; // escopo de módulo = escopo da VU

export function getSession() {
  if (session) return session;
  const user = uniqueUser();
  if (!register(user).ok) return null;
  const auth = login(user.email, user.password);
  if (!auth.ok || !auth.token) return null;
  if (!me(auth.token, user.email).ok) return null;
  session = { email: user.email, token: auth.token, userId: auth.userId };
  return session;
}

export function invalidateSession() {
  session = null;
}
