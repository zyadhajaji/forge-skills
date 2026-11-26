#!/usr/bin/env node
// slop-gate audit: a zero-dependency design, motion and accessibility linter for web projects.
// Usage: node audit.mjs [paths...] [--json] [--strict] [--quiet]
//   --json    machine-readable output
//   --strict  exit 1 on warnings as well as errors
//   --quiet   only print errors and warnings
// Exit codes: 0 clean, 1 findings at the failing level, 2 bad usage.
// Put the comment "slop-gate-ignore-file" anywhere in a file to skip it (this file uses it: its rules contain the patterns they detect).
// slop-gate-ignore-file

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const EXT = new Set(['.html', '.htm', '.css', '.scss', '.sass', '.less', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const SKIP_DIR = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.astro', '.vercel', '.output', 'coverage', 'vendor', '.turbo', '.cache']);
const MARKUP = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const STYLE = new Set(['.css', '.scss', '.sass', '.less']);
const SEVERITY_ORDER = { error: 0, warn: 1, info: 2 };

// ---------- file discovery ----------

export function collectFiles(paths) {
  const files = [];
  const walk = (p) => {
    let st;
    try { st = statSync(p); } catch { return; }
    if (st.isDirectory()) {
      for (const name of readdirSync(p)) {
        if (SKIP_DIR.has(name) || name.startsWith('.') && name !== '.') continue;
        walk(join(p, name));
      }
    } else if (EXT.has(extname(p).toLowerCase()) && !/\.min\.(js|css)$/i.test(p) && st.size < 1_500_000) {
      files.push(p);
    }
  };
  for (const p of paths) walk(p);
  return files;
}

// Blank out block comments (and HTML comments) while keeping line numbers stable.
function stripComments(src, ext) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  let out = src.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (MARKUP.has(ext)) out = out.replace(/<!--[\s\S]*?-->/g, blank);
  if (!STYLE.has(ext)) out = out.replace(/^\s*\/\/.*$/gm, blank);
  return out;
}

const lineAt = (src, index) => src.slice(0, index).split('\n').length;
const snippet = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 100);

// ---------- rules ----------
// Each per-file rule: { id, severity, area, message, fix, exts?, find(src, ctx) -> [{ index, text }] }
// Each project rule: { id, severity, area, message, fix, check(project) -> [{ file, line, text }] }

function all(re, src, filter) {
  const hits = [];
  const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  let m;
  while ((m = g.exec(src))) {
    if (!filter || filter(m)) hits.push({ index: m.index, text: m[0] });
    if (m[0].length === 0) g.lastIndex++;
  }
  return hits;
}

const PURPLES = '#(?:7c3aed|8b5cf6|a855f7|6366f1|9333ea|c084fc|818cf8|a78bfa|4f46e5|6d28d9)';

