import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, dirname, join, relative, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

// Run real token/session/commerce logic against isolated SQLite, a local RSA
// fixture, and a stub for the one fixed Telegram public-key endpoint. No live
// accounts, Telegram credentials, customer records, or external requests.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const temp = mkdtempSync(join(tmpdir(), 'dom-mall-telegram-'));
const runtimePath = join(temp, 'runtime.mjs');
writeFileSync(runtimePath, 'export const env = {};');
const compiled = new Map();
function compile(sourcePath) {
  const absolute = resolve(sourcePath);
  if (compiled.has(absolute)) return compiled.get(absolute);
  const destination = join(temp, relative(root, absolute) + '.mjs');
  compiled.set(absolute, destination);
  mkdirSync(dirname(destination), { recursive: true });
  if (extname(absolute) === '.json') {
    writeFileSync(destination, 'export default ' + JSON.stringify(JSON.parse(readFileSync(absolute, 'utf8'))) + ';');
    return destination;
  }
  let javascript = ts.transpileModule(readFileSync(absolute, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  javascript = javascript.replace(/\bfrom\s+(['"])([^'"]+)\1/g, (statement, quote, specifier) => {
    let dependency;
    if (specifier === 'cloudflare:workers' || specifier === './local-env') dependency = runtimePath;
    else if (specifier.startsWith('.')) {
      const base = resolve(dirname(absolute), specifier);
      const file = [base, base + '.ts', join(base, 'index.ts')].find(candidate => existsSync(candidate) && extname(candidate));
      if (!file) throw new Error('Missing test dependency: ' + base);
      dependency = compile(file);
    } else return statement;
    let next = relative(dirname(destination), dependency).split('\\').join('/');
    if (!next.startsWith('.')) next = './' + next;
    return 'from ' + quote + next + quote;
  });
  writeFileSync(destination, javascript);
  return destination;
}
const commerce = await import(pathToFileURL(compile(join(root, 'lib/server/commerce.ts'))));
const telegram = await import(pathToFileURL(compile(join(root, 'lib/server/telegram.ts'))));
const tokens = await import(pathToFileURL(compile(join(root, 'lib/server/telegram-crypto.ts'))));
const { env } = await import(pathToFileURL(runtimePath));
process.on('exit', () => rmSync(temp, { recursive: true, force: true }));

const originalFetch = globalThis.fetch;
const originalNow = Date.now;
let clock = Math.floor(originalNow() / 1000);
Date.now = () => clock * 1000;
const keyPair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const rotatedPair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const publicKey = { ...await crypto.subtle.exportKey('jwk', keyPair.publicKey), kid: 'local-test-key', alg: 'RS256', use: 'sig' };
const rotatedKey = { ...await crypto.subtle.exportKey('jwk', rotatedPair.publicKey), kid: 'rotated-test-key', alg: 'RS256', use: 'sig' };
let jwksKeys = [publicKey], jwksMode = 'ok', keyFetches = 0;
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://oauth.telegram.org/.well-known/jwks.json');
  assert.equal(options.redirect, 'error');
  assert.ok(options.signal instanceof AbortSignal);
  keyFetches++;
  if (jwksMode === 'error') return new Response('Unavailable', { status: 503 });
  if (jwksMode === 'oversize') return new Response('x'.repeat(64_001));
  return Response.json({ keys: jwksKeys });
};
process.on('exit', () => { globalThis.fetch = originalFetch; Date.now = originalNow; });

function database() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of readdirSync(join(root, 'drizzle')).filter(name => name.endsWith('.sql')).sort()) sqlite.exec(readFileSync(join(root, 'drizzle', name), 'utf8'));
  env.ADMIN_EMAIL = 'owner@example.test';
  delete env.TELEGRAM_CLIENT_ID;
  env.DB = {
    prepare(sql) {
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async first() { return sqlite.prepare(sql).get(...args) || null; },
        async all() { return { results: sqlite.prepare(sql).all(...args), success: true }; },
        async run() { return this.execute(); },
        execute() { const result = sqlite.prepare(sql).run(...args); return { success: true, meta: { changes: Number(result.changes) } }; },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try { const result = statements.map(statement => statement.execute()); sqlite.exec('COMMIT'); return result; }
      catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
  return sqlite;
}

function request(path, body = {}, options = {}) {
  const headers = new Headers({ 'content-type': 'application/json', origin: 'https://store.example.test' });
  if (options.cookie) headers.set('cookie', options.cookie);
  if (options.gateway) {
    headers.set('oai-authenticated-user-id', options.gateway === 'owner' ? 'owner-subject' : 'other-subject');
    headers.set('oai-authenticated-user-email', options.gateway === 'owner' ? 'owner@example.test' : 'customer@example.test');
  }
  for (const [key, value] of Object.entries(options.headers || {})) value === null ? headers.delete(key) : headers.set(key, value);
  return new Request('https://store.example.test' + path, { method: 'POST', headers, body: options.raw ?? JSON.stringify(body) });
}
function cookies(response) { return response.headers.getSetCookie().map(value => value.split(';')[0]); }
function getCookie(response, kind) { return cookies(response).find(value => value.startsWith(`__Host-dom_mall_tg_${kind}=`)); }
const api = (action, req) => telegram.telegramApi(() => action(req));
async function enable() { await telegram.saveTelegramConfig({ clientId: '1234567890', enabled: true }); }
async function start(cookie) {
  const response = await api(telegram.createTelegramChallenge, request('/api/auth/telegram/challenge', {}, { cookie }));
  assert.equal(response.status, 200);
  return { ...await response.json(), cookie: getCookie(response, 'challenge') || cookie, response };
}
function b64(value) { return Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url'); }
async function signed(claimOverrides = {}, headerOverrides = {}, pair = keyPair) {
  const claims = { iss: 'https://oauth.telegram.org', aud: '1234567890', sub: '9876543210123456789', name: 'Telegram Customer', iat: clock, exp: clock + 3600, nonce: 'fixture-nonce', ...claimOverrides };
  const head = b64({ alg: 'RS256', typ: 'JWT', kid: 'local-test-key', ...headerOverrides });
  const payload = b64(claims), data = `${head}.${payload}`;
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(data));
  return `${data}.${Buffer.from(signature).toString('base64url')}`;
}
async function login(subject = '9876543210123456789', options = {}) {
  const challenge = await start();
  const idToken = await signed({ nonce: challenge.nonce, sub: subject, ...options.claims });
  const response = await api(telegram.verifyTelegramLogin, request('/api/auth/telegram/verify', { idToken }, { cookie: [challenge.cookie, options.oldCookie].filter(Boolean).join('; ') }));
  assert.equal(response.status, 200, JSON.stringify(await response.clone().json()));
  return { cookie: getCookie(response, 'session'), challenge, idToken, response };
}

test('public setup exposes only a configured public ID, and configuration requires the trusted owner', async () => {
  const db = database();
  try {
    assert.deepEqual(await telegram.publicTelegramConfig(), { enabled: false, clientId: null });
    assert.equal((await api(telegram.createTelegramChallenge, request('/api/auth/telegram/challenge'))).status, 503);
    assert.equal((await commerce.api(() => commerce.adminTelegramData(request('/api/admin/telegram')))).status, 401);
    assert.equal((await commerce.api(() => commerce.updateTelegramSettings(request('/api/admin/telegram', { clientId: '1234567890', enabled: true }, { gateway: 'customer' })))).status, 403);
    for (const data of [{ clientId: 'bad', enabled: true }, { clientId: '', enabled: true }, { clientId: '123', enabled: true, clientSecret: 'unwanted' }, { clientId: '9007199254740992', enabled: true }]) {
      assert.equal((await commerce.api(() => commerce.updateTelegramSettings(request('/api/admin/telegram', data, { gateway: 'owner' })))).status, 400);
    }
    const saved = await commerce.updateTelegramSettings(request('/api/admin/telegram', { clientId: '1234567890', enabled: true }, { gateway: 'owner' }));
    assert.deepEqual(saved, { clientId: '1234567890', enabled: true, origin: 'https://store.example.test' });
    assert.deepEqual(await telegram.publicTelegramConfig(), { enabled: true, clientId: '1234567890' });
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM configuration').get().count, 1);
  } finally { db.close(); }
});

test('challenge creation requires same-origin bounded JSON and sets a protected browser cookie', async () => {
  const db = database();
  try {
    await enable();
    for (const headers of [{ origin: null }, { origin: 'https://attacker.example' }, { 'sec-fetch-site': 'cross-site' }]) {
      assert.equal((await api(telegram.createTelegramChallenge, request('/api/auth/telegram/challenge', {}, { headers }))).status, 403);
    }
    for (const type of ['text/plain', 'application/jsonx']) {
      assert.equal((await api(telegram.createTelegramChallenge, request('/api/auth/telegram/challenge', {}, { headers: { 'content-type': type } }))).status, 415);
    }
    assert.equal((await api(telegram.createTelegramChallenge, request('/api/auth/telegram/challenge', {}, { raw: ' '.repeat(24_001) }))).status, 413);
    assert.equal((await api(telegram.createTelegramChallenge, request('/api/auth/telegram/challenge', {}, { raw: '[' }))).status, 400);
    const challenge = await start();
    assert.match(challenge.nonce, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(challenge.expiresAt, clock + 600);
    const header = challenge.response.headers.getSetCookie()[0];
    for (const attribute of ['Secure', 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=600']) assert.ok(header.includes(attribute));
    assert.ok(!header.includes('Domain='));
    const reused = await start(challenge.cookie);
    assert.equal(reused.nonce, challenge.nonce);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_login_challenges').get().count, 1);
    assert.notEqual(db.prepare('SELECT token_hash FROM telegram_login_challenges').get().token_hash, challenge.cookie.split('=')[1]);
  } finally { db.close(); }
});

test('RS256 verification checks signatures, issuer, audience, subject, nonce and all token time bounds', async () => {
  const valid = await signed();
  assert.deepEqual(await tokens.verifyTelegramIdToken(valid, '1234567890', 'fixture-nonce', clock), { subject: '9876543210123456789', displayName: 'Telegram Customer' });
  const invalidClaims = [
    { iss: 'https://attacker.example' }, { aud: 'another-client' }, { sub: 123 }, { sub: '1/../owner' }, { nonce: 'different' },
    { nonce: undefined }, { exp: clock }, { exp: clock - 1 }, { iat: clock + 31 }, { iat: clock - 631 }, { iat: '123' },
    { nbf: clock + 31 }, { aud: ['1234567890', 'other'] }, { azp: 'other' },
  ];
  for (const claims of invalidClaims) await assert.rejects(tokens.verifyTelegramIdToken(await signed(claims), '1234567890', 'fixture-nonce', clock), error => error.code === 'TELEGRAM_TOKEN_INVALID');
  for (const header of [{ alg: 'none' }, { alg: 'HS256' }, { kid: '' }, { jku: 'https://attacker.example/keys' }, { crit: ['unexpected'] }]) {
    await assert.rejects(tokens.verifyTelegramIdToken(await signed({}, header), '1234567890', 'fixture-nonce', clock), error => error.code === 'TELEGRAM_TOKEN_INVALID');
  }
  const pieces = valid.split('.');
  pieces[1] = b64({ iss: 'https://oauth.telegram.org', aud: '1234567890', sub: '1', name: 'Attacker', iat: clock, exp: clock + 3600, nonce: 'fixture-nonce' });
  await assert.rejects(tokens.verifyTelegramIdToken(pieces.join('.'), '1234567890', 'fixture-nonce', clock), error => error.code === 'TELEGRAM_TOKEN_INVALID');
  for (const malformed of ['', 'x.y.z', valid + '.', 'x'.repeat(20_001), null]) await assert.rejects(tokens.verifyTelegramIdToken(malformed, '1234567890', 'fixture-nonce', clock));
  assert.ok(keyFetches <= 1, 'Invalid tokens must not cause an unbounded key fetch for every request.');
});

test('key rotation refreshes the fixed JWKS, while failures and oversized key responses fail closed', async () => {
  clock += 11;
  jwksKeys = [rotatedKey];
  const token = await signed({}, { kid: 'rotated-test-key' }, rotatedPair);
  assert.equal((await tokens.verifyTelegramIdToken(token, '1234567890', 'fixture-nonce', clock)).subject, '9876543210123456789');
  for (const mode of ['error', 'oversize']) {
    clock += 901;
    jwksMode = mode;
    await assert.rejects(tokens.verifyTelegramIdToken(await signed({}, { kid: 'rotated-test-key' }, rotatedPair), '1234567890', 'fixture-nonce', clock), error => error.code === 'TELEGRAM_KEYS_UNAVAILABLE');
  }
  jwksMode = 'ok'; jwksKeys = [publicKey]; clock += 11;
  assert.equal((await tokens.verifyTelegramIdToken(await signed(), '1234567890', 'fixture-nonce', clock)).displayName, 'Telegram Customer');
});

test('verified login creates a namespaced customer and hashed opaque session; challenge is browser-bound and single-use', async () => {
  const db = database();
  try {
    await enable();
    const customer = await login();
    const user = await telegram.readTelegramUser(request('/api/session', {}, { cookie: customer.cookie }));
    assert.deepEqual(user, { userId: 'telegram:9876543210123456789', email: '', displayName: 'Telegram Customer', provider: 'telegram' });
    const row = db.prepare('SELECT * FROM telegram_customer_sessions').get();
    assert.notEqual(row.token_hash, customer.cookie.split('=')[1]);
    assert.equal(row.expires_at - row.created_at, 30 * 24 * 60 * 60);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM accounts').get().count, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_login_challenges').get().count, 0);
    for (const cookie of [undefined, customer.challenge.cookie]) {
      const replay = await api(telegram.verifyTelegramLogin, request('/api/auth/telegram/verify', { idToken: customer.idToken }, { cookie }));
      assert.equal(replay.status, 401);
      assert.equal((await replay.json()).code, 'TELEGRAM_CHALLENGE_EXPIRED');
    }
    const otherBrowser = await start();
    const mismatch = await api(telegram.verifyTelegramLogin, request('/api/auth/telegram/verify', { idToken: customer.idToken }, { cookie: otherBrowser.cookie }));
    assert.equal(mismatch.status, 401);
    assert.equal((await mismatch.json()).code, 'TELEGRAM_TOKEN_INVALID');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_customer_sessions').get().count, 1);
  } finally { db.close(); }
});

test('expired challenges and sessions cannot authenticate, and duplicate or forged cookies are ignored', async () => {
  const db = database();
  try {
    await enable();
    const challenge = await start();
    const idToken = await signed({ nonce: challenge.nonce });
    db.prepare('UPDATE telegram_login_challenges SET expires_at=?').run(clock);
    const response = await api(telegram.verifyTelegramLogin, request('/api/auth/telegram/verify', { idToken }, { cookie: challenge.cookie }));
    assert.equal((await response.json()).code, 'TELEGRAM_CHALLENGE_EXPIRED');
    const customer = await login();
    const invalid = customer.cookie.slice(0, -1) + (customer.cookie.endsWith('x') ? 'y' : 'x');
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: invalid })), null);
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: `${customer.cookie}; ${customer.cookie}` })), null);
    db.prepare('UPDATE telegram_customer_sessions SET expires_at=?').run(clock);
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: customer.cookie })), null);
  } finally { db.close(); }
});

