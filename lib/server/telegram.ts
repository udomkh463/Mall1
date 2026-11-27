import { env, type D1Database, type D1PreparedStatement } from './local-env';
import type { User } from './types';
import { ApiError } from './validation';
import { randomToken, tokenHash, verifyTelegramIdToken } from './telegram-crypto';
import { verifyMiniAppInitData } from './telegram-miniapp';

const CONFIG_KEY = 'telegram-login';
const CHALLENGE_COOKIE = '__Host-dom_mall_tg_challenge';
const SESSION_COOKIE = '__Host-dom_mall_tg_session';
const CHALLENGE_SECONDS = 600;
const SESSION_SECONDS = 30 * 24 * 60 * 60;
type TelegramConfig = { enabled: boolean; clientId: string | null };
type Challenge = { token_hash: string; nonce: string; client_id: string; created_at: number; expires_at: number };

function database(): D1Database {
  if (!env.DB) throw new ApiError(503, 'Store sign-in is temporarily unavailable.', 'STORAGE_UNAVAILABLE');
  return env.DB;
}

function clientId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return /^[1-9]\d{0,15}$/.test(text) && Number.isSafeInteger(Number(text)) ? text : null;
}

export async function telegramConfig(): Promise<TelegramConfig> {
  const row = await database().prepare('SELECT payload FROM configuration WHERE key=?').bind(CONFIG_KEY).first<{ payload: string }>();
  if (row) {
    try {
      const saved: unknown = JSON.parse(row.payload);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return { enabled: false, clientId: null };
      const value = saved as Record<string, unknown>;
      const id = clientId(value.clientId);
      return { enabled: value.enabled === true && !!id, clientId: id };
    } catch { return { enabled: false, clientId: null }; }
  }
  const id = clientId(env.TELEGRAM_CLIENT_ID);
  return { enabled: !!id, clientId: id };
}

export async function publicTelegramConfig(): Promise<TelegramConfig> {
  const config = await telegramConfig();
  return { enabled: config.enabled, clientId: config.enabled ? config.clientId : null };
}

export async function saveTelegramConfig(input: Record<string, unknown>): Promise<TelegramConfig> {
  if (typeof input.enabled !== 'boolean' || typeof input.clientId !== 'string'
    || Object.keys(input).some(key => key !== 'enabled' && key !== 'clientId')) {
    throw new ApiError(400, 'Provide a Telegram Client ID and an enabled setting.', 'INVALID_REQUEST');
  }
  const id = clientId(input.clientId);
  if ((input.enabled || input.clientId.trim()) && !id) throw new ApiError(400, 'Enter the numeric Client ID from Telegram BotFather.', 'INVALID_REQUEST');
  const config = { enabled: input.enabled, clientId: id };
  const db = database();
  const statements = [db.prepare('INSERT INTO configuration(key,payload) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload')
    .bind(CONFIG_KEY, JSON.stringify(config))];
  // Disabling login or replacing the bot also revokes affected browser sessions.
  for (const table of ['telegram_customer_sessions', 'telegram_login_challenges']) {
    statements.push(config.enabled && config.clientId
      ? db.prepare(`DELETE FROM ${table} WHERE client_id<>?`).bind(config.clientId)
      : db.prepare(`DELETE FROM ${table}`));
  }
  await db.batch(statements);
  return config;
}

function cookie(request: Request, name: string): string | null {
  const values = (request.headers.get('cookie') || '').split(';').map(value => value.trim())
    .filter(value => value.startsWith(`${name}=`)).map(value => value.slice(name.length + 1));
  return values.length === 1 && /^[A-Za-z0-9_-]{43}$/.test(values[0]) ? values[0] : null;
}

function cookieValue(name: string, value: string, maxAge: number): string {
  return `${name}=${value}; Max-Age=${maxAge}; Path=/; Secure; HttpOnly; SameSite=Lax`;
}

function json(value: unknown, status = 200, cookies: string[] = []): Response {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
  for (const value of cookies) headers.append('Set-Cookie', value);
  return Response.json(value, { status, headers });
}

export async function telegramApi(action: () => Promise<Response>): Promise<Response> {
  try { return await action(); }
  catch (error) {
    if (error instanceof ApiError) return json({ error: error.message, code: error.code }, error.status);
    // Do not log tokens, request bodies, cookies, or provider responses.
    console.error('Telegram authentication could not complete.');
    return json({ error: 'Unable to complete sign-in. Please try again.', code: 'SERVER_ERROR' }, 500);
  }
}

