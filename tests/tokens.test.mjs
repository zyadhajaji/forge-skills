import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { inventory } from '../skills/design-system/scripts/tokens.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const r = inventory([join(here, 'fixtures', 'tokens')]);

test('finds custom properties and token coverage', () => {
  assert.equal(r.customProperties['--accent'], '#e4572e');
  assert.ok(r.tokenCoverage > 0 && r.tokenCoverage < 100);
});

test('groups near-duplicate colors but not transparency variants', () => {
  const group = r.nearDuplicateColors.find((g) => g.some((c) => c.startsWith('#333 ')));
  assert.ok(group, 'expected a #333 group');
  assert.ok(group.some((c) => c.startsWith('#343434')));
  assert.ok(!r.nearDuplicateColors.flat().some((c) => c.startsWith('rgba(0,0,0,.1)')));
});

test('ignores selectors like a:hover when parsing declarations', () => {
  assert.ok(!r.hardcodedColors.some(([c]) => c === 'hover'));
  assert.equal(r.values['font-size'].length, 2);
});

test('collects motion values', () => {
  assert.deepEqual(r.values.duration.map(([d]) => d).sort(), ['.3s', '200ms']);
});