test('customer account, cart and order reads are scoped by verified Telegram subject', async () => {
  const db = database();
  try {
    await enable();
    const first = await login('111'), second = await login('222');
    const firstRequest = request('/api/account/profile', { name: 'First customer', phone: '012345678', userId: 'telegram:222' }, { cookie: first.cookie });
    await commerce.saveAccount(firstRequest, 'profile');
    db.prepare('INSERT INTO carts(user_id,items,updated_at) VALUES(?,?,?)').run('telegram:111', '[{"productId":2,"quantity":1,"variant":"test"}]', 'now');
    db.prepare('INSERT INTO carts(user_id,items,updated_at) VALUES(?,?,?)').run('telegram:222', '[{"productId":3,"quantity":2,"variant":"test"}]', 'now');
    for (const id of ['111', '222']) db.prepare('INSERT INTO orders(id,number,user_id,idempotency_key,status,payload,total_cents,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)')
      .run(`order-${id}`, `number-${id}`, `telegram:${id}`, `request-${id}`, 'pending', JSON.stringify({ customer: { name: id }, userId: `telegram:${id}` }), 100, 'now', 'now');
    const accountOne = await commerce.accountData(request('/api/account', {}, { cookie: first.cookie }));
    const accountTwo = await commerce.accountData(request('/api/account', {}, { cookie: second.cookie }));
    assert.equal(accountOne.profile.name, 'First customer');
    assert.equal(accountTwo.profile.name, 'Telegram Customer');
    assert.deepEqual(accountOne.orders.map(order => order.id), ['order-111']);
    assert.deepEqual(accountTwo.orders.map(order => order.id), ['order-222']);
    assert.equal((await commerce.getCart(request('/api/cart', {}, { cookie: first.cookie }))).items[0].productId, 2);
    assert.equal((await commerce.getCart(request('/api/cart', {}, { cookie: second.cookie }))).items[0].productId, 3);
  } finally { db.close(); }
});

