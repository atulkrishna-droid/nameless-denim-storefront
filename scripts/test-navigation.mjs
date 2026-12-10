import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { shouldCloseDrawerForRouteChange } from '../src/utils/navigation.ts';

assert.equal(shouldCloseDrawerForRouteChange(false, '/', '/'), false, 'a closed drawer stays closed');
assert.equal(shouldCloseDrawerForRouteChange(true, '/', '/'), false, 'opening on the current route must not immediately close the drawer');
assert.equal(shouldCloseDrawerForRouteChange(true, '/', '/shop/'), true, 'navigating from an open drawer closes it');
assert.equal(shouldCloseDrawerForRouteChange(false, '/', '/shop/'), false, 'route changes do not reopen a closed drawer');
const header = await readFile(new URL('../src/components/layout/Header.tsx', import.meta.url), 'utf8');
assert.match(header, /shouldCloseDrawerForRouteChange\(menuOpen, previousPath, location\.pathname\)/, 'Header wires the route helper to pathname changes');
assert.match(header, /onClick=\{\(\) => setMenuOpen\(\(open\) => !open\)\}/, 'menu trigger toggles repeatedly');
assert.match(header, /aria-expanded=\{menuOpen\}/, 'menu state is announced accessibly');
assert.match(header, /event\.key === 'Escape'/, 'drawer has Escape handling');
assert.match(header, /document\.body\.style\.overflow = 'hidden'/, 'drawer locks background scroll');
console.log('9 navigation drawer regression assertions passed');
