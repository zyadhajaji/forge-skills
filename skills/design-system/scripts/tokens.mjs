#!/usr/bin/env node
// design-system token inventory: finds every color, font, size, spacing, radius, shadow, z-index and motion value
// a project actually uses, flags drift (hardcoded values, near-duplicate colors) and can draft a DESIGN.md.
// Usage: node tokens.mjs [paths...] [--json] [--md]
// Zero dependencies, Node 18 or newer.
// slop-gate-ignore-file

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const EXT = new Set(['.css', '.scss', '.sass', '.less', '.html', '.htm', '.vue', '.svelte', '.astro', '.jsx', '.tsx']);
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.astro', 'coverage', 'vendor', '.cache']);

function collect(paths) {
  const out = [];
  const walk = (p) => {
    let st;
    try { st = statSync(p); } catch { return; }
    if (st.isDirectory()) { for (const n of readdirSync(p)) if (!SKIP.has(n) && !n.startsWith('.')) walk(join(p, n)); }
    else if (EXT.has(extname(p).toLowerCase()) && !/\.min\.css$/.test(p) && st.size < 1_500_000) out.push(p);
  };
  paths.forEach(walk);
  return out;
}

// Only look at CSS: style files whole, plus <style> blocks and style="" attributes in markup.
function cssOf(file) {
  const src = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  if (['.css', '.scss', '.sass', '.less'].includes(extname(file).toLowerCase())) return src;
  const parts = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  parts.push(...[...src.matchAll(/style\s*=\s*"([^"]*)"/gi)].map((m) => `x{${m[1]}}`));
  return parts.join('\n');
}

const COLOR_RE = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/gi;

function toRgb(c) {
  c = c.toLowerCase();
  // Returns [r, g, b, alpha * 255] so transparency variants are not treated as duplicates.
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length <= 4) h = [...h].map((x) => x + x).join('');
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return [...rgb, h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255];
  }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?/.exec(c);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : Number(m[4]);
  return [Number(m[1]), Number(m[2]), Number(m[3]), a * 255];
}

function tally(map, key) { map.set(key, (map.get(key) || 0) + 1); }
const sorted = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);