export async function telegramJsonBody(request: Request): Promise<Record<string, unknown>> {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new ApiError(403, 'Please sign in from the store website.', 'ORIGIN_MISMATCH');
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new ApiError(415, 'Use JSON for this request.', 'JSON_REQUIRED');
  }
  const maximum = 24_000;
  if (!request.body || Number(request.headers.get('content-length')) > maximum) throw new ApiError(413, 'The sign-in request is too large.', 'INVALID_REQUEST');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const value = await reader.read();
      if (value.done) break;
      length += value.value.byteLength;
      if (length > maximum) { await reader.cancel(); throw new ApiError(413, 'The sign-in request is too large.', 'INVALID_REQUEST'); }
      chunks.push(value.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try {
    const result: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Expected object');
    return result as Record<string, unknown>;
  } catch { throw new ApiError(400, 'The sign-in request is invalid.', 'INVALID_REQUEST'); }
}

async function requireConfig(): Promise<{ enabled: true; clientId: string }> {
  const config = await telegramConfig();
  if (!config.enabled || !config.clientId) throw new ApiError(503, 'Telegram sign-in is not configured yet.', 'TELEGRAM_NOT_CONFIGURED');
  return { enabled: true, clientId: config.clientId };
}

export async function createTelegramChallenge(request: Request): Promise<Response> {
  const input = await telegramJsonBody(request);
  if (Object.keys(input).length) throw new ApiError(400, 'Start sign-in without account details.', 'INVALID_REQUEST');
  const config = await requireConfig();
  const db = database(), now = Math.floor(Date.now() / 1000);
  const previous = cookie(request, CHALLENGE_COOKIE);
  if (previous) {
    const hash = await tokenHash(previous);
    const existing = await db.prepare('SELECT token_hash,nonce,client_id,created_at,expires_at FROM telegram_login_challenges WHERE token_hash=? AND expires_at>? AND client_id=?')
      .bind(hash, now + 60, config.clientId).first<Challenge>();
    if (existing) return json({ nonce: existing.nonce, clientId: existing.client_id, expiresAt: existing.expires_at });
    await db.prepare('DELETE FROM telegram_login_challenges WHERE token_hash=?').bind(hash).run();
  }
  const token = randomToken(), nonce = randomToken(), expiresAt = now + CHALLENGE_SECONDS;
  await db.batch([
    db.prepare('DELETE FROM telegram_login_challenges WHERE expires_at<=?').bind(now),
    db.prepare('DELETE FROM telegram_customer_sessions WHERE expires_at<=?').bind(now),
    db.prepare('INSERT INTO telegram_login_challenges(token_hash,nonce,client_id,created_at,expires_at) VALUES(?,?,?,?,?)')
      .bind(await tokenHash(token), nonce, config.clientId, now, expiresAt),
  ]);
  return json({ nonce, clientId: config.clientId, expiresAt }, 200, [cookieValue(CHALLENGE_COOKIE, token, CHALLENGE_SECONDS)]);
}

export async function verifyTelegramLogin(request: Request): Promise<Response> {
  const input = await telegramJsonBody(request);
  if (Object.keys(input).some(key => key !== 'idToken')) throw new ApiError(400, 'Provide only the Telegram ID token.', 'INVALID_REQUEST');
  const config = await requireConfig();
  const token = cookie(request, CHALLENGE_COOKIE);
  const challengeError = () => new ApiError(401, 'This sign-in request has expired. Please start again.', 'TELEGRAM_CHALLENGE_EXPIRED');
  if (!token) throw challengeError();
  const hash = await tokenHash(token), db = database(), now = Math.floor(Date.now() / 1000);
  const challenge = await db.prepare('SELECT token_hash,nonce,client_id,created_at,expires_at FROM telegram_login_challenges WHERE token_hash=? AND expires_at>? AND client_id=?')
    .bind(hash, now, config.clientId).first<Challenge>();
  if (!challenge) throw challengeError();
  const identity = await verifyTelegramIdToken(input.idToken, config.clientId, challenge.nonce, challenge.created_at);
  // Consume atomically after signature verification. Concurrent/replayed POSTs
  // cannot both create sessions for the same browser-bound login challenge.
  const consumed = await db.prepare('DELETE FROM telegram_login_challenges WHERE token_hash=? AND nonce=? AND client_id=? AND expires_at>? RETURNING token_hash')
    .bind(hash, challenge.nonce, config.clientId, Math.floor(Date.now() / 1000)).first<{ token_hash: string }>();
  if (!consumed) throw challengeError();
  // Configuration may have changed while the public key request was in flight.
  const current = await requireConfig();
  if (current.clientId !== config.clientId) throw challengeError();
  const sessionToken = randomToken(), userId = `telegram:${identity.subject}`;
  const startedAt = Math.floor(Date.now() / 1000), expiresAt = startedAt + SESSION_SECONDS;
  const statements = [
    db.prepare('INSERT INTO accounts(user_id,profile,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO NOTHING')
      .bind(userId, JSON.stringify({ name: identity.displayName, phone: '' }), new Date().toISOString()),
    db.prepare('INSERT INTO telegram_customer_sessions(token_hash,user_id,display_name,client_id,created_at,expires_at) VALUES(?,?,?,?,?,?)')
      .bind(await tokenHash(sessionToken), userId, identity.displayName, config.clientId, startedAt, expiresAt),
  ];
  const oldSession = cookie(request, SESSION_COOKIE);
  if (oldSession) statements.push(db.prepare('DELETE FROM telegram_customer_sessions WHERE token_hash=?').bind(await tokenHash(oldSession)));
  await db.batch(statements);
  return json({ ok: true }, 200, [cookieValue(SESSION_COOKIE, sessionToken, SESSION_SECONDS), cookieValue(CHALLENGE_COOKIE, '', 0)]);
}

