// slop-gate-ignore-file (this test lists rule names as strings)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { audit } from '../skills/slop-gate/scripts/audit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const rules = (dir) => new Set(audit([join(here, 'fixtures', dir)], here).findings.map((f) => f.rule));

test('bad fixture triggers every expected rule', () => {
  const found = rules('bad');
  const expected = ['cursor-hidden', 'img-missing-alt', 'zoom-disabled', 'autoplay-not-muted', 'autoplay-no-controls',
    'positive-tabindex', 'clickable-div', 'html-missing-lang', 'transition-all', 'layout-keyframes', 'flash-risk',
    'scroll-listener-not-passive', 'ai-purple-gradient', 'side-stripe-card', 'placeholder-copy', 'tiny-text', 'huge-z-index',
    'no-reduced-motion', 'hover-without-focus', 'tailwind-hover-without-focus', 'outline-removed', 'two-smooth-scroll-engines'];
  for (const id of expected) assert.ok(found.has(id), `expected ${id}`);
});

test('good fixture is clean', () => {
  const result = audit([join(here, 'fixtures', 'good')], here);
  assert.deepEqual(result.findings.map((f) => `${f.rule} ${f.file}:${f.line}`), []);
});

test('reports line numbers', () => {
  const f = audit([join(here, 'fixtures', 'bad')], here).findings.find((x) => x.rule === 'img-missing-alt');
  assert.equal(f.line, 5);
});
