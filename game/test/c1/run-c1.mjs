// Script C1 (verification.md): every browser scenario of test/scenarios.mjs replayed in Chromium 74
// over the plain DevTools protocol — Emulation.setDeviceMetricsOverride for the viewport,
// Input.dispatchTouchEvent for touches, Runtime.evaluate for the probe — with every exception and
// console error collected, and screenshots saved for comparison with desktop Chrome's.
//
//   node game/test/c1/run-c1.mjs [path/to/Chromium.app]
//
// Writes game/verification/increment-N/c1.json and c1-shots/, N being INCREMENT of scenarios.mjs.
// A { wait: ms } step lets that much real time pass.
// A { settle: true } step polls until <svg id="game"> has no data-busy attribute (20 s timeout).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scenarios, PROBE, targetCentre, INCREMENT } from '../scenarios.mjs';

const TRANSIENT = ['air'];

const GAME = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(GAME, 'verification', `increment-${INCREMENT}`);
const SHOTS = join(OUT, 'c1-shots');
const APP = process.argv[2]
  || join(homedir(), 'Library/Caches/pentalfa-chromium74/extracted/chrome-mac/Chromium.app');
const PORT = 9274;
const URL = pathToFileURL(join(GAME, 'dist', 'pentalfa.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, what, ms = 20000) {
  const end = Date.now() + ms;
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* not yet */ }
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(100);
  }
}

class Tab {
  static async open(url) {
    const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${url}`)).json();
    const tab = new Tab(t);
    await new Promise((res, rej) => { tab.ws.onopen = res; tab.ws.onerror = rej; });
    return tab;
  }

  constructor(target) {
    this.target = target;
    this.ws = new WebSocket(target.webSocketDebuggerUrl);
    this.next = 1;
    this.pending = new Map();
    this.errors = [];
    this.listeners = [];
    this.ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(JSON.stringify(msg.error))); else res(msg.result);
        return;
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        this.errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      }
      if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
        this.errors.push(msg.params.entry.text);
      }
      for (const l of this.listeners) l(msg);
    };
  }

  send(method, params = {}) {
    const id = this.next++;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => this.pending.set(id, { res, rej }));
  }

  once(method) {
    return new Promise((res) => {
      const l = (msg) => {
        if (msg.method === method) { this.listeners.splice(this.listeners.indexOf(l), 1); res(msg.params); }
      };
      this.listeners.push(l);
    });
  }

  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
    return r.result.value;
  }

  async viewport(w, h) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    this.size = [w, h];
  }

  async settled() {
    const [w, h] = this.size;
    await waitFor(() => this.eval(`(() => { const s = document.getElementById('game');
      return !!s && s.getAttribute('width') == ${w} && s.getAttribute('height') == ${h}; })()`), `layout ${w}x${h}`);
  }

  async tapAt(x, y) {
    await this.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  async close() {
    this.ws.close();
    await fetch(`http://127.0.0.1:${PORT}/json/close/${this.target.id}`);
  }
}

/**
 * R-42, R-48 in Chromium 74: a tap's lift makes the history entry, then asks for full screen once,
 * and the request resolves; the AudioContext is running (verification.md, C1).
 */
async function liftCheck() {
  const tab = await Tab.open('about:blank');
  await tab.send('Runtime.enable');
  await tab.send('Page.enable');
  await tab.viewport(960, 600);
  await tab.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const loaded = tab.once('Page.loadEventFired');
  await tab.send('Page.navigate', { url: URL });
  await loaded;
  await tab.settled();
  await tab.eval(`(() => {
    window.__log = [];
    const push = history.pushState.bind(history);
    history.pushState = function (...a) { window.__log.push('pushState'); return push(...a); };
    const rfs = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = function () {
      const ua = navigator.userActivation;
      window.__log.push('requestFullscreen active=' + (ua ? ua.isActive : 'n/a'));
      const p = rfs.call(this);
      p.then(() => window.__log.push('resolved'), (e) => window.__log.push('rejected: ' + e.name));
      return p;
    };
  })()`);
  const c = await tab.eval(targetCentre('[data-card="1"]'));
  await tab.tapAt(c[0], c[1]);
  // the control must come after the tap's user activation has lapsed (it outlives 3 s under
  // Rosetta); poll navigator.userActivation until it has, for up to 15 s
  const started = Date.now();
  let lapsedAfter = null;
  while (Date.now() - started < 15000) {
    await sleep(250);
    if (!(await tab.eval('navigator.userActivation.isActive'))) { lapsedAfter = Date.now() - started; break; }
  }
  // the control: the same request made outside a touch must be refused at once for want of user
  // activation; a lift's request that is not refused passed that check (headless Chromium has no
  // screen to go full on, so it may never settle)
  await tab.eval(`document.documentElement.requestFullscreen().then(() => window.__log.push('control resolved'),
    (e) => window.__log.push('control rejected: ' + e.name))`);
  await sleep(500);
  const out = await tab.eval(`({ log: window.__log, fullscreen: !!document.fullscreenElement,
    screen: document.getElementById('game').getAttribute('data-screen'),
    audio: document.getElementById('game').getAttribute('data-audio'), historyLength: history.length })`);
  out.activationLapsedAfterMs = lapsedAfter;
  await tab.close();
  // the lift's request is made with user activation live (navigator.userActivation, Chrome 72+),
  // and the control's, outside a touch, without; refused or pending, neither is a failure here,
  // because headless Chromium has no screen to go full on
  const requests = out.log.filter((x) => x.indexOf('requestFullscreen') === 0);
  out.activationAtLift = out.log[0] === 'pushState' && requests[0] === 'requestFullscreen active=true'
    && requests[1] === 'requestFullscreen active=false' && requests.length === 2;
  out.ok = out.activationAtLift && out.screen === 'level' && out.audio === 'running';
  return out;
}

