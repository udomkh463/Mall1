import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, writeFileSync, mkdtempSync, mkdirSync, readdirSync, existsSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve, dirname, join, relative, extname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import ts from 'typescript';

// Exercise the real commerce functions against an isolated SQLite-backed D1
// adapter. Trusted request headers below are test fixtures only; no live Site
// identity, database, runtime secret or network request is used.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const temp = mkdtempSync(join(tmpdir(), 'dom-mall-content-'));
const runtimePath = join(temp, 'runtime.mjs');
writeFileSync(runtimePath, 'export const env = {};');
const compiled = new Map();
function compile(sourcePath) {
  const absolute = resolve(sourcePath);
  if (compiled.has(absolute)) return compiled.get(absolute);
  const destination = join(temp, relative(root, absolute) + '.mjs');
  compiled.set(absolute, destination);
  mkdirSync(dirname(destination), {recursive: true});
  if (extname(absolute) === '.json') {
    writeFileSync(destination, 'export default ' + JSON.stringify(JSON.parse(readFileSync(absolute, 'utf8'))) + ';');
    return destination;
  }
  const source = readFileSync(absolute, 'utf8');
  let javascript = ts.transpileModule(source, {compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext}}).outputText;
  javascript = javascript.replace(/\bfrom\s+(['"])([^'"]+)\1/g, (statement, quote, specifier) => {
    let dependency;
    if (specifier === 'cloudflare:workers' || specifier === './local-env') dependency = runtimePath;
    else if (specifier.startsWith('.')) {
      const base = resolve(dirname(absolute), specifier);
      const file = [base, base + '.ts', join(base, 'index.ts')].find(candidate => existsSync(candidate) && !['', undefined].includes(extname(candidate)));
      if (!file) throw new Error('Cannot compile test dependency: ' + base);
      dependency = compile(file);
    } else return statement;
    let next = relative(dirname(destination), dependency).split('\\').join('/');
    if (!next.startsWith('.')) next = './' + next;
    return 'from ' + quote + next + quote;
  });
  writeFileSync(destination, javascript);
  return destination;
}
const commercePath = compile(join(root, 'lib/server/commerce.ts'));
const validationPath = compile(join(root, 'lib/content/validation.ts'));
const indexPath = compile(join(root, 'lib/content/index.ts'));
const {env} = await import(pathToFileURL(runtimePath));
const commerce = await import(pathToFileURL(commercePath));
const validation = await import(pathToFileURL(validationPath));
const {CONTENT_DEFINITIONS, CONTENT_BY_KEY} = await import(pathToFileURL(indexPath));
process.on('exit', () => rmSync(temp, {recursive: true, force: true}));

const definitions = Object.assign(Object.create(null), {
  title: {key: 'title', label: 'Title', group: 'home', defaultValue: 'A store', maxLength: 200},
  total: {key: 'total', label: 'Total', group: 'cart', defaultValue: '{count} products: {amount}'},
  image: {key: 'image', label: 'Image', group: 'media', defaultValue: '/images/default.webp', kind: 'image'},
  optional: {key: 'optional', label: 'Optional', group: 'home', defaultValue: '', allowEmpty: true},
});
function database() {
  const db = new DatabaseSync(':memory:');
  for (const filename of readdirSync(join(root, 'drizzle')).filter(name => name.endsWith('.sql'))) {
    db.exec(readFileSync(join(root, 'drizzle', filename), 'utf8'));
  }
  env.DB = {
    prepare(sql) {
      let values = [];
      return {
        bind(...args) { values = args; return this; },
        async first() { return db.prepare(sql).get(...values) || null; },
        async all() { return {results: db.prepare(sql).all(...values), success: true}; },
        async run() { const result = db.prepare(sql).run(...values); return {success: true, meta: {changes: Number(result.changes)}}; },
      };
    },
  };
  env.ADMIN_EMAIL = 'owner@example.test';
  return db;
}
function request(body = {revision: 0, values: {}}, options = {}) {
  const headers = new Headers({'content-type': 'application/json', origin: 'https://store.example.test'});
  if (options.actor !== 'anonymous') {
    headers.set('oai-authenticated-user-id', options.actor === 'customer' ? 'customer-user' : 'owner-user');
    headers.set('oai-authenticated-user-email', options.actor === 'customer' ? 'customer@example.test' : ' OWNER@EXAMPLE.TEST ');
  }
  for (const [key, value] of Object.entries(options.headers || {})) {
    if (value === null) headers.delete(key);
    else headers.set(key, value);
  }
  return new Request('https://store.example.test/api/admin/content', {method: 'PUT', headers, body: options.raw ?? JSON.stringify(body)});
}
async function responseFor(body, options) {
  return commerce.api(() => commerce.saveContent(request(body, options)));
}

