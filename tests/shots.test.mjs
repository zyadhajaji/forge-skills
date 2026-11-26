import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, '..', 'skills', 'ship-check', 'scripts', 'shots.mjs');
const page = join(here, '..', 'demo', 'after', 'index.html');

test('captures a true 375px screenshot in each mode', (t) => {
  const out = mkdtempSync(join(tmpdir(), 'shots-test-'));
  const r = spawnSync(process.execPath, [script, page, '--out', out, '--widths', '375', '--wait', '300'], { encoding: 'utf8', timeout: 120_000 });
  if (/no Chrome, Chromium or Edge found/.test(r.stderr)) { t.skip('no browser installed'); return; }
  assert.equal(r.status, 0, r.stderr);
  for (const mode of ['normal', 'reduced', 'nojs']) {
    const png = readFileSync(join(out, `375-${mode}.png`));
    assert.equal(png.readUInt32BE(16), 375, `${mode} width`);
  }
  rmSync(out, { recursive: true, force: true });
});