test('Telegram identity cannot become Admin; trusted owner identity remains independent in a dual session', async () => {
  const db = database();
  try {
    await enable();
    const customer = await login('333', { claims: { name: 'owner@example.test', email: 'owner@example.test', isAdmin: true, provider: 'chatgpt' } });
    const asCustomer = request('/api/admin/telegram', { enabled: false, clientId: '' }, { cookie: customer.cookie });
    const session = await commerce.sessionData(asCustomer);
    assert.equal(session.user.provider, 'telegram');
    assert.equal(session.user.email, '');
    assert.equal(session.isAdmin, false);
    assert.equal(session.adminUser, null);
    for (const action of [commerce.adminTelegramData, commerce.updateTelegramSettings, commerce.adminContentData, commerce.saveContent]) {
      assert.equal((await commerce.api(() => action(asCustomer))).status, 401);
    }
    const owner = request('/api/admin/telegram', {}, { cookie: customer.cookie, gateway: 'owner' });
    const dual = await commerce.sessionData(owner);
    assert.equal(dual.user.userId, 'telegram:333');
    assert.equal(dual.isAdmin, true);
    assert.equal(dual.adminUser.userId, 'owner-subject');
    assert.equal(dual.adminUser.provider, 'chatgpt');
    assert.equal((await commerce.accountData(owner)).isAdmin, true);
    assert.equal((await commerce.adminTelegramData(owner)).clientId, '1234567890');
  } finally { db.close(); }
});