test('content editor registry has real fields with unique stable keys', () => {
  assert.ok(CONTENT_DEFINITIONS.length > 0, 'The editor must expose real website content.');
  assert.equal(new Set(CONTENT_DEFINITIONS.map(entry => entry.key)).size, CONTENT_DEFINITIONS.length);
  const defaults = Object.fromEntries(CONTENT_DEFINITIONS.map(entry => [entry.key, entry.defaultValue]));
  assert.deepEqual({...validation.validateContentValues(defaults, CONTENT_BY_KEY)}, {}, 'Every registered default can be saved as a reset.');
});

test('text preserves whitespace, resets defaults, and renders markup as literal text', () => {
  const values = validation.validateContentValues({title: ' <img src=x onerror=alert(1)> ', optional: ''}, definitions);
  assert.equal(values.title, ' <img src=x onerror=alert(1)> ');
  const content = {schemaVersion: 1, revision: 1, values};
  const html = renderToStaticMarkup(createElement('p', null, validation.renderContentValue(content, 'title', definitions)));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(!html.includes('<img'));
  assert.deepEqual({...validation.validateContentValues({title: 'A store'}, definitions)}, {});
});

test('unknown keys, prototype keys, invalid types and oversized fields are rejected', () => {
  for (const bad of [{missing: 'text'}, JSON.parse('{"__proto__":"text"}'), {constructor: 'text'}, {title: {}}, {title: ''}, {title: 'x'.repeat(201)}]) {
    assert.throws(() => validation.validateContentValues(bad, definitions), validation.ContentValidationError);
  }
  assert.throws(() => validation.validateContentValues(Object.create({title: 'inherited'}), definitions));
  assert.throws(() => validation.validateContentUpdate({revision: -1, values: {}}, definitions));
  assert.throws(() => validation.validateContentUpdate({revision: Number.MAX_SAFE_INTEGER, values: {}}, definitions));
  assert.throws(() => validation.validateContentUpdate({revision: 0, values: {}, isAdmin: true}, definitions));
  assert.equal({}.polluted, undefined);
});

test('dynamic placeholders can move but cannot be removed, broken, or invented', () => {
  const values = validation.validateContentValues({total: 'Total {amount}, items {count}'}, definitions);
  assert.equal(validation.renderContentValue({schemaVersion: 1, revision: 1, values}, 'total', definitions, {count: 3, amount: '$12'}), 'Total $12, items 3');
  for (const text of ['{amount}', '{amount} {number}', '{amount} {count', '{amount} {count} {extra}']) {
    assert.throws(() => validation.validateContentValues({total: text}, definitions), error => error.code === 'CONTENT_PLACEHOLDERS');
  }
});

test('asset URLs allow local/HTTPS paths and reject active or ambiguous schemes', () => {
  for (const url of ['/images/photo.webp', '/images/photo%20one.webp', 'https://cdn.example.test/picture.png?width=800']) {
    assert.equal(validation.validateContentValues({image: url}, definitions).image, url);
  }
  for (const url of ['javascript:alert(1)', 'data:image/svg+xml,test', 'http://example.test/x.png', '//evil.example/x.png', '/\\evil.example/x.png', '/%2Fevil.example/x.png', 'https://owner:secret@example.test/x.png', 'https://example.test/x"onerror="x']) {
    assert.throws(() => validation.validateContentValues({image: url}, definitions), error => error.code === 'UNSAFE_CONTENT_URL');
  }
});

test('invalid cached overrides safely fall back to defaults', () => {
  const content = validation.normalizeContentState({schemaVersion: 1, revision: 4, values: {title: 'Edited', image: 'javascript:alert(1)', missing: 'hidden'}}, definitions);
  assert.equal(validation.renderContentValue(content, 'title', definitions), 'Edited');
  assert.equal(validation.renderContentValue(content, 'image', definitions), '/images/default.webp');
  assert.equal(Object.hasOwn(content.values, 'missing'), false);
  assert.equal(validation.normalizeContentState({schemaVersion: 1, revision: -1, values: {}}, definitions), null);
});

