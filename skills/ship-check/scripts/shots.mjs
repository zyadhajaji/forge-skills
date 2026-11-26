#!/usr/bin/env node
// ship-check screenshots: renders a page at several widths, with normal motion, reduced motion and JavaScript off,
// using the Chrome, Chromium or Edge already installed. Zero dependencies.
// Node 22+ drives the browser over the DevTools protocol (true device widths, real media emulation, full-page shots).
// Older Node falls back to Chrome's --screenshot flag (approximate: headless windows may not go below about 500px).
//
// Usage: node shots.mjs <url or file> [--out shots] [--widths 375,768,1440] [--height 900] [--wait 1500]
//                       [--modes normal,reduced,nojs] [--full]
// Set CHROME_PATH to use a specific browser binary.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir, platform } from 'node:os';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt; };
const valued = new Set(['--out', '--widths', '--height', '--wait', '--modes']);
const target = args.find((a, i) => !a.startsWith('--') && !(i > 0 && valued.has(args[i - 1])));

if (!target || args.includes('--help')) {
  console.log('Usage: node shots.mjs <url or file> [--out shots] [--widths 375,768,1440] [--height 900] [--wait 1500] [--modes normal,reduced,nojs] [--full]');
  process.exit(target ? 0 : 2);
}

const url = /^(https?|file):\/\//.test(target) ? target : pathToFileURL(resolve(target)).href;
const out = resolve(opt('out', 'shots'));
const widths = opt('widths', '375,768,1440').split(',').map(Number).filter(Boolean);
const height = Number(opt('height', '900'));
const wait = Number(opt('wait', '1500'));
const modes = opt('modes', 'normal,reduced,nojs').split(',').map((m) => m.trim()).filter(Boolean);
const full = args.includes('--full');

function findBrowser() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const pf = process.env.PROGRAMFILES || 'C:\\Program Files';
  const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
  const local = process.env.LOCALAPPDATA || '';
  const candidates = {
    win32: [`${pf}\\Google\\Chrome\\Application\\chrome.exe`, `${pf86}\\Google\\Chrome\\Application\\chrome.exe`, `${local}\\Google\\Chrome\\Application\\chrome.exe`,
      `${pf86}\\Microsoft\\Edge\\Application\\msedge.exe`, `${pf}\\Microsoft\\Edge\\Application\\msedge.exe`],
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge'],
  }[platform()] || [];
  return candidates.find((p) => p && existsSync(p));
}

const browser = findBrowser();
if (!browser) {
  console.error('ship-check: no Chrome, Chromium or Edge found. Install one or set CHROME_PATH.');
  process.exit(2);
}

mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'ship-check-'));
const made = [];
let failed = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- DevTools protocol path (Node 22+) ----------

async function viaDevTools() {
  const proc = spawn(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const timer = setTimeout(() => rej(new Error('browser did not start')), 20_000);
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf);
      if (m) { clearTimeout(timer); res(m[1]); }
    });
    proc.on('exit', () => rej(new Error('browser exited early')));
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
    } else if (msg.method) listeners.forEach((l) => l(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const once = (method, sessionId, ms = 30_000) => new Promise((res) => {
    const timer = setTimeout(res, ms);
    const l = (m) => { if (m.method === method && m.sessionId === sessionId) { clearTimeout(timer); listeners.splice(listeners.indexOf(l), 1); res(m); } };
    listeners.push(l);
  });

  try {
    for (const mode of modes) {
      for (const w of widths) {
        const file = join(out, `${w}-${mode}.png`);
        try {
          const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
          const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
          await send('Page.enable', {}, sessionId);
          await send('Emulation.setDeviceMetricsOverride', { width: w, height, deviceScaleFactor: 1, mobile: w < 768 }, sessionId);
          if (w < 768) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, sessionId);
          await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: mode === 'reduced' ? 'reduce' : 'no-preference' }] }, sessionId);
          if (mode === 'nojs') await send('Emulation.setScriptExecutionDisabled', { value: true }, sessionId);
          const loaded = once('Page.loadEventFired', sessionId);
          await send('Page.navigate', { url }, sessionId);
          await loaded;
          await sleep(wait);
          let params = { format: 'png' };
          if (full) {
            // Grow the viewport to the whole page so scroll-driven and in-view reveals resolve as if scrolled into view.
            // Layouts sized in vh will stretch in this mode; judge those from the viewport shots instead.
            const m = await send('Page.getLayoutMetrics', {}, sessionId);
            const total = Math.min(Math.ceil((m.cssContentSize || m.contentSize).height), 16000);
            await send('Emulation.setDeviceMetricsOverride', { width: w, height: total, deviceScaleFactor: 1, mobile: w < 768 }, sessionId);
            await sleep(Math.min(wait, 1000));
            params = { format: 'png', clip: { x: 0, y: 0, width: w, height: total, scale: 1 } };
          }
          const { data } = await send('Page.captureScreenshot', params, sessionId);
          writeFileSync(file, Buffer.from(data, 'base64'));
          made.push(file);
          await send('Target.closeTarget', { targetId });
        } catch (err) {
          failed++;
          console.error(`ship-check: ${w}px ${mode} failed: ${err.message}`);
        }
      }
    }
  } finally {
    try { await send('Browser.close'); } catch { /* already closing */ }
    ws.close();
    await Promise.race([new Promise((r) => proc.on('exit', r)), sleep(3000)]);
    if (proc.exitCode === null) proc.kill();
  }
}

// ---------- command-line fallback (older Node) ----------

async function viaCommandLine() {
  console.warn('ship-check: Node 22+ not detected, using the command-line fallback. Narrow widths may render wider than requested.');
  for (const mode of modes) {
    let pageUrl = url;
    if (mode === 'nojs') {
      // Headless --screenshot cannot run with scripts disabled, so render a copy with scripts removed.
      const html = url.startsWith('file:') ? readFileSync(new URL(url), 'utf8') : await (await fetch(url)).text();
      let stripped = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<\/?noscript\b[^>]*>/gi, '');
      stripped = /<head[^>]*>/i.test(stripped) ? stripped.replace(/<head([^>]*)>/i, `<head$1><base href="${url}">`) : `<base href="${url}">${stripped}`;
      const copy = join(profile, 'nojs.html');
      writeFileSync(copy, stripped);
      pageUrl = pathToFileURL(copy).href;
    }
    for (const w of widths) {
      const file = join(out, `${w}-${mode}.png`);
      const flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio',
        `--user-data-dir=${profile}`, `--window-size=${w},${height}`, `--virtual-time-budget=${wait}`, `--screenshot=${file}`];
      if (mode === 'reduced') flags.push('--force-prefers-reduced-motion');
      const r = spawnSync(browser, [...flags, pageUrl], { timeout: 60_000, encoding: 'utf8' });
      if (existsSync(file) && r.status === 0) made.push(file);
      else { failed++; console.error(`ship-check: ${w}px ${mode} failed${r.error ? `: ${r.error.message}` : ''}`); }
    }
  }
}

try {
  if (typeof WebSocket === 'function') await viaDevTools();
  else await viaCommandLine();
} catch (err) {
  console.error(`ship-check: ${err.message}`);
  failed++;
} finally {
  await sleep(300);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}

console.log(`ship-check: ${made.length} screenshots in ${out}`);
for (const f of made) console.log(`  ${f}`);
console.log('Look at every one: layout at each width, content visible with reduced motion, content present with JavaScript off.');
process.exit(failed ? 1 : 0);