test('new login rotates browser session, and same-origin logout revokes the token and clears both cookies', async () => {
  const db = database();
  try {
    await enable();
    const old = await login('444');
    const replacement = await login('444', { oldCookie: old.cookie });
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: old.cookie })), null);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_customer_sessions').get().count, 1);
    const crossSite = await api(telegram.logoutTelegram, request('/api/auth/telegram/logout', {}, { cookie: replacement.cookie, headers: { origin: 'https://attacker.example' } }));
    assert.equal(crossSite.status, 403);
    assert.ok(await telegram.readTelegramUser(request('/api/session', {}, { cookie: replacement.cookie })));
    const response = await api(telegram.logoutTelegram, request('/api/auth/telegram/logout', {}, { cookie: replacement.cookie }));
    assert.equal(response.status, 200);
    assert.equal(response.headers.getSetCookie().length, 2);
    assert.ok(response.headers.getSetCookie().every(value => value.includes('Max-Age=0')));
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: replacement.cookie })), null);
  } finally { db.close(); }
});

test('disabling Telegram or replacing the bot revokes affected sessions and challenges', async () => {
  const db = database();
  try {
    await enable();
    const customer = await login('555');
    await start();
    await telegram.saveTelegramConfig({ enabled: false, clientId: '1234567890' });
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_customer_sessions').get().count, 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_login_challenges').get().count, 0);
    assert.deepEqual(await telegram.publicTelegramConfig(), { enabled: false, clientId: null });
    await enable();
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: customer.cookie })), null);
    const next = await login('555');
    await telegram.saveTelegramConfig({ enabled: true, clientId: '9876543210' });
    assert.equal(await telegram.readTelegramUser(request('/api/session', {}, { cookie: next.cookie })), null);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM telegram_customer_sessions').get().count, 0);
  } finally { db.close(); }
});
