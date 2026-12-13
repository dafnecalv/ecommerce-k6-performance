// SHIM MÍNIMO de jsonwebtoken (HS256, sign/verify, expiresIn em h/m/s/número).
'use strict';
const crypto = require('crypto');
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const sig = (d, s) => crypto.createHmac('sha256', s).update(d).digest('base64url');
const dur = v => typeof v === 'number' ? v : (m => Number(m[1]) * ({ h: 3600, m: 60, s: 1, d: 86400 }[m[2] || 's']))(/^(\d+)([hmsd])?$/.exec(v));
exports.sign = (payload, secret, opts = {}) => { const iat = Math.floor(Date.now() / 1000); const p = { ...payload, iat, ...(opts.expiresIn ? { exp: iat + dur(opts.expiresIn) } : {}) }; const d = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64(p); return d + '.' + sig(d, secret); };
exports.verify = (token, secret) => { const [h, p, s] = String(token).split('.'); if (!s) throw new Error('jwt malformed'); const exp = sig(h + '.' + p, secret); if (s.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(exp))) throw new Error('invalid signature'); const pl = JSON.parse(Buffer.from(p, 'base64url')); if (pl.exp && pl.exp < Date.now() / 1000) throw new Error('jwt expired'); return pl; };