export async function readTelegramUser(request: Request): Promise<User | null> {
  const token = cookie(request, SESSION_COOKIE);
  if (!token) return null;
  const config = await telegramConfig();
  if (!config.enabled || !config.clientId) return null;
  const row = await database().prepare('SELECT user_id,display_name FROM telegram_customer_sessions WHERE token_hash=? AND expires_at>? AND client_id=?')
    .bind(await tokenHash(token), Math.floor(Date.now() / 1000), config.clientId).first<{ user_id: string; display_name: string }>();
  if (!row || !/^telegram:[1-9]\d{0,63}$/.test(row.user_id)) return null;
  return { userId: row.user_id, email: '', displayName: row.display_name, provider: 'telegram' };
}

export async function logoutTelegram(request: Request): Promise<Response> {
  const input = await telegramJsonBody(request);
  if (Object.keys(input).length) throw new ApiError(400, 'Sign out without account details.', 'INVALID_REQUEST');
  const db = database();
  const sessionToken = cookie(request, SESSION_COOKIE), challengeToken = cookie(request, CHALLENGE_COOKIE);
  const statements: D1PreparedStatement[] = [];
  if (sessionToken) statements.push(db.prepare('DELETE FROM telegram_customer_sessions WHERE token_hash=?').bind(await tokenHash(sessionToken)));
  if (challengeToken) statements.push(db.prepare('DELETE FROM telegram_login_challenges WHERE token_hash=?').bind(await tokenHash(challengeToken)));
  if (statements.length) await db.batch(statements);
  return json({ ok: true }, 200, [cookieValue(SESSION_COOKIE, '', 0), cookieValue(CHALLENGE_COOKIE, '', 0)]);
}

export async function telegramConfigResponse(): Promise<Response> { return json(await publicTelegramConfig()); }

/**
 * Authenticate directly from the Telegram Mini App's signed launch data.
 * The Telegram user ID becomes a stable customer identity after signature verification.
 * This does not grant management access, which still requires the ChatGPT owner login.
 */
export async function signInFromTelegramMiniApp(request: Request): Promise<Response> {
  const input = await telegramJsonBody(request);
  if (Object.keys(input).length !== 1 || typeof input.initData !== 'string') {
    throw new ApiError(400, 'Provide only the Telegram Mini App initData.', 'INVALID_REQUEST');
  }
  const config = await requireConfig();
  const identity = await verifyMiniAppInitData(input.initData, config.clientId);
  // Recheck configuration before accepting a freshly verified identity.
  const current = await requireConfig();
  if (current.clientId !== config.clientId) {
    throw new ApiError(401, 'Telegram bot configuration changed.', 'TELEGRAM_INIT_DATA_INVALID');
  }
  const now = Math.floor(Date.now() / 1000);
  const sessionToken = randomToken(), userId = 'telegram:' + identity.subject;
  const db = database();
  const statements: D1PreparedStatement[] = [
    db.prepare('INSERT INTO accounts(user_id,profile,updated_at) VALUES(?,?,?) ON CONFLICT(user_id) DO NOTHING')
      .bind(userId, JSON.stringify({ name: identity.displayName, phone: '' }), new Date().toISOString()),
    db.prepare('INSERT INTO telegram_customer_sessions(token_hash,user_id,display_name,client_id,created_at,expires_at) VALUES(?,?,?,?,?,?)')
      .bind(await tokenHash(sessionToken), userId, identity.displayName, config.clientId, now, now + SESSION_SECONDS),
  ];
  const oldSession = cookie(request, SESSION_COOKIE);
  if (oldSession) {
    statements.push(db.prepare('DELETE FROM telegram_customer_sessions WHERE token_hash=?').bind(await tokenHash(oldSession)));
  }
  await db.batch(statements);
  return json({ ok: true }, 200, [cookieValue(SESSION_COOKIE, sessionToken, SESSION_SECONDS)]);
}