export const FILE_RULES = [
  {
    id: 'cursor-hidden', severity: 'error', area: 'a11y',
    message: 'The native cursor is hidden.',
    fix: 'Keep the system cursor. A custom follower can sit beside it.',
    find: (s) => all(/cursor\s*:\s*none\b/i, s),
  },
  {
    id: 'img-missing-alt', severity: 'error', area: 'a11y', exts: MARKUP,
    message: 'Image without an alt attribute.',
    fix: 'Add alt="" for decorative images or a short description of what the image shows.',
    find: (s) => all(/<img\b(?![^>]*\balt\s*=)[^>]*>/i, s),
  },
  {
    id: 'zoom-disabled', severity: 'error', area: 'a11y', exts: MARKUP,
    message: 'The viewport meta tag blocks zooming.',
    fix: 'Remove user-scalable=no and maximum-scale=1. Users must be able to zoom to 200%.',
    find: (s) => all(/<meta[^>]+name\s*=\s*["']viewport["'][^>]*>/i, s, (m) => /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(m[0])),
  },
  {
    id: 'autoplay-not-muted', severity: 'error', area: 'a11y', exts: MARKUP,
    message: 'Autoplaying video without muted (browsers block it, and sound surprises users).',
    fix: 'Add muted and playsinline, or remove autoplay.',
    find: (s) => all(/<video\b[^>]*\bautoplay\b[^>]*>/i, s, (m) => !/\bmuted\b/i.test(m[0])),
  },
  {
    id: 'autoplay-no-controls', severity: 'warn', area: 'a11y', exts: MARKUP,
    message: 'Autoplaying video with no controls (WCAG 2.2.2 needs a way to pause motion over five seconds).',
    fix: 'Add controls or a visible pause button, and pause it under reduced motion.',
    find: (s) => all(/<video\b[^>]*\bautoplay\b[^>]*>/i, s, (m) => !/\bcontrols\b/i.test(m[0])),
  },
  {
    id: 'positive-tabindex', severity: 'warn', area: 'a11y', exts: MARKUP,
    message: 'Positive tabindex breaks the natural focus order.',
    fix: 'Use tabindex="0" or "-1" and fix the DOM order instead.',
    find: (s) => all(/tab[iI]ndex\s*=\s*(?:["']|\{\s*)?[1-9]/, s),
  },
  {
    id: 'clickable-div', severity: 'warn', area: 'a11y', exts: MARKUP,
    message: 'A div or span handles clicks without a role (not reachable by keyboard).',
    fix: 'Use a <button> or <a>. If impossible, add role, tabindex="0" and key handlers.',
    find: (s) => all(/<(div|span)\b[^>]*\s(onClick|onclick|@click|v-on:click|on:click)\s*=[^>]*>/, s, (m) => !/\brole\s*=/.test(m[0])),
  },
  {
    id: 'html-missing-lang', severity: 'warn', area: 'a11y', exts: new Set(['.html', '.htm', '.astro']),
    message: 'The <html> element has no lang attribute.',
    fix: 'Add lang="en" (or the page language) so screen readers pronounce text correctly.',
    find: (s) => all(/<html\b(?![^>]*\blang\s*=)[^>]*>/i, s),
  },
  {
    id: 'transition-all', severity: 'warn', area: 'performance',
    message: '"transition: all" animates properties you did not intend and costs more.',
    fix: 'List the exact properties, for example transition: opacity 200ms, translate 200ms.',
    find: (s) => [...all(/transition(?:-property)?\s*:\s*all\b[^;}"']*/i, s), ...all(/(?<=["'`\s])transition-all(?=["'`\s])/, s)],
  },
  {
    id: 'layout-keyframes', severity: 'warn', area: 'performance',
    message: 'Keyframes animate layout properties (top, left, width, height or margin).',
    fix: 'Animate transform, translate, scale, opacity or clip-path instead. They skip layout.',
    find: (s) => all(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/, s, (m) => /[{;\s](top|left|right|bottom|width|height|margin(?:-\w+)?)\s*:/.test(m[0].replace(/^@keyframes\s+[\w-]+\s*\{/, ''))),
  },
  {
    id: 'flash-risk', severity: 'warn', area: 'a11y',
    message: 'A fast infinite animation may flash more than three times per second.',
    fix: 'Slow it down below 3 flashes per second and stop it under reduced motion.',
    find: (s) => all(/animation\s*:[^;}]*\binfinite\b[^;}]*/i, s, (m) => {
      const t = /(?<![\w.-])(\d*\.?\d+)(ms|s)\b/.exec(m[0]);
      return t && (t[2] === 'ms' ? Number(t[1]) : Number(t[1]) * 1000) < 334;
    }),
  },
  {
    id: 'scroll-listener-not-passive', severity: 'info', area: 'performance', exts: new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro', '.html']),
    message: 'Scroll, wheel or touch listener without { passive: true }.',
    fix: 'Pass { passive: true } unless you call preventDefault, or use IntersectionObserver or scroll-driven CSS.',
    find: (s) => all(/addEventListener\(\s*["'](scroll|wheel|touchmove|touchstart)["'][^)]*\)/, s, (m) => !/passive/.test(m[0])),
  },
  {
    id: 'ai-purple-gradient', severity: 'info', area: 'taste',
    message: 'The default "AI purple" gradient.',
    fix: 'Derive the palette from the brand: neutrals plus one accent with a reason.',
    find: (s) => [
      ...all(new RegExp(`(linear|radial|conic)-gradient\\([^;]*(${PURPLES}|\\bviolet\\b|\\bpurple\\b|blueviolet)`, 'i'), s),
      ...all(/\bfrom-(purple|violet|indigo|fuchsia)-\d{3}\b[^"'`]*\bto-(pink|purple|violet|blue|indigo|fuchsia)-\d{3}\b/, s),
    ],
  },
  {
    id: 'side-stripe-card', severity: 'info', area: 'taste',
    message: 'Thick colored side stripe on a card (a generic generated-UI pattern).',
    fix: 'Show hierarchy with spacing, type, or a full hairline border.',
    find: (s) => [...all(/border-left\s*:\s*[3-8]px\s+solid/i, s), ...all(/(?<=["'`\s])border-l-[4-8](?=["'`\s])/, s)],
  },
  {
    id: 'placeholder-copy', severity: 'warn', area: 'truth', exts: MARKUP,
    message: 'Placeholder copy left in the page.',
    fix: 'Replace with real content or a clearly marked [placeholder] the client must fill.',
    find: (s) => all(/lorem ipsum|dolor sit amet|\bJohn Doe\b|\bJane Doe\b|\bAcme (Inc|Corp)\b/i, s),
  },
  {
    id: 'tiny-text', severity: 'info', area: 'typography', exts: STYLE,
    message: 'Text smaller than 12px.',
    fix: 'Keep body text at 16px or more and labels at 12px or more.',
    find: (s) => all(/font-size\s*:\s*(?:[0-9]|1[01])(?:\.\d+)?px/i, s),
  },
  {
    id: 'huge-z-index', severity: 'info', area: 'code',
    message: 'An arbitrary huge z-index.',
    fix: 'Use a small z-index scale (for example 1, 10, 100) defined as tokens.',
    find: (s) => all(/z-index\s*:\s*\d{4,}/i, s),
  },
];

// Helpers for project rules.
const hasMotion = (s) => /@keyframes|\banimation\s*:|\btransition\s*:|requestAnimationFrame|\.animate\(|\bgsap\b|framer-motion|\bmotion\.|animejs|\blenis\b|locomotive-scroll|scroll-behavior\s*:\s*smooth|\banimate-(spin|ping|pulse|bounce)\b/.test(s);
const hasReducedMotion = (s) => /prefers-reduced-motion|useReducedMotion|motion-reduce:|motion-safe:|reducedMotion/.test(s);

function hoverSelectors(file) {
  const out = [];
  if (!STYLE.has(file.ext) && !MARKUP.has(file.ext)) return out;
  for (const m of file.src.matchAll(/([^{}@;]+)\{/g)) {
    const lead = m[1].length - m[1].trimStart().length;
    for (const part of splitTopLevel(m[1])) {
      if (part.includes(':hover')) out.push({ base: part.replace(/:hover/g, '').replace(/\s+/g, ' ').trim(), line: lineAt(file.src, m.index + lead), text: part.trim() });
    }
  }
  return out;
}

// Split a selector list on commas that are not inside parentheses, so :is(:hover, :focus-visible) stays whole.
function splitTopLevel(list) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < list.length; i++) {
    const ch = list[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) { parts.push(list.slice(start, i)); start = i + 1; }
  }
  parts.push(list.slice(start));
  return parts;
}

// Hover selectors whose hovered element never gets a :focus style. Grouped per file to keep reports readable.
// withGlobalRing selects which of the two rules is reporting: only one of them fires for a given project.
function hoverGaps(p, withGlobalRing) {
  const joined = p.files.map((f) => f.src).join('\n');
  const globalRing = /(^|[\s,}])(\*|html|body|a|button|:root)?\s*:focus-visible\s*[,{]/m.test(joined);
  if (globalRing !== withGlobalRing) return [];
  const norm = (s) => s.replace(/\s+/g, ' ').replace(/\s*([>+~,])\s*/g, '$1').trim();
  const focusText = norm(joined);
  const hits = [];
  for (const f of p.files) {
    const gaps = [];
    for (const h of hoverSelectors(f)) {
      if (/:(is|where)\([^)]*:focus/.test(h.text)) continue;
      if (!h.base || h.base === '&' || /^(html|body|\*)$/.test(h.base)) continue;
      const prefix = norm(h.text.slice(0, h.text.indexOf(':hover')));
      if (prefix && focusText.includes(`${prefix}:focus`)) continue;
      gaps.push(h);
    }
    if (gaps.length) {
      const names = [...new Set(gaps.map((g) => g.text))];
      hits.push({ file: f.rel, line: gaps[0].line, text: `${names.length} selector(s): ${names.slice(0, 4).join(', ')}${names.length > 4 ? ', ...' : ''}` });
    }
  }
  return hits;
}

export const PROJECT_RULES = [
  {
    id: 'no-reduced-motion', severity: 'error', area: 'motion',
    message: 'The project animates but never handles prefers-reduced-motion.',
    fix: 'Write motion inside @media (prefers-reduced-motion: no-preference), or add a reduce path that stops loops and leaves content visible. Check matchMedia in JS.',
    check: (p) => {
      const moving = p.files.filter((f) => hasMotion(f.src));
      if (!moving.length || p.files.some((f) => hasReducedMotion(f.src))) return [];
      return [{ file: moving[0].rel, line: 1, text: `${moving.length} file(s) with motion` }];
    },
  },
  {
    id: 'hover-without-focus', severity: 'error', area: 'a11y',
    message: 'Hover styles with no keyboard focus equivalent, and no global focus ring in the project.',
    fix: 'Pair them: .card:is(:hover, :focus-visible) { ... }, or :focus-within for containers. Also add a global :focus-visible ring.',
    check: (p) => hoverGaps(p, false),
  },
  {
    id: 'hover-without-focus-twin', severity: 'warn', area: 'a11y',
    message: 'Hover effects with no focus twin (a global focus ring exists, but keyboard users miss these effects).',
    fix: 'Pair them: .card:is(:hover, :focus-visible) { ... }, or :focus-within for containers.',
    check: (p) => hoverGaps(p, true),
  },
  {
    id: 'tailwind-hover-without-focus', severity: 'warn', area: 'a11y',
    message: 'Tailwind hover: classes with no focus-visible: classes on the same element.',
    fix: 'Add matching focus-visible: utilities (or group-focus-within:) so keyboard users see the state.',
    check: (p) => {
      const hits = [];
      for (const f of p.files.filter((x) => MARKUP.has(x.ext))) {
        const gaps = [];
        for (const m of f.src.matchAll(/class(?:Name)?\s*=\s*(["'`])([^"'`]*\bhover:[^"'`]*)\1/g)) {
          if (!/\b(focus|focus-visible|focus-within|group-focus|peer-focus)[\w-]*:/.test(m[2])) gaps.push({ line: lineAt(f.src, m.index), text: m[2] });
        }
        if (gaps.length) hits.push({ file: f.rel, line: gaps[0].line, text: `${gaps.length} element(s), first: ${gaps[0].text}` });
      }
      return hits;
    },
  },
  {
    id: 'outline-removed', severity: 'error', area: 'a11y',
    message: 'Focus outline removed without a visible replacement anywhere in the project.',
    fix: 'Provide :focus-visible { outline: 2px solid ...; outline-offset: 2px } or a ring.',
    check: (p) => {
      const joined = p.files.map((f) => f.src).join('\n');
      const replaced = /:focus-visible[^{]*\{[^}]*(outline\s*:\s*(?!none|0)[^;]+|box-shadow)/.test(joined) || /focus-visible:(ring|outline)/.test(joined);
      if (replaced) return [];
      const hits = [];
      for (const f of p.files) {
        for (const m of f.src.matchAll(/outline\s*:\s*(none|0)\b|(?<=["'`\s])outline-none(?=["'`\s])/g)) hits.push({ file: f.rel, line: lineAt(f.src, m.index), text: m[0] });
      }
      return hits;
    },
  },
  {
    id: 'two-smooth-scroll-engines', severity: 'error', area: 'motion',
    message: 'More than one smooth-scroll engine is used.',
    fix: 'Pick exactly one (Lenis or Locomotive Scroll, or native) and remove the others.',
    check: (p) => {
      const imp = (pkg) => new RegExp(`(from\\s+|require\\(\\s*|import\\(\\s*|src\\s*=\\s*)["'][^"']*${pkg}[^"']*["']`);
      const engines = { lenis: new RegExp(`${imp('lenis').source}|new Lenis\\(`), locomotive: imp('locomotive-scroll'), smoother: /ScrollSmoother\.create\(/ };
      const used = Object.entries(engines).filter(([, re]) => p.files.some((f) => re.test(f.src))).map(([k]) => k);
      return used.length > 1 ? [{ file: '(project)', line: 0, text: used.join(' + ') }] : [];
    },
  },
  {
    id: 'too-many-loops', severity: 'warn', area: 'taste',
    message: 'More than five infinite animations compete for attention.',
    fix: 'Keep one ambient loop per page. Make the rest event driven, and pause loops offscreen.',
    check: (p) => {
      let n = 0;
      for (const f of p.files) n += (f.src.match(/\binfinite\b|repeat\s*:\s*-1|\banimate-(spin|ping|pulse|bounce)\b/g) || []).length;
      return n > 5 ? [{ file: '(project)', line: 0, text: `${n} infinite animations` }] : [];
    },
  },
  {
    id: 'glass-everywhere', severity: 'info', area: 'taste',
    message: 'backdrop-filter is used on many elements (glass everywhere reads as generated and costs GPU).',
    fix: 'Reserve glass for real floating layers: a sticky header, an overlay on media.',
    check: (p) => {
      let n = 0;
      for (const f of p.files) n += (f.src.match(/backdrop-filter\s*:|(?<=["'`\s])backdrop-blur(-\w+)?(?=["'`\s])/g) || []).length;
      return n > 6 ? [{ file: '(project)', line: 0, text: `${n} uses` }] : [];
    },
  },
  {
    id: 'gradient-text-overuse', severity: 'info', area: 'taste',
    message: 'Gradient text is used many times.',
    fix: 'Use it once, on the one phrase that deserves it, or not at all.',
    check: (p) => {
      let n = 0;
      for (const f of p.files) n += (f.src.match(/background-clip\s*:\s*text|(?<=["'`\s])bg-clip-text(?=["'`\s])/g) || []).length;
      return n > 3 ? [{ file: '(project)', line: 0, text: `${n} uses` }] : [];
    },
  },
  {
    id: 'will-change-overuse', severity: 'info', area: 'performance',
    message: 'will-change is set on many elements.',
    fix: 'Add will-change just before an animation and remove it afterwards.',
    check: (p) => {
      let n = 0;
      for (const f of p.files) n += (f.src.match(/will-change\s*:|(?<=["'`\s])will-change-\w+(?=["'`\s])/g) || []).length;
      return n > 10 ? [{ file: '(project)', line: 0, text: `${n} uses` }] : [];
    },
  },
];

// ---------- engine ----------

export function audit(paths, root = process.cwd()) {
  const files = [];
  for (const p of collectFiles(paths)) {
    const raw = readFileSync(p, 'utf8');
    if (raw.includes('slop-gate-ignore-file')) continue;
    const ext = extname(p).toLowerCase();
    files.push({ path: p, rel: relative(root, p).replace(/\\/g, '/') || p, ext, src: stripComments(raw, ext) });
  }
  const findings = [];
  for (const f of files) {
    for (const r of FILE_RULES) {
      if (r.exts && !r.exts.has(f.ext)) continue;
      for (const hit of r.find(f.src)) {
        findings.push({ rule: r.id, severity: r.severity, area: r.area, file: f.rel, line: lineAt(f.src, hit.index), text: snippet(hit.text), message: r.message, fix: r.fix });
      }
    }
  }
  const project = { files };
  for (const r of PROJECT_RULES) {
    for (const hit of r.check(project)) {
      findings.push({ rule: r.id, severity: r.severity, area: r.area, file: hit.file, line: hit.line, text: snippet(hit.text), message: r.message, fix: r.fix });
    }
  }
  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file) || a.line - b.line);
  const count = (s) => findings.filter((x) => x.severity === s).length;
  return { files: files.length, findings, summary: { error: count('error'), warn: count('warn'), info: count('info') } };
}

function print(result, quiet) {
  const icon = { error: 'x', warn: '!', info: 'i' };
  const shown = quiet ? result.findings.filter((f) => f.severity !== 'info') : result.findings;
  let lastRule = '';
  for (const f of shown) {
    const key = `${f.severity}:${f.rule}`;
    if (key !== lastRule) {
      console.log(`\n[${icon[f.severity]}] ${f.severity.toUpperCase()} ${f.rule} (${f.area})\n    ${f.message}\n    Fix: ${f.fix}`);
      lastRule = key;
    }
    console.log(`    ${f.file}${f.line ? `:${f.line}` : ''}  ${f.text}`);
  }
  const { error, warn, info } = result.summary;
  console.log(`\nslop-gate: ${result.files} files, ${error} errors, ${warn} warnings, ${info} notes`);
  if (!error && !warn) console.log('Clean. Now verify in a browser: reduced motion, keyboard only, narrow touch viewport.');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const paths = args.filter((a) => !a.startsWith('--'));
  if (flags.has('--help')) {
    console.log('Usage: node audit.mjs [paths...] [--json] [--strict] [--quiet]');
    process.exit(0);
  }
  const targets = paths.length ? paths : ['.'];
  const missing = targets.filter((p) => !existsSync(p));
  if (missing.length) {
    console.error(`slop-gate: path not found: ${missing.join(', ')}`);
    process.exit(2);
  }
  const result = audit(targets);
  if (flags.has('--json')) console.log(JSON.stringify(result, null, 2));
  else print(result, flags.has('--quiet'));
  const fail = result.summary.error > 0 || (flags.has('--strict') && result.summary.warn > 0);
  process.exit(fail ? 1 : 0);
}
