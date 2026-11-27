import { ApiError } from './validation';

const TELEGRAM_ISSUER = 'https://oauth.telegram.org';
const TELEGRAM_JWKS = `${TELEGRAM_ISSUER}/.well-known/jwks.json`;
const MAX_TOKEN_BYTES = 20_000;
const MAX_JWKS_BYTES = 64_000;
const KEY_CACHE_SECONDS = 900;
type PublicKey = JsonWebKey & { kid?: string };
type KeyCache = { keys: PublicKey[]; expiresAt: number; fetchedAt: number };
let cachedKeys: KeyCache | null = null;
let loadingKeys: Promise<KeyCache> | null = null;

export function randomToken(): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)));
}

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function tokenHash(value: string): Promise<string> {
  return base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
}

function invalidToken(): never {
  throw new ApiError(401, 'Telegram could not verify this sign-in. Please try again.', 'TELEGRAM_TOKEN_INVALID');
}

function decodeSegment(value: string): Uint8Array<ArrayBuffer> {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value) || value.length % 4 === 1) return invalidToken();
  try {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    if (base64Url(bytes) !== value) return invalidToken();
    return bytes;
  } catch { return invalidToken(); }
}

function objectSegment(segment: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(decodeSegment(segment)));
    if (!value || typeof value !== 'object' || Array.isArray(value)) return invalidToken();
    return value as Record<string, unknown>;
  } catch { return invalidToken(); }
}

async function boundedText(response: Response, maximum: number): Promise<string> {
  if (Number(response.headers.get('content-length')) > maximum || !response.body) throw new Error('Invalid key response');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const result = await reader.read();
      if (result.done) break;
      length += result.value.byteLength;
      if (length > maximum) { await reader.cancel(); throw new Error('Key response too large'); }
      chunks.push(result.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

async function getKeys(refresh = false): Promise<PublicKey[]> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedKeys && cachedKeys.expiresAt > now && (!refresh || now - cachedKeys.fetchedAt < 10)) return cachedKeys.keys;
  if (!loadingKeys) {
    loadingKeys = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(TELEGRAM_JWKS, { headers: { accept: 'application/json' }, signal: controller.signal, redirect: 'error' });
        if (!response.ok) throw new Error('Key endpoint unavailable');
        const raw: unknown = JSON.parse(await boundedText(response, MAX_JWKS_BYTES));
        if (!raw || typeof raw !== 'object' || !('keys' in raw) || !Array.isArray(raw.keys) || raw.keys.length > 30) throw new Error('Invalid keys');
        const keys = raw.keys.filter((key): key is PublicKey => !!key && typeof key === 'object' && !Array.isArray(key)
          && key.kty === 'RSA' && typeof key.kid === 'string' && key.kid.length > 0 && key.kid.length <= 128
          && typeof key.n === 'string' && key.n.length >= 300 && key.n.length <= 1500 && typeof key.e === 'string'
          && key.e.length <= 16 && (key.use === undefined || key.use === 'sig')
          && (key.alg === undefined || key.alg === 'RS256')
          && (key.key_ops === undefined || Array.isArray(key.key_ops) && key.key_ops.includes('verify'))
          && key.d === undefined && key.p === undefined && key.q === undefined);
        if (!keys.length || new Set(keys.map(key => key.kid)).size !== keys.length) throw new Error('No unambiguous signing keys');
        return { keys, expiresAt: now + KEY_CACHE_SECONDS, fetchedAt: now };
      } finally { clearTimeout(timeout); }
    })();
  }
  try {
    cachedKeys = await loadingKeys;
    return cachedKeys.keys;
  } catch {
    throw new ApiError(503, 'Telegram sign-in is temporarily unavailable. Please try again.', 'TELEGRAM_KEYS_UNAVAILABLE');
  } finally { loadingKeys = null; }
}

async function validSignature(key: PublicKey, signature: Uint8Array<ArrayBuffer>, data: Uint8Array<ArrayBuffer>): Promise<boolean> {
  try {
    const imported = await crypto.subtle.importKey('jwk', key, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return crypto.subtle.verify('RSASSA-PKCS1-v1_5', imported, signature, data);
  } catch { return false; }
}

export type VerifiedTelegramIdentity = { subject: string; displayName: string };

/** Verify the provider signature and a fresh, browser-bound server nonce. */
export async function verifyTelegramIdToken(token: unknown, clientId: string, nonce: string, challengeCreatedAt: number): Promise<VerifiedTelegramIdentity> {
  if (typeof token !== 'string' || token.length > MAX_TOKEN_BYTES) return invalidToken();
  const parts = token.split('.');
  if (parts.length !== 3) return invalidToken();
  const header = objectSegment(parts[0]);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid || header.kid.length > 128
    || header.crit !== undefined || header.b64 !== undefined || header.jku !== undefined || header.jwk !== undefined
    || header.x5u !== undefined || header.typ !== undefined && header.typ !== 'JWT') return invalidToken();
  const claims = objectSegment(parts[1]);
  const signature = decodeSegment(parts[2]);
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  let key = (await getKeys()).find(candidate => candidate.kid === header.kid);
  let verified = key ? await validSignature(key, signature, signed) : false;
  if (!verified) {
    key = (await getKeys(true)).find(candidate => candidate.kid === header.kid);
    verified = key ? await validSignature(key, signature, signed) : false;
  }
  if (!verified) return invalidToken();
  const now = Math.floor(Date.now() / 1000);
  const audiences = typeof claims.aud === 'string' ? [claims.aud] : claims.aud;
  if (claims.iss !== TELEGRAM_ISSUER || !Array.isArray(audiences) || !audiences.includes(clientId)
    || audiences.some(value => typeof value !== 'string') || audiences.length > 1 && claims.azp !== clientId
    || claims.azp !== undefined && claims.azp !== clientId
    || typeof claims.sub !== 'string' || !/^[1-9]\d{0,63}$/.test(claims.sub)
    || typeof claims.iat !== 'number' || !Number.isSafeInteger(claims.iat)
    || typeof claims.exp !== 'number' || !Number.isSafeInteger(claims.exp)
    || claims.exp <= now || claims.exp <= claims.iat || claims.iat > now + 30
    || claims.iat < challengeCreatedAt - 30 || claims.iat < now - 630
    || claims.nonce !== nonce
    || claims.nbf !== undefined && (typeof claims.nbf !== 'number' || !Number.isSafeInteger(claims.nbf) || claims.nbf > now + 30)) return invalidToken();
  const label = typeof claims.name === 'string' ? claims.name : [claims.given_name, claims.family_name].filter(value => typeof value === 'string').join(' ');
  const displayName = label.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100) || `Telegram ${claims.sub}`;
  return { subject: claims.sub, displayName };
}
