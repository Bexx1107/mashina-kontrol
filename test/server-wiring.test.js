'use strict';

/**
 * MASHINA KONTROL — Wiring tests for server/daemon.js
 *
 * These checks are static on purpose: daemon.js boots a live WebSocket server
 * on require(), so unit tests assert that the control channel is wired to the
 * shared validators instead of spawning the real daemon.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const daemonPath = path.join(root, 'server', 'daemon.js');
const daemonSource = fs.readFileSync(daemonPath, 'utf8');
const validation = require(path.join(root, 'server', 'validation.js'));

test('daemon imports the shared validation helpers', () => {
  assert.match(daemonSource, /require\('\.\/validation'\)/);
});

test('daemon defines every validator it relies on', () => {
  for (const fn of ['validateMacroPayload', 'validateTypeTextPayload', 'validateButtonPayload']) {
    assert.equal(typeof validation[fn], 'function', `${fn} must be exported by server/validation.js`);
    assert.match(daemonSource, new RegExp(`${fn}\\(`), `daemon must call ${fn}()`);
  }
});

test('daemon no longer forwards raw payload fields to the input engine', () => {
  const forbidden = [
    'input.keyTap(payload.key)',
    'input.typeString(payload.text)',
    'input.typeString(payload.text || \'\')',
    'input.keyDown(payload.key)',
    'input.keyUp(payload.key)',
    'VIGEM_BUTTON_MAP[payload.key]',
  ];
  for (const snippet of forbidden) {
    assert.equal(daemonSource.includes(snippet), false, `raw payload forwarding still present: ${snippet}`);
  }
});

test('daemon keeps the ALLOW_SHELL_MACROS gate wired into macro validation', () => {
  assert.match(daemonSource, /validateMacroPayload\(payload,\s*\{\s*allowShell:\s*ALLOW_SHELL_MACROS\s*\}\)/);
});

test('daemon reports rejected payloads instead of dropping them silently', () => {
  assert.match(daemonSource, /rejectInvalidPayload\(type, check\.error\)/);
});
