import type { ContentDefinition, ContentParams, SiteContent } from './types';

export const MAX_CONTENT_BYTES = 350_000;
export type ContentDefinitionMap = Readonly<Record<string, ContentDefinition>>;

export class ContentValidationError extends Error {
  constructor(message: string, public code = 'INVALID_CONTENT', public status = 400) {
    super(message);
    this.name = 'ContentValidationError';
  }
}

const hasOwn = (object: object, key: PropertyKey) => Object.prototype.hasOwnProperty.call(object, key);
const unsafeKeys = new Set(['__proto__', 'prototype', 'constructor']);

export function contentPlaceholders(value: string): string[] {
  return [...new Set(Array.from(value.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g), match => match[1]))].sort();
}

export function contentLimit(definition: ContentDefinition): number {
  return definition.maxLength ?? (definition.kind === 'image' || definition.kind === 'url' ? 2000 : 4000);
}

export function safeContentUrl(value: string): boolean {
  if (!value || /[\s\u0000-\u001f\u007f<>"'`\\]/.test(value)) return false;
  // A leading slash always stays on this Site; encoded slashes/backslashes at
  // the start are rejected too so browsers cannot reinterpret an authority.
  if (value.startsWith('/')) {
    try {
      const decoded = decodeURIComponent(value);
      if (decoded.startsWith('//') || decoded.includes('\\') || /[\u0000-\u001f\u007f]/.test(decoded)) return false;
      return new URL(value, 'https://content.local').origin === 'https://content.local';
    } catch { return false; }
  }
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

function plainRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function validateContentValues(value: unknown, definitions: ContentDefinitionMap): Record<string, string> {
  if (!plainRecord(value)) throw new ContentValidationError('អត្ថបទគេហទំព័រត្រូវតែជាបញ្ជីកូនសោ និងអត្ថបទ។');
  const result: Record<string, string> = Object.create(null);
  for (const key of Object.keys(value)) {
    if (unsafeKeys.has(key) || !hasOwn(definitions, key)) {
      throw new ContentValidationError(`មិនស្គាល់ទីតាំងអត្ថបទ «${key}»។ សូមផ្ទុកទំព័រឡើងវិញ។`, 'UNKNOWN_CONTENT_KEY');
    }
    const definition = definitions[key];
    const text = value[key];
    if (typeof text !== 'string') throw new ContentValidationError(`«${definition.label}» ត្រូវតែជាអត្ថបទ។`);
    const allowEmpty = definition.allowEmpty === true || definition.defaultValue === '';
    if ((!allowEmpty && !text.trim()) || text.length > contentLimit(definition)) {
      throw new ContentValidationError(`«${definition.label}» ត្រូវមាន ${allowEmpty ? '0' : '1'}–${contentLimit(definition)} តួអក្សរ។`, 'CONTENT_LENGTH');
    }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
      throw new ContentValidationError(`«${definition.label}» មានតួអក្សរដែលមិនអាចប្រើបាន។`);
    }
    if (text && (definition.kind === 'image' || definition.kind === 'url') && !safeContentUrl(text)) {
      throw new ContentValidationError(`«${definition.label}» ត្រូវប្រើតំណ HTTPS ឬផ្លូវរូបភាពដែលចាប់ផ្តើមដោយ /។`, 'UNSAFE_CONTENT_URL');
    }
    const expected = contentPlaceholders(definition.defaultValue);
    const supplied = contentPlaceholders(text);
    if (expected.length !== supplied.length || expected.some((token, index) => token !== supplied[index])) {
      throw new ContentValidationError(`«${definition.label}» ត្រូវរក្សាអថេរ ${expected.map(token => `{${token}}`).join(', ') || 'ដូចអត្ថបទដើម'}។`, 'CONTENT_PLACEHOLDERS');
    }
    // Exact default values are resets, not permanent copies of a default.
    if (text !== definition.defaultValue) result[key] = text;
  }
  if (new TextEncoder().encode(JSON.stringify(result)).byteLength > MAX_CONTENT_BYTES) {
    throw new ContentValidationError('អត្ថបទសរុបធំពេក។ សូមកាត់បន្ថយអត្ថបទ ហើយរក្សាទុកម្ដងទៀត។', 'CONTENT_TOO_LARGE', 413);
  }
  return result;
}

export function validateContentUpdate(value: unknown, definitions: ContentDefinitionMap): {revision: number; values: Record<string, string>} {
  if (!plainRecord(value)) throw new ContentValidationError('ត្រូវផ្ញើព័ត៌មានអត្ថបទជាទម្រង់ត្រឹមត្រូវ។');
  if (Object.keys(value).some(key => key !== 'revision' && key !== 'values')) {
    throw new ContentValidationError('ព័ត៌មានកែអត្ថបទមានកូនសោដែលមិនអាចប្រើបាន។');
  }
  if (typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision) || value.revision < 0 || value.revision >= Number.MAX_SAFE_INTEGER) {
    throw new ContentValidationError('កំណែអត្ថបទមិនត្រឹមត្រូវ។ សូមផ្ទុកទំព័រឡើងវិញ។', 'INVALID_CONTENT_REVISION');
  }
  return {revision: value.revision, values: validateContentValues(value.values, definitions)};
}

/** Safe hydration of public data. Invalid overrides never replace built-in copy. */
export function normalizeContentState(value: unknown, definitions: ContentDefinitionMap): SiteContent | null {
  if (!plainRecord(value) || value.schemaVersion !== 1 || typeof value.revision !== 'number' ||
      !Number.isSafeInteger(value.revision) || value.revision < 0 || !plainRecord(value.values)) return null;
  const values: Record<string, string> = Object.create(null);
  for (const key of Object.keys(value.values)) {
    if (!hasOwn(definitions, key) || unsafeKeys.has(key)) continue;
    try {
      const candidate = validateContentValues({[key]: value.values[key]}, definitions);
      if (hasOwn(candidate, key)) values[key] = candidate[key];
    } catch { /* Keep the known default when stored or cached text is invalid. */ }
  }
  return {schemaVersion: 1, revision: value.revision, values};
}

export function renderContentValue(content: SiteContent, key: string, definitions: ContentDefinitionMap, params: ContentParams = {}): string {
  const template = hasOwn(content.values, key) ? content.values[key] : definitions[key]?.defaultValue ?? key;
  return template.replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (match, name: string) => hasOwn(params, name) ? String(params[name]) : match);
}