export function inventory(paths) {
  const files = collect(paths);
  const defs = new Map();          // custom property -> value
  const colors = new Map();        // hardcoded colors outside custom property definitions
  const defColors = new Set();
  const props = { 'font-family': new Map(), 'font-size': new Map(), spacing: new Map(), 'border-radius': new Map(), 'box-shadow': new Map(), 'z-index': new Map(), duration: new Map(), easing: new Map() };
  let declarations = 0, tokenRefs = 0;

  for (const f of files) {
    const css = cssOf(f);
    const decls = [];
    for (const block of css.matchAll(/\{([^{}]*)\}/g)) {
      for (const d of block[1].split(';')) {
        const m = /^\s*([\w-]+)\s*:\s*([\s\S]+?)\s*$/.exec(d);
        if (m) decls.push([m[1].toLowerCase(), m[2].trim()]);
      }
    }
    for (const [prop, value] of decls) {
      declarations++;
      if (/var\(--/.test(value)) tokenRefs++;
      if (prop.startsWith('--')) {
        defs.set(prop, value);
        for (const c of value.match(COLOR_RE) || []) defColors.add(c.toLowerCase());
        continue;
      }
      for (const c of value.match(COLOR_RE) || []) tally(colors, c.toLowerCase());
      if (prop === 'font-family') tally(props['font-family'], value.replace(/\s+/g, ' '));
      if (prop === 'font-size' && !/var\(/.test(value)) tally(props['font-size'], value);
      if (/^(margin|padding|gap|row-gap|column-gap)(-|$)/.test(prop) && !/var\(/.test(value)) for (const v of value.split(/\s+/)) if (/^-?\d/.test(v) && v !== '0') tally(props.spacing, v.replace(/^-/, ''));
      if (prop === 'border-radius' && !/var\(/.test(value)) tally(props['border-radius'], value);
      if (prop === 'box-shadow' && value !== 'none' && !/var\(/.test(value)) tally(props['box-shadow'], value);
      if (prop === 'z-index') tally(props['z-index'], value);
      if (/^(transition|animation)(-duration)?$/.test(prop)) for (const d of value.match(/(?<![\w.-])\d*\.?\d+m?s\b/g) || []) tally(props.duration, d);
      if (/^(transition|animation)(-timing-function)?$/.test(prop)) for (const e of value.match(/cubic-bezier\([^)]*\)|\b(ease-in-out|ease-in|ease-out|ease|linear)\b/g) || []) tally(props.easing, e);
    }
  }

  // Near-duplicate colors: different literals that are visually almost the same.
  const rgbList = sorted(colors).map(([c, n]) => ({ c, n, rgb: toRgb(c) })).filter((x) => x.rgb);
  const clusters = [];
  const used = new Set();
  for (const a of rgbList) {
    if (used.has(a.c)) continue;
    const group = rgbList.filter((b) => !used.has(b.c) && Math.hypot(...a.rgb.map((v, i) => v - b.rgb[i])) < 14);
    if (group.length > 1) { group.forEach((g) => used.add(g.c)); clusters.push(group.map((g) => `${g.c} (${g.n})`)); }
  }

  const tokenized = declarations ? Math.round((tokenRefs / declarations) * 100) : 0;
  return {
    files: files.length,
    declarations,
    tokenCoverage: tokenized,
    customProperties: Object.fromEntries(defs),
    hardcodedColors: sorted(colors),
    nearDuplicateColors: clusters,
    values: Object.fromEntries(Object.entries(props).map(([k, v]) => [k, sorted(v)])),
    drift: {
      distinctHardcodedColors: colors.size,
      distinctFontSizes: props['font-size'].size,
      distinctSpacing: props.spacing.size,
      distinctRadii: props['border-radius'].size,
      distinctShadows: props['box-shadow'].size,
      distinctDurations: props.duration.size,
    },
  };
}

function verdict(n, ok, high) { return n <= ok ? 'ok' : n <= high ? 'drifting' : 'out of control'; }

function printReport(r) {
  const top = (list, k = 8) => list.slice(0, k).map(([v, n]) => `${v} (${n})`).join(', ') || 'none';
  console.log(`Design token inventory: ${r.files} files, ${r.declarations} declarations, ${r.tokenCoverage}% use var(--tokens)`);
  console.log(`Custom properties defined: ${Object.keys(r.customProperties).length}`);
  const d = r.drift;
  console.log('\nDrift');
  console.log(`  hardcoded colors  ${String(d.distinctHardcodedColors).padStart(4)}  ${verdict(d.distinctHardcodedColors, 12, 30)}`);
  console.log(`  font sizes        ${String(d.distinctFontSizes).padStart(4)}  ${verdict(d.distinctFontSizes, 9, 16)}`);
  console.log(`  spacing values    ${String(d.distinctSpacing).padStart(4)}  ${verdict(d.distinctSpacing, 12, 24)}`);
  console.log(`  radii             ${String(d.distinctRadii).padStart(4)}  ${verdict(d.distinctRadii, 4, 8)}`);
  console.log(`  shadows           ${String(d.distinctShadows).padStart(4)}  ${verdict(d.distinctShadows, 4, 8)}`);
  console.log(`  durations         ${String(d.distinctDurations).padStart(4)}  ${verdict(d.distinctDurations, 6, 10)}`);
  if (r.nearDuplicateColors.length) {
    console.log('\nNear-duplicate colors (merge each group into one token)');
    for (const g of r.nearDuplicateColors.slice(0, 10)) console.log(`  ${g.slice(0, 6).join('  ')}${g.length > 6 ? `  and ${g.length - 6} more` : ''}`);
  }
  console.log('\nMost used');
  console.log(`  colors      ${top(r.hardcodedColors)}`);
  for (const k of ['font-family', 'font-size', 'spacing', 'border-radius', 'duration', 'easing']) console.log(`  ${k.padEnd(11)} ${top(r.values[k], k === 'font-family' ? 4 : 8)}`);
}

function draftDesignMd(r) {
  const list = (l, k = 10) => l.slice(0, k).map(([v, n]) => `- \`${v}\` (used ${n}x)`).join('\n') || '- none found';
  return `# DESIGN.md (draft from token inventory)

> Generated from the code as it is today. Decide, merge and rename before treating any of this as the system.

## Snapshot
- Files scanned: ${r.files}
- Declarations using tokens: ${r.tokenCoverage}%
- Custom properties defined: ${Object.keys(r.customProperties).length}
- Distinct hardcoded colors: ${r.drift.distinctHardcodedColors}, font sizes: ${r.drift.distinctFontSizes}, spacing values: ${r.drift.distinctSpacing}, radii: ${r.drift.distinctRadii}

## Color (most used literals)
${list(r.hardcodedColors)}
${r.nearDuplicateColors.length ? `\nNear duplicates to merge:\n${r.nearDuplicateColors.slice(0, 10).map((g) => `- ${g.join(', ')}`).join('\n')}\n` : ''}
## Typography
Families:
${list(r.values['font-family'], 5)}

Sizes:
${list(r.values['font-size'], 12)}

## Spacing
${list(r.values.spacing, 12)}

## Shape
Radii:
${list(r.values['border-radius'], 6)}

Shadows:
${list(r.values['box-shadow'], 5)}

## Motion
Durations:
${list(r.values.duration, 8)}

Easings:
${list(r.values.easing, 6)}

## Decisions to make
- [ ] Name the color roles (background, surface, text, muted, border, accent, danger) and map each literal to one
- [ ] Pick a type scale and collapse the sizes above onto it
- [ ] Pick a spacing scale (for example 4, 8, 12, 16, 24, 32, 48, 64, 96)
- [ ] Keep at most three radii and three shadows
- [ ] Adopt the motion tokens from motion-genome
`;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const args = process.argv.slice(2);
  const paths = args.filter((a) => !a.startsWith('--'));
  const targets = paths.length ? paths : ['.'];
  const missing = targets.filter((p) => !existsSync(p));
  if (missing.length) { console.error(`tokens: path not found: ${missing.join(', ')}`); process.exit(2); }
  const r = inventory(targets);
  if (args.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else if (args.includes('--md')) console.log(draftDesignMd(r));
  else printReport(r);
}
