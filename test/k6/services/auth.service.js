// Serviço de autenticação e cadastro (contratos: POST /auth/register, POST /auth/login, GET /auth/me).
import { check } from 'k6';
import { EP } from '../config/endpoints.js';
import { request, json } from '../utils/http-client.js';
import { usersRegistered } from '../metrics/custom-metrics.js';

export function register(user) {
  const res = request('POST', EP.REGISTER, '/auth/register', { body: user, expected: [201] });
  const ok = check(res, {
    'register: status 201': (r) => r.status === 201,
    'register: retorna id e e-mail informado': (r) => r.ok && json(r, 'user.id') > 0 && json(r, 'user.email') === user.email,
    'register: não expõe senha': (r) => r.ok && json(r, 'user.password') === undefined,
  }, { endpoint: EP.REGISTER.tag });
  if (res.ok) usersRegistered.add(1);
  return { ok: ok && res.ok, res, userId: json(res, 'user.id') };
}

export function login(email, password) {
  const res = request('POST', EP.LOGIN, '/auth/login', { body: { email, password }, expected: [200] });
  check(res, {
    'login: status 200': (r) => r.status === 200,
    'login: retorna token JWT': (r) => r.ok && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(json(r, 'token') || ''),
    'login: retorna usuário': (r) => r.ok && json(r, 'user.email') === String(email).toLowerCase(),
  }, { endpoint: EP.LOGIN.tag });
  return { ok: res.ok, res, token: json(res, 'token'), userId: json(res, 'user.id') };
}

export function me(token, expectedEmail) {
  const res = request('GET', EP.ME, '/auth/me', { token, expected: [200] });
  check(res, {
    'auth/me: status 200': (r) => r.status === 200,
    'auth/me: token pertence ao usuário': (r) => r.ok && (!expectedEmail || json(r, 'user.email') === expectedEmail),
  }, { endpoint: EP.ME.tag });
  return { ok: res.ok, res };
}

export function usersMe(token, expectedEmail) {
  const res = request('GET', EP.USERS_ME, '/users/me', { token, expected: [200] });
  check(res, {
    'users/me: status 200': (r) => r.status === 200,
    'users/me: perfil do usuário': (r) => r.ok && json(r, 'email') === expectedEmail && json(r, 'password') === undefined,
  }, { endpoint: EP.USERS_ME.tag });
  return { ok: res.ok, res };
}
