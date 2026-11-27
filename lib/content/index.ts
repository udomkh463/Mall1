import { STOREFRONT_CONTENT } from './storefront';
import { ADMIN_CONTENT } from './admin';
import { LOGIN_CONTENT } from './login';
import { TELEGRAM_ADMIN_CONTENT } from './telegram-admin';
import type { ContentDefinition, ContentParams, SiteContent } from './types';
import { normalizeContentState, renderContentValue } from './validation';

export type { ContentDefinition, ContentParams, SiteContent } from './types';
export { contentLimit, contentPlaceholders, ContentValidationError, MAX_CONTENT_BYTES, safeContentUrl, validateContentUpdate, validateContentValues } from './validation';

export const CONTENT_DEFINITIONS: readonly ContentDefinition[] = [
  ...STOREFRONT_CONTENT,
  ...ADMIN_CONTENT,
  ...LOGIN_CONTENT,
  ...TELEGRAM_ADMIN_CONTENT,
];

const definitions: Record<string, ContentDefinition> = Object.create(null);
for (const definition of CONTENT_DEFINITIONS) {
  if (!/^[A-Za-z][A-Za-z0-9_.-]{0,159}$/.test(definition.key) ||
      ['__proto__', 'constructor', 'prototype'].includes(definition.key) ||
      Object.prototype.hasOwnProperty.call(definitions, definition.key)) {
    throw new Error(`Invalid or duplicate content key: ${definition.key}`);
  }
  definitions[definition.key] = definition;
}
export const CONTENT_BY_KEY: Readonly<Record<string, ContentDefinition>> = Object.freeze(definitions);
export const EMPTY_SITE_CONTENT: SiteContent = Object.freeze({schemaVersion: 1, revision: 0, values: Object.freeze({})});

export function normalizeContent(value: unknown): SiteContent | null {
  return normalizeContentState(value, CONTENT_BY_KEY);
}

export function renderContent(content: SiteContent, key: string, params?: ContentParams): string {
  return renderContentValue(content, key, CONTENT_BY_KEY, params);
}
