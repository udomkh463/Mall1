import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const directory = mkdtempSync(join(tmpdir(), 'dom-mall-auth-paths-'));
const source = readFileSync(new URL('../lib/auth-paths.ts', import.meta.url), 'utf8');
writeFileSync(join(directory, 'auth-paths.mjs'), ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText);
const { safeRelativeReturnPath, signInPath, signOutPath, loginPath } = await import(pathToFileURL(join(directory, 'auth-paths.mjs')));
process.on('exit', () => rmSync(directory, { recursive: true, force: true }));

test('login preserves product, checkout, and Admin destinations including hashes', () => {
  for (const destination of ['/cwap#/pages/goods_detail/goods_detail?gid=21510', '/#/checkout', '/admin#content', '/admin?view=products#products']) {
    assert.equal(safeRelativeReturnPath(destination), destination);
    assert.equal(new URL(signInPath(destination), 'https://store.example').searchParams.get('return_to'), destination);
    assert.equal(new URL(loginPath(destination), 'https://store.example').searchParams.get('return_to'), destination);
  }
});

test('external, protocol-relative, backslash, and control-character redirects stay on the Site', () => {
  for (const value of ['https://outside.example', '//outside.example', '/\\outside.example', '/%2f%2foutside.example', 'javascript:alert(1)', '/ok\n//outside.example', undefined, null, 9]) {
    assert.equal(safeRelativeReturnPath(value), '/');
  }
});

test('reserved authentication paths cannot create redirect loops', () => {
  for (const value of ['/signin-with-chatgpt', '/signin-with-chatgpt/', '/signout-with-chatgpt?return_to=/', '/callback#x', '/%63allback', '/api/auth/telegram/challenge', '/api/auth/telegram/verify', '/api/%61uth/telegram/logout']) {
    assert.equal(safeRelativeReturnPath(value), '/');
  }
});

test('switch-account sign-out returns to the local login page with the original Admin destination', () => {
  const returnTo = loginPath('/admin#content');
  const logout = new URL(signOutPath(returnTo), 'https://store.example');
  assert.equal(logout.pathname, '/signout-with-chatgpt');
  assert.equal(logout.searchParams.get('return_to'), returnTo);
  assert.equal(new URL(returnTo, 'https://store.example').searchParams.get('return_to'), '/admin#content');
});
