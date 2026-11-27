import { ApiError } from './validation';

const PRODUCTION_KEY = 'e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d';
const MAX_AGE_SECONDS = 600;
export type MiniAppIdentity = { subject: string; displayName: string };

function invalid(): never {
  throw new ApiError(401, 'Telegram Mini App authentication failed.', 'TELEGRAM_INIT_DATA_INVALID');
}
function decodeHex(value: string): Uint8Array<ArrayBuffer> {
  if (!/^[a-f0-9]{64}$/i.test(value)) return invalid();
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}
function base64url(value: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]{86}$/.test(value)) return invalid();
  try {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/') + '==');
    if (binary.length !== 64) return invalid();
    return Uint8Array.from(binary, ch => ch.charCodeAt(0));
  } catch { return invalid(); }
}

/** Validate signed Telegram WebApp.initData without trusting initDataUnsafe. */
export async function verifyMiniAppInitData(raw: unknown, botId: string): Promise<MiniAppIdentity> {
  if (typeof raw !== 'string' || !raw || raw.length > 16000 || !/^[1-9]\d{0,15}$/.test(botId)) return invalid();
  const params = new URLSearchParams(raw);
  const unique = new Map<string, string>();
  for (const [key, value] of params) {
    if (!/^[a-z_]{2,40}$/.test(key) || unique.has(key)) return invalid();
    unique.set(key, value);
  }
  const signature = unique.get('signature');
  const authDate = unique.get('auth_date');
  const userText = unique.get('user');
  if (!signature || !authDate || !userText || !/^[1-9]\d{0,12}$/.test(authDate)) return invalid();
  const now = Math.floor(Date.now() / 1000);
  const created = Number(authDate);
  if (!Number.isSafeInteger(created) || created > now + 30 || created < now - MAX_AGE_SECONDS) return invalid();
  const signedFields = [...unique.entries()]
    .filter(([key]) => key !== 'hash' && key !== 'signature')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => key + '=' + value)
    .join('\n');
  const signed = new TextEncoder().encode(botId + ':WebAppData\n' + signedFields);
  try {
    const key = await crypto.subtle.importKey('raw', decodeHex(PRODUCTION_KEY), { name: 'Ed25519' }, false, ['verify']);
    if (!await crypto.subtle.verify('Ed25519', key, base64url(signature), signed)) return invalid();
  } catch { return invalid(); }
  let user: Record<string, unknown>;
  try {
    const value: unknown = JSON.parse(userText);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid();
    user = value as Record<string, unknown>;
  } catch { return invalid(); }
  const id = user.id;
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) return invalid();
  const name = [user.first_name, user.last_name].filter(value => typeof value === 'string').join(' ')
    .replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100);
  return { subject: String(id), displayName: name || 'Telegram ' + id };
}