async function run() {
  mkdirSync(SHOTS, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), 'pentalfa-c1-'));
  const chrome = spawn('/usr/bin/arch', [
    '-x86_64', join(APP, 'Contents/MacOS/Chromium'),
    '--headless', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files', 'about:blank',
  ], { stdio: 'ignore' });
  const log = { date: new Date().toISOString(), file: URL, scenarios: [], ok: true };
  try {
    const version = await waitFor(async () => (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(), 'Chromium');
    log.browser = version.Browser;
    log.protocol = version['Protocol-Version'];
    // chrome://version does not render in headless 74, and the windowed build crashes under
    // Rosetta on this Mac (its crash reporter aborts); the protocol's own version is recorded.
    const b = await Tab.open('about:blank');
    const bv = await b.send('Browser.getVersion');
    log.browserGetVersion = `${bv.product} (protocol ${bv.protocolVersion}, ${bv.revision})`;
    await b.close();
    log.lift = await liftCheck();
    if (!log.lift.ok) log.ok = false;
    console.log(`${log.lift.ok ? 'ok  ' : 'FAIL'} lift: ${JSON.stringify(log.lift)}`);
    for (const sc of (process.env.C1_LIFT_ONLY ? [] : scenarios())) {
      const tab = await Tab.open('about:blank');
      await tab.send('Runtime.enable');
      await tab.send('Log.enable');
      await tab.send('Page.enable');
      await tab.viewport(...sc.viewport);
      await tab.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      const loaded = tab.once('Page.loadEventFired');
      await tab.send('Page.navigate', { url: URL });
      await loaded;
      await tab.settled();
      log.userAgent = log.userAgent || await tab.eval('navigator.userAgent');
      const result = { name: sc.name, ok: true, failures: [], timingOnly: [] };
      for (const [i, s] of sc.steps.entries()) {
        if (s.tap) {
          const c = await tab.eval(targetCentre(s.tap));
          if (!c) { result.failures.push(`step ${i}: nothing matches ${s.tap}`); continue; }
          await tab.tapAt(c[0], c[1]);
        } else if (s.hold) {
          const c = await tab.eval(targetCentre(s.hold));
          if (!c) { result.failures.push(`step ${i}: nothing matches ${s.hold}`); continue; }
          await tab.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c[0], y: c[1] }] });
          await sleep(s.ms);
          await tab.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else if (s.tapAt) {
          await tab.tapAt(...s.tapAt);
        } else if (s.resize) {
          await tab.viewport(...s.resize);
          await tab.settled();
        } else if (s.settle) {
          try {
            await waitFor(() => tab.eval("!document.getElementById('game').hasAttribute('data-busy')"), 'animations to settle');
          } catch (e) { result.failures.push(`step ${i}: ${e.message}`); }
        } else if (s.wait) {
          await sleep(s.wait);
        } else if (s.shot) {
          const { data } = await tab.send('Page.captureScreenshot', { format: 'png' });
          writeFileSync(join(SHOTS, `${s.shot}_${tab.size[0]}x${tab.size[1]}.png`), Buffer.from(data, 'base64'));
        } else if (s.expect) {
          // Under Rosetta each CDP touch takes ≈ 125 ms to deliver, longer than some 0.3 s flights
          // last after it: what is in the air is checked by the desktop B run (fake clock), and
          // only recorded here. Every other key may take up to 1.5 s to hold (no clock in C1).
          const keys = Object.keys(s.expect).filter((k) => TRANSIENT.indexOf(k) < 0);
          for (const k of Object.keys(s.expect)) if (TRANSIENT.indexOf(k) >= 0) result.timingOnly.push(`step ${i}: ${k}`);
          const bad = (got) => keys.filter((k) => JSON.stringify(got[k]) !== JSON.stringify(s.expect[k]));
          let got = await tab.eval(PROBE);
          for (const t0 = Date.now(); bad(got).length && Date.now() - t0 < 1500;) {
            await sleep(50);
            got = await tab.eval(PROBE);
          }
          for (const k of bad(got)) {
            result.failures.push(`step ${i}: ${k} = ${JSON.stringify(got[k])}, expected ${JSON.stringify(s.expect[k])}`);
          }
        }
      }
      const requests = await tab.eval(
        "performance.getEntriesByType('resource').map((e) => e.name)");
      if (requests.length) result.failures.push(`requests: ${requests.join(', ')}`);
      result.errors = tab.errors;
      result.ok = result.failures.length === 0 && tab.errors.length === 0;
      if (!result.ok) log.ok = false;
      log.scenarios.push(result);
      console.log(`${result.ok ? 'ok  ' : 'FAIL'} ${sc.name}${result.ok ? '' : ` ${JSON.stringify(result.failures.concat(tab.errors))}`}`);
      await tab.close();
    }
  } finally {
    chrome.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true });
  }
  writeFileSync(join(OUT, 'c1.json'), `${JSON.stringify(log, null, 2)}\n`);
  console.log(`Browser.getVersion: ${log.browserGetVersion}; userAgent: ${log.userAgent}`);
  console.log(`${log.browser} — ${log.ok ? 'all scenarios pass' : 'FAILURES'}`);
  process.exitCode = log.ok ? 0 : 1;
}

await run();
