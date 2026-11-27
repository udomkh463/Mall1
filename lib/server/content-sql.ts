import type { SiteContent } from '../content/types';

/** One atomic statement per save: stale editors cannot overwrite newer content. */
export function contentSaveStatement(expectedRevision: number, content: SiteContent): {sql: string; args: (string | number)[]} {
  const payload = JSON.stringify(content);
  return expectedRevision === 0
    ? {
      sql: "INSERT INTO configuration(key,payload) VALUES('content',?) ON CONFLICT(key) DO NOTHING RETURNING payload",
      args: [payload],
    }
    : {
      sql: "UPDATE configuration SET payload=? WHERE key='content' AND json_extract(payload,'$.schemaVersion')=1 AND json_extract(payload,'$.revision')=? RETURNING payload",
      args: [payload, expectedRevision],
    };
}