test('CMS reads/writes require owner identity; browser flags and customer identity grant no access', async () => {
  const db = database();
  try {
    const anonymous = await responseFor({revision: 0, values: {}, isAdmin: true}, {actor: 'anonymous', headers: {cookie: 'admin=true'}});
    assert.equal(anonymous.status, 401);
    const customer = await responseFor({revision: 0, values: {}, email: 'owner@example.test'}, {actor: 'customer'});
    assert.equal(customer.status, 403);
    const read = await commerce.api(() => commerce.adminContentData(request({}, {actor: 'customer'})));
    assert.equal(read.status, 403);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM configuration WHERE key='content'").get().count, 0);
    assert.deepEqual(await commerce.sessionData(request({}, {actor: 'anonymous'})), {user: null, isAdmin: false, adminUser: null, adminConfigured: true});
    assert.equal((await commerce.sessionData(request())).isAdmin, true);
    delete env.ADMIN_EMAIL;
    assert.equal((await commerce.sessionData(request())).adminConfigured, false);
    assert.equal((await commerce.sessionData(request())).isAdmin, false);
    assert.equal((await responseFor()).status, 403);
  } finally { db.close(); }
});

test('CMS write requires same-origin JSON and enforces a streaming byte limit', async () => {
  const db = database();
  try {
    for (const headers of [{origin: 'https://other.example.test'}, {origin: null}]) {
      assert.equal((await responseFor(undefined, {headers})).status, 403);
    }
    assert.equal((await responseFor(undefined, {headers: {'content-type': 'text/plain'}})).status, 415);
    assert.equal((await responseFor(undefined, {headers: {'content-type': 'application/jsonx'}})).status, 415);
    assert.equal((await responseFor(undefined, {raw: '{broken'})).status, 400);
    assert.equal((await responseFor(undefined, {raw: 'ខ'.repeat(120_000)})).status, 413);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM configuration WHERE key='content'").get().count, 0);
  } finally { db.close(); }
});

test('owner text edits round-trip, stale concurrent saves conflict, and resets persist', async () => {
  const definition = CONTENT_DEFINITIONS.find(entry => (!entry.kind || entry.kind === 'text') && validation.contentLimit(entry) >= 30 && !validation.contentPlaceholders(entry.defaultValue).length);
  assert.ok(definition, 'At least one normal editable text field is required.');
  const db = database();
  try {
    db.prepare("INSERT INTO configuration(key,payload) VALUES('settings',?)").run('{"brand":"untouched"}');
    assert.equal((await commerce.contentData()).content.revision, 0);
    const first = await responseFor({revision: 0, values: {[definition.key]: 'Updated website text'}});
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('cache-control'), 'no-store');
    assert.equal((await first.json()).content.revision, 1);
    assert.equal((await commerce.contentData()).content.values[definition.key], 'Updated website text');
    const competing = await Promise.all([
      responseFor({revision: 1, values: {[definition.key]: 'First editor text'}}),
      responseFor({revision: 1, values: {[definition.key]: 'Second editor text'}}),
    ]);
    assert.deepEqual(competing.map(response => response.status).sort(), [200, 409]);
    const rejected = competing.find(response => response.status === 409);
    assert.equal((await rejected.json()).code, 'CONTENT_CHANGED');
    const current = (await commerce.contentData()).content;
    assert.equal(current.revision, 2);
    assert.ok(['First editor text', 'Second editor text'].includes(current.values[definition.key]));
    const reset = await responseFor({revision: 2, values: {[definition.key]: definition.defaultValue}});
    assert.equal(reset.status, 200);
    assert.deepEqual((await reset.json()).content.values, {});
    assert.equal((await commerce.contentData()).content.revision, 3);
    assert.equal(db.prepare("SELECT payload FROM configuration WHERE key='settings'").get().payload, '{"brand":"untouched"}');
  } finally { db.close(); }
});

test('two initial editors create only one revision and stale saves cannot recreate missing content', async () => {
  const db = database();
  try {
    const initial = await Promise.all([responseFor({revision: 0, values: {}}), responseFor({revision: 0, values: {}})]);
    assert.deepEqual(initial.map(response => response.status).sort(), [200, 409]);
    assert.equal((await commerce.contentData()).content.revision, 1);
    db.prepare("DELETE FROM configuration WHERE key='content'").run();
    const stale = await responseFor({revision: 3, values: {}});
    assert.equal(stale.status, 409);
    assert.equal(db.prepare("SELECT COUNT(*) AS count FROM configuration WHERE key='content'").get().count, 0);
  } finally { db.close(); }
});
