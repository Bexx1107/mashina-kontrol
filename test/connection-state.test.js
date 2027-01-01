'use strict';

/**
 * MASHINA KONTROL — Connection-state & error-boundary static contract tests
 *
 * The client engine is a browser IIFE, so these checks lock in the DOM hooks,
 * state machine wiring and stylesheet contracts without launching a browser.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'public', 'kontrol.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'public', 'kontrol.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');
const reconnectLib = require(path.join(root, 'public', 'ws-reconnect.js'));

function hasId(id) {
  return new RegExp(`id="${id}"`).test(html);
}

// ─── Connection-state indicator markup ──────────────────────────────

test('index.html exposes connection-state banner and telemetry hooks', () => {
  for (const id of [
    'connection-banner',
    'connection-banner-text',
    'connection-countdown',
    'connection-dot',
    'btn-conn-retry',
    'conn-status-label',
    'led-status',
  ]) {
    assert.ok(hasId(id), `index.html missing #${id}`);
  }

  const banner = html.match(/<div[^>]*id="connection-banner"[^>]*>/);
  assert.ok(banner, 'missing connection-banner element');
  assert.match(banner[0], /role="status"/);
  assert.match(banner[0], /aria-live="polite"/);
  assert.match(banner[0], /style="display:\s*none;?"/, 'banner must start hidden until a state is rendered');
});

test('kontrol.js declares every connection state and its user-facing label', () => {
  const block = js.match(/const CONNECTION_STATES = \{([\s\S]*?)\n  \};/);
  assert.ok(block, 'missing CONNECTION_STATES map');
  for (const key of ['connecting', 'reconnecting', 'offline', 'online']) {
    assert.match(block[1], new RegExp(`\\b${key}\\s*:`), `CONNECTION_STATES missing "${key}"`);
  }
  for (const field of ['label', 'banner', 'tone']) {
    assert.ok(block[1].includes(field + ':'), `CONNECTION_STATES entries must define ${field}`);
  }
});

test('updateStatus drives LED, status pill, banner and latency text', () => {
  const fn = js.match(/function updateStatus\(status\)\s*\{([\s\S]*?)\n  \}/);
  assert.ok(fn, 'missing updateStatus()');
  assert.match(fn[1], /state\.connectionState = key/);
  assert.match(fn[1], /el\.led\.className = `led-indicator \$\{cfg\.tone\}`/);
  assert.match(fn[1], /el\.connStatusLabel\.textContent = cfg\.label/);
  assert.match(fn[1], /renderConnectionBanner\(\)/);
  assert.equal(/if \(!el\.led\) return;/.test(fn[1]), false, 'updateStatus must not bail out when LED is missing');
});

test('kontrol.js delegates reconnect backoff and countdown to public/ws-reconnect.js', () => {
  // Backoff constants live in the shared helper (unit-tested in ws-reconnect.test.js).
  assert.equal(reconnectLib.RECONNECT_BASE_MS, 1500);
  assert.equal(reconnectLib.RECONNECT_MAX_MS, 15000);

  // The helper must load before the client engine on the page.
  const helperTag = html.indexOf('<script src="./ws-reconnect.js"></script>');
  const engineTag = html.indexOf('<script src="./kontrol.js');
  assert.ok(helperTag > -1, 'index.html must load ./ws-reconnect.js');
  assert.ok(engineTag > helperTag, 'ws-reconnect.js must load before kontrol.js');

  const schedule = js.match(/function scheduleReconnect\(delay\)\s*\{([\s\S]*?)\n  \}/);
  assert.ok(schedule, 'missing scheduleReconnect() wrapper');
  assert.match(schedule[1], /return reconnect\.schedule\(delay\)/);

  assert.match(js, /ReconnectLib\.createReconnectScheduler\(\{/);
  assert.match(js, /onSchedule: \(\) => updateStatus\('reconnecting'\)/);
  assert.match(js, /onCountdownTick: \(\) => renderConnectionBanner\(\)/);
  assert.match(js, /onAttempt: \(\) => initWebSocket\(\)/);
  assert.match(js, /state\.reconnectAttempt = snap\.attempt/);
  assert.match(js, /state\.reconnectDueAt = snap\.dueAt/);
  assert.match(js, /ReconnectLib\.remainingSeconds\(state\.reconnectDueAt\)/);

  // The inline timer/backoff math must be gone from the client engine.
  assert.equal(js.includes('reconnectTimer'), false, 'inline reconnectTimer must be removed');
  assert.equal(js.includes('Math.pow(1.5,'), false, 'backoff math belongs to ws-reconnect.js');
  assert.equal(js.includes('setInterval(renderConnectionBanner'), false, 'countdown interval belongs to ws-reconnect.js');

  // The service worker must cache the new helper for offline PWA boot.
  assert.match(sw, /'\.\/ws-reconnect\.js'/);
});

test('reconnect attempt resets only after the socket opens', () => {
  const open = js.match(/state\.ws\.onopen = \(\) => \{([\s\S]*?)\n    \};/);
  assert.ok(open, 'missing ws.onopen handler');
  assert.match(open[1], /reconnect\.reset\(\)/);
  assert.equal(/reconnect\.schedule\(/.test(open[1]), false, 'opening a socket must not schedule a retry');
});

test('RETRY NOW button triggers forceReconnect() and is wired during init', () => {
  const fn = js.match(/function forceReconnect\(\)\s*\{([\s\S]*?)\n  \}/);
  assert.ok(fn, 'missing forceReconnect()');
  assert.match(fn[1], /reconnect\.reset\(\)/, 'RETRY NOW must reset the backoff scheduler');
  assert.match(fn[1], /state\.authAttempted = false/);
  assert.match(fn[1], /initWebSocket\(\)/);
  assert.match(js, /el\.connRetryBtn\.addEventListener\('click'/);
  assert.match(js, /try \{ setupConnectionBanner\(\); \}/);
  assert.match(js, /try \{ setupErrorBoundary\(\); \}/);
});

// ─── Error boundary ─────────────────────────────────────────────────

test('index.html exposes an accessible error boundary banner', () => {
  const banner = html.match(/<div[^>]*id="error-boundary"[^>]*>/);
  assert.ok(banner, 'missing #error-boundary');
  assert.match(banner[0], /role="alert"/);
  assert.match(banner[0], /aria-live="assertive"/);
  assert.match(banner[0], /\bhidden\b/, 'error boundary must start hidden');
  for (const id of ['error-boundary-text', 'error-boundary-count', 'btn-error-boundary-dismiss']) {
    assert.ok(hasId(id), `index.html missing #${id}`);
  }
});

test('error boundary listens to global error and unhandledrejection events', () => {
  const fn = js.match(/function setupErrorBoundary\(\)\s*\{([\s\S]*?)\n  \}/);
  assert.ok(fn, 'missing setupErrorBoundary()');
  assert.match(fn[1], /window\.addEventListener\('error'/);
  assert.match(fn[1], /window\.addEventListener\('unhandledrejection'/);
  assert.match(fn[1], /showErrorBoundary\(/);
  assert.match(fn[1], /dismissErrorBoundary/);
});

test('error boundary dedupes repeats and truncates long messages', () => {
  const fn = js.match(/function showErrorBoundary\(message\)\s*\{([\s\S]*?)\n  \}/);
  assert.ok(fn, 'missing showErrorBoundary()');
  assert.match(js, /const ERROR_BOUNDARY_MAX_LENGTH = \d+;/);
  assert.match(js, /const ERROR_BOUNDARY_DEDUPE_MS = \d+;/);
  assert.match(fn[1], /\.slice\(0, ERROR_BOUNDARY_MAX_LENGTH\)/);
  assert.match(fn[1], /state\.errorBoundary\.count \+= 1/);
  assert.match(fn[1], /el\.errBoundary\.hidden = false/);
  assert.match(js, /function formatBoundaryError\(input\)/);
});

// ─── Styles ─────────────────────────────────────────────────────────

test('kontrol.css styles connection banner and error boundary with theme tokens', () => {
  for (const selector of [
    '.connection-banner',
    '.connection-dot',
    '.connection-banner-text',
    '.connection-countdown',
    '.connection-retry-btn',
    '.conn-status-label',
    '.error-boundary',
    '.error-boundary-badge',
    '.error-boundary-text',
    '.error-boundary-dismiss',
  ]) {
    assert.ok(css.includes(selector), `kontrol.css missing ${selector}`);
  }

  assert.match(css, /\.error-boundary\[hidden\]\s*\{[^}]*display:\s*none/);
  assert.match(css, /@keyframes connectionPulse\s*\{/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.connection-dot\s*\{[^}]*animation:\s*none/);
});

test('new controls are covered by the 44px coarse-pointer target list', () => {
  const start = css.indexOf('@media (hover: none) and (pointer: coarse)');
  assert.ok(start > -1, 'missing coarse-pointer media block');
  const open = css.indexOf('{', start);
  let depth = 0;
  let end = css.length;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) { end = i; break; }
    }
  }
  const block = css.slice(open + 1, end);
  assert.match(block, /\.connection-retry-btn/);
  assert.match(block, /\.error-boundary-dismiss/);
  assert.match(block, /min-height:\s*var\(--touch-min\)/);
});
