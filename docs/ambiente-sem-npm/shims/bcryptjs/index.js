// SHIM de bcryptjs: usa PBKDF2 (2^rounds * 100 iterações) para aproximar o custo de CPU do bcrypt.
'use strict';
const crypto = require('crypto');
const it = r => Math.pow(2, r) * 100;
const derive = (pw, salt, r) => new Promise((ok, ko) => crypto.pbkdf2(String(pw), salt, it(r), 32, 'sha256', (e, k) => e ? ko(e) : ok(k.toString('hex'))));
exports.hash = async (pw, rounds = 10) => { const salt = crypto.randomBytes(16).toString('hex'); return `$shim$${rounds}$${salt}$${await derive(pw, salt, rounds)}`; };
exports.compare = async (pw, h) => { const [, , r, salt, k] = String(h).split('$'); if (!k) return false; return (await derive(pw, salt, Number(r))) === k; };
