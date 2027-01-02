'use strict';

/**
 * MASHINA KONTROL — Unit tests for server/validation.js
 *
 * Run with: npm test  (or: node test/validation.test.js)
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const validation = require(path.join(__dirname, '..', 'server', 'validation.js'));
const {
  MACRO_LIMITS,
  MACRO_ACTIONS,
  isPrintableAsciiChar,
  isValidKeyToken,
  normalizeKeySpec,
  validateKeySpec,
  validateTextPayload,
  validateTypeTextPayload,
  validateButtonPayload,
  validateShellCommand,
  validateMacroPayload,
  isValidMacroPayload,
  INPUT_LIMITS,
  STICK_IDS,
  SCROLL_DIRECTIONS,
  validateStickPayload,
  validateMouseMovePayload,
  validateMouseClickPayload,
  validateMouseScrollPayload,
  LOBBY_LIMITS,
  validateClaimSlotPayload,
} = validation;

function expectOk(result, expectedValue) {
  assert.equal(result.ok, true, `expected ok, got error: ${JSON.stringify(result.error)}`);
  assert.equal(result.error, null);
  if (expectedValue !== undefined) assert.deepEqual(result.value, expectedValue);
}

function expectFail(result, expectedCode) {
  assert.equal(result.ok, false, 'expected validation to fail');
  assert.equal(result.value, null);
  assert.ok(result.error, 'failure must carry an error object');
  assert.equal(result.error.code, expectedCode);
  assert.equal(typeof result.error.message, 'string');
  assert.ok(result.error.message.length > 0, 'error message must not be empty');
}

// ─── Constants ───────────────────────────────────────────────────────

test('exported limits and actions are frozen', () => {
  assert.equal(Object.isFrozen(MACRO_LIMITS), true);
  assert.equal(Object.isFrozen(MACRO_ACTIONS), true);
  assert.deepEqual([...MACRO_ACTIONS], ['KEY', 'TEXT', 'SHELL']);
  assert.ok(MACRO_LIMITS.MAX_TEXT_LENGTH >= 1024);
  assert.ok(MACRO_LIMITS.MAX_CHORD_TOKENS >= 2);
});

// ─── Character / token primitives ────────────────────────────────────

test('isPrintableAsciiChar accepts printable ASCII and rejects the rest', () => {
  for (const ch of ['A', 'a', '0', '/', '-', '\\', '`', ' ']) {
    assert.equal(isPrintableAsciiChar(ch), true, `expected ${JSON.stringify(ch)} to be printable`);
  }
  for (const ch of ['\n', '\t', '\u0000', '\u007f', 'é', '', 'AB', null, undefined, 42]) {
    assert.equal(isPrintableAsciiChar(ch), false, `expected ${JSON.stringify(ch)} to be rejected`);
  }
});

test('isValidKeyToken accepts single chars and named keys only', () => {
  for (const token of ['A', '/', 'BTN_A', 'F13', 'MEDIA_VOL_UP', 'NUM_0']) {
    assert.equal(isValidKeyToken(token), true, `expected ${token} to be valid`);
  }
  for (const token of ['', '\t', 'BTN A', 'BTN-A', 'BTN_A;rm -rf /', 'a'.repeat(MACRO_LIMITS.MAX_KEY_LENGTH + 1), null]) {
    assert.equal(isValidKeyToken(token), false, `expected ${JSON.stringify(token)} to be invalid`);
  }
});

// ─── Key specs ───────────────────────────────────────────────────────

test('normalizeKeySpec accepts every key shape shipped by the decks', () => {
  // Single-character keyboard keys from index.html data-key attributes.
  for (const ch of ['A', 'B', '0', '9', '/', '-', '=', '[', ']', '\\', ';', "'", ',', '.', '`']) {
    assert.equal(normalizeKeySpec(ch), ch);
  }
  // Named gamepad, media, presentation and numpad keys.
  for (const name of ['BTN_A', 'BTN_LT', 'DPAD_UP', 'STICK_UP', 'PRES_NEXT', 'MEDIA_VOL_UP', 'NUM_ADD', 'F13']) {
    assert.equal(normalizeKeySpec(name), name);
  }
});

test('normalizeKeySpec upper-cases named keys and modifier chords', () => {
  assert.equal(normalizeKeySpec('btn_a'), 'BTN_A');
  assert.equal(normalizeKeySpec('LCONTROL+LSHIFT+M'), 'LCONTROL+LSHIFT+M');
  assert.equal(normalizeKeySpec('ctrl+shift+m'), 'CTRL+SHIFT+M');
  assert.equal(normalizeKeySpec('  lcontrol + c  '), 'LCONTROL+C');
  assert.equal(normalizeKeySpec('  q  '), 'q', 'single characters keep their case');
});

test('normalizeKeySpec rejects malformed specs', () => {
  const invalid = [
    '',
    '   ',
    null,
    undefined,
    42,
    {},
    'LCONTROL+',
    '+A',
    'LCONTROL++A',
    'LCONTROL+SHIFT+ALT+CTRL+LWIN+A', // 6 tokens > MAX_CHORD_TOKENS
    'BTN_A; rm -rf /',
    'A B',
    'CTRL+`id`',
    'X'.repeat(MACRO_LIMITS.MAX_KEY_LENGTH + 1),
  ];
  for (const spec of invalid) {
    assert.equal(normalizeKeySpec(spec), null, `expected ${JSON.stringify(spec)} to be rejected`);
  }
});

test('validateKeySpec wraps normalization into a result object', () => {
  expectOk(validateKeySpec('btn_b'), 'BTN_B');
  expectFail(validateKeySpec(''), 'INVALID_KEY');
  expectFail(validateKeySpec('BTN_A; shutdown /s'), 'INVALID_KEY');
});

// ─── Typed text ──────────────────────────────────────────────────────

test('validateTextPayload accepts ordinary, unicode and multi-line text', () => {
  expectOk(validateTextPayload('hello world'), 'hello world');
  expectOk(validateTextPayload('Žan — mashina ✓'), 'Žan — mashina ✓');
  expectOk(validateTextPayload('line one\nline two\tindented'), 'line one\nline two\tindented');
  expectOk(validateTextPayload('  padded  '), '  padded  ', 'whitespace is preserved verbatim');
});

test('validateTextPayload rejects bad types, empty text, control chars and oversize text', () => {
  expectFail(validateTextPayload(''), 'EMPTY_TEXT');
  expectFail(validateTextPayload(undefined), 'INVALID_TEXT');
  expectFail(validateTextPayload(null), 'INVALID_TEXT');
  expectFail(validateTextPayload(123), 'INVALID_TEXT');
  expectFail(validateTextPayload(['a']), 'INVALID_TEXT');
  expectFail(validateTextPayload('bad\u0000byte'), 'INVALID_TEXT');
  expectFail(validateTextPayload('escape\u001b[31m'), 'INVALID_TEXT');
  expectFail(validateTextPayload('bell\u0007'), 'INVALID_TEXT');
  expectFail(validateTextPayload('x'.repeat(MACRO_LIMITS.MAX_TEXT_LENGTH + 1)), 'TEXT_TOO_LONG');
});

test('validateTextPayload honours a custom maxLength', () => {
  expectOk(validateTextPayload('abcd', { maxLength: 4 }), 'abcd');
  expectFail(validateTextPayload('abcde', { maxLength: 4 }), 'TEXT_TOO_LONG');
});

test('validateTypeTextPayload validates the TYPE_TEXT body', () => {
  expectOk(validateTypeTextPayload({ text: 'hello' }), 'hello');
  expectFail(validateTypeTextPayload({ text: '' }), 'EMPTY_TEXT');
  expectFail(validateTypeTextPayload({}), 'INVALID_TEXT');
  expectFail(validateTypeTextPayload(null), 'INVALID_PAYLOAD');
  expectFail(validateTypeTextPayload('hello'), 'INVALID_PAYLOAD');
  expectFail(validateTypeTextPayload([{ text: 'hello' }]), 'INVALID_PAYLOAD');
});

// ─── Button payloads ─────────────────────────────────────────────────

test('validateButtonPayload validates BTN_DOWN / BTN_UP / BTN_TAP bodies', () => {
  expectOk(validateButtonPayload({ key: 'BTN_A' }), 'BTN_A');
  expectOk(validateButtonPayload({ key: 'F5' }), 'F5');
  expectOk(validateButtonPayload({ key: 'c' }), 'c');
  expectFail(validateButtonPayload({ key: '' }), 'INVALID_KEY');
  expectFail(validateButtonPayload({}), 'INVALID_KEY');
  expectFail(validateButtonPayload({ key: 'BTN_A && calc' }), 'INVALID_KEY');
  expectFail(validateButtonPayload(null), 'INVALID_PAYLOAD');
  expectFail(validateButtonPayload([]), 'INVALID_PAYLOAD');
});

// ─── Shell macro commands ────────────────────────────────────────────

test('validateShellCommand accepts single benign commands', () => {
  expectOk(validateShellCommand('start spotify'), 'start spotify');
  expectOk(validateShellCommand('  code .  '), 'code .', 'surrounding whitespace is trimmed');
  expectOk(validateShellCommand('explorer https://mashina-studio.eu'), 'explorer https://mashina-studio.eu');
  expectOk(validateShellCommand('start "" "C:\\Program Files\\App\\app.exe"'), 'start "" "C:\\Program Files\\App\\app.exe"');
});

test('validateShellCommand rejects empty, oversize and control-character commands', () => {
  expectFail(validateShellCommand(''), 'EMPTY_COMMAND');
  expectFail(validateShellCommand('   '), 'EMPTY_COMMAND');
  expectFail(validateShellCommand(null), 'INVALID_COMMAND');
  expectFail(validateShellCommand(42), 'INVALID_COMMAND');
  expectFail(validateShellCommand('echo hi\necho bye'), 'INVALID_COMMAND');
  expectFail(validateShellCommand('echo hi\u0000'), 'INVALID_COMMAND');
  expectFail(validateShellCommand('a'.repeat(MACRO_LIMITS.MAX_COMMAND_LENGTH + 1)), 'COMMAND_TOO_LONG');
});

test('validateShellCommand rejects chaining, pipes, redirection and subshells', () => {
  const unsafe = [
    'calc && shutdown /s',
    'calc; shutdown /s',
    'calc || shutdown /s',
    'echo hi | clip',
    'echo pwned > C:\\temp\\x.txt',
    'echo $(whoami)',
    'echo `whoami`',
    'echo %USERPROFILE% & del /q *',
    'calc < input.txt',
  ];
  for (const cmd of unsafe) {
    expectFail(validateShellCommand(cmd), 'UNSAFE_COMMAND');
  }
});

// ─── MACRO_EXEC payloads ─────────────────────────────────────────────

test('validateMacroPayload normalizes KEY payloads', () => {
  expectOk(validateMacroPayload({ action: 'KEY', key: 'btn_a' }), { action: 'KEY', key: 'BTN_A' });
  expectOk(validateMacroPayload({ action: 'key', key: 'lcontrol+c' }), { action: 'KEY', key: 'LCONTROL+C' });
  expectFail(validateMacroPayload({ action: 'KEY' }), 'INVALID_KEY');
  expectFail(validateMacroPayload({ action: 'KEY', key: '' }), 'INVALID_KEY');
  expectFail(validateMacroPayload({ action: 'KEY', key: 'LCONTROL+' }), 'INVALID_KEY');
});

test('validateMacroPayload normalizes TEXT payloads', () => {
  expectOk(validateMacroPayload({ action: 'TEXT', text: 'Hello, stream!' }), { action: 'TEXT', text: 'Hello, stream!' });
  expectFail(validateMacroPayload({ action: 'TEXT' }), 'INVALID_TEXT');
  expectFail(validateMacroPayload({ action: 'TEXT', text: '' }), 'EMPTY_TEXT');
  expectFail(validateMacroPayload({ action: 'TEXT', text: 42 }), 'INVALID_TEXT');
  expectFail(validateMacroPayload({ action: 'TEXT', text: 'ok\u0001' }), 'INVALID_TEXT');
});

test('validateMacroPayload gates SHELL actions behind allowShell', () => {
  expectFail(validateMacroPayload({ action: 'SHELL', cmd: 'start spotify' }), 'SHELL_DISABLED');
  expectFail(validateMacroPayload({ action: 'SHELL', cmd: 'start spotify' }, { allowShell: false }), 'SHELL_DISABLED');
  expectOk(
    validateMacroPayload({ action: 'SHELL', cmd: '  start spotify  ' }, { allowShell: true }),
    { action: 'SHELL', cmd: 'start spotify' }
  );
});

test('validateMacroPayload still rejects unsafe SHELL commands when allowed', () => {
  expectFail(validateMacroPayload({ action: 'SHELL', cmd: 'calc && shutdown /s' }, { allowShell: true }), 'UNSAFE_COMMAND');
  expectFail(validateMacroPayload({ action: 'SHELL', cmd: '' }, { allowShell: true }), 'EMPTY_COMMAND');
  expectFail(validateMacroPayload({ action: 'SHELL' }, { allowShell: true }), 'INVALID_COMMAND');
});

test('validateMacroPayload rejects structural problems', () => {
  expectFail(validateMacroPayload(null), 'INVALID_PAYLOAD');
  expectFail(validateMacroPayload(undefined), 'INVALID_PAYLOAD');
  expectFail(validateMacroPayload('KEY'), 'INVALID_PAYLOAD');
  expectFail(validateMacroPayload([]), 'INVALID_PAYLOAD');
  expectFail(validateMacroPayload({}), 'MISSING_ACTION');
  expectFail(validateMacroPayload({ action: '   ' }), 'MISSING_ACTION');
  expectFail(validateMacroPayload({ action: 123 }), 'MISSING_ACTION');
  expectFail(validateMacroPayload({ action: 'FORMAT_DISK' }), 'UNKNOWN_ACTION');
});

test('validateMacroPayload strips unexpected fields from the normalized output', () => {
  const result = validateMacroPayload({ action: 'KEY', key: 'BTN_A', extra: 'ignored', type: 'MACRO_EXEC' });
  expectOk(result, { action: 'KEY', key: 'BTN_A' });
  assert.deepEqual(Object.keys(result.value).sort(), ['action', 'key']);
});

test('validateMacroPayload never mutates its input', () => {
  const payload = { action: 'KEY', key: '  btn_a  ', extra: { nested: true } };
  const snapshot = JSON.parse(JSON.stringify(payload));
  validateMacroPayload(payload);
  validateMacroPayload(payload, { allowShell: true });
  assert.deepEqual(payload, snapshot);
});

test('isValidMacroPayload mirrors validateMacroPayload.ok', () => {
  assert.equal(isValidMacroPayload({ action: 'KEY', key: 'BTN_A' }), true);
  assert.equal(isValidMacroPayload({ action: 'KEY', key: 'BTN_A; x' }), false);
  assert.equal(isValidMacroPayload({ action: 'SHELL', cmd: 'start spotify' }), false);
  assert.equal(isValidMacroPayload({ action: 'SHELL', cmd: 'start spotify' }, { allowShell: true }), true);
  assert.equal(isValidMacroPayload(null), false);
});

// ─── Analog stick and pointer payloads ───────────────────────────────

test('input limits, stick ids and scroll directions are frozen', () => {
  assert.equal(Object.isFrozen(INPUT_LIMITS), true);
  assert.equal(Object.isFrozen(STICK_IDS), true);
  assert.equal(Object.isFrozen(SCROLL_DIRECTIONS), true);
  assert.deepEqual([...STICK_IDS], ['LEFT', 'RIGHT']);
  assert.deepEqual([...SCROLL_DIRECTIONS], [-1, 0, 1]);
  assert.equal(INPUT_LIMITS.MAX_POINTER_DELTA, 32767);
  assert.equal(INPUT_LIMITS.MAX_BUTTON, 5);
});

test('validateStickPayload normalizes the stick id and keeps in-range axes', () => {
  expectOk(validateStickPayload({ stick: 'LEFT', x: 0.5, y: -0.25 }), { stick: 'LEFT', x: 0.5, y: -0.25 });
  expectOk(validateStickPayload({ stick: ' right ', x: 0, y: 0 }), { stick: 'RIGHT', x: 0, y: 0 });
  expectOk(validateStickPayload({ stick: 'left', x: '-1', y: '0.5' }), { stick: 'LEFT', x: -1, y: 0.5 });
});

test('validateStickPayload clamps out-of-range axes to [-1, 1]', () => {
  expectOk(validateStickPayload({ stick: 'LEFT', x: 42, y: -42 }), { stick: 'LEFT', x: 1, y: -1 });
  expectOk(validateStickPayload({ stick: 'RIGHT', x: -2.5, y: 100 }), { stick: 'RIGHT', x: -1, y: 1 });
});

test('validateStickPayload rejects unknown sticks, non-finite axes and bad payloads', () => {
  expectFail(validateStickPayload({ stick: 'UP', x: 0, y: 0 }), 'INVALID_STICK');
  expectFail(validateStickPayload({ x: 0, y: 0 }), 'INVALID_STICK');
  expectFail(validateStickPayload({ stick: 1, x: 0, y: 0 }), 'INVALID_STICK');
  expectFail(validateStickPayload({ stick: 'LEFT', x: 'nope', y: 0 }), 'INVALID_AXIS');
  expectFail(validateStickPayload({ stick: 'LEFT', x: NaN, y: 0 }), 'INVALID_AXIS');
  expectFail(validateStickPayload({ stick: 'LEFT', x: Infinity, y: 0 }), 'INVALID_AXIS');
  expectFail(validateStickPayload({ stick: 'LEFT', x: 0 }), 'INVALID_AXIS');
  expectFail(validateStickPayload({ stick: 'LEFT', x: true, y: 0 }), 'INVALID_AXIS');
  expectFail(validateStickPayload(null), 'INVALID_PAYLOAD');
  expectFail(validateStickPayload('LEFT'), 'INVALID_PAYLOAD');
  expectFail(validateStickPayload([]), 'INVALID_PAYLOAD');
});

test('validateStickPayload strips unexpected fields and never mutates its input', () => {
  const payload = { stick: 'left', x: 0.5, y: 0.5, slot: 3, extra: { nested: true } };
  const snapshot = JSON.parse(JSON.stringify(payload));
  const result = validateStickPayload(payload);
  expectOk(result, { stick: 'LEFT', x: 0.5, y: 0.5 });
  assert.deepEqual(Object.keys(result.value).sort(), ['stick', 'x', 'y']);
  assert.deepEqual(payload, snapshot);
});

test('validateMouseMovePayload accepts deltas and clamps extreme motion', () => {
  expectOk(validateMouseMovePayload({ dx: 12, dy: -8 }), { dx: 12, dy: -8 });
  expectOk(validateMouseMovePayload({ dx: 0, dy: 0 }), { dx: 0, dy: 0 });
  expectOk(validateMouseMovePayload({ dx: '4', dy: '-4' }), { dx: 4, dy: -4 });
  expectOk(validateMouseMovePayload({ dx: 999999, dy: -999999 }), {
    dx: INPUT_LIMITS.MAX_POINTER_DELTA,
    dy: -INPUT_LIMITS.MAX_POINTER_DELTA,
  });
});

test('validateMouseMovePayload rejects missing, non-finite or non-object payloads', () => {
  expectFail(validateMouseMovePayload({ dy: 4 }), 'INVALID_DELTA');
  expectFail(validateMouseMovePayload({ dx: 4 }), 'INVALID_DELTA');
  expectFail(validateMouseMovePayload({ dx: 'left', dy: 0 }), 'INVALID_DELTA');
  expectFail(validateMouseMovePayload({ dx: NaN, dy: NaN }), 'INVALID_DELTA');
  expectFail(validateMouseMovePayload({ dx: Infinity, dy: 0 }), 'INVALID_DELTA');
  expectFail(validateMouseMovePayload({ dx: [], dy: 0 }), 'INVALID_DELTA');
  expectFail(validateMouseMovePayload(null), 'INVALID_PAYLOAD');
  expectFail(validateMouseMovePayload(undefined), 'INVALID_PAYLOAD');
  expectFail(validateMouseMovePayload(12), 'INVALID_PAYLOAD');
});

test('validateMouseClickPayload defaults to the primary button and bounds 1..5', () => {
  expectOk(validateMouseClickPayload({}), { button: 1 });
  expectOk(validateMouseClickPayload({ button: null }), { button: 1 });
  expectOk(validateMouseClickPayload({ button: 2 }), { button: 2 });
  expectOk(validateMouseClickPayload({ button: '3' }), { button: 3 });
  expectOk(validateMouseClickPayload({ button: 5, extra: true }), { button: 5 });
  expectOk(validateMouseClickPayload({ button: 99 }), { button: 5 });
  expectOk(validateMouseClickPayload({ button: -4 }), { button: 1 });
});

test('validateMouseClickPayload rejects fractional, out-of-range and bad payloads', () => {
  expectFail(validateMouseClickPayload({ button: 2.5 }), 'INVALID_BUTTON');
  expectFail(validateMouseClickPayload({ button: 0.5 }), 'INVALID_BUTTON');
  expectFail(validateMouseClickPayload({ button: 'right' }), 'INVALID_BUTTON');
  expectFail(validateMouseClickPayload([]), 'INVALID_PAYLOAD');
  expectFail(validateMouseClickPayload(null), 'INVALID_PAYLOAD');
});

test('validateMouseScrollPayload defaults to 0 and accepts only -1/0/1', () => {
  expectOk(validateMouseScrollPayload({}), { direction: 0 });
  expectOk(validateMouseScrollPayload({ direction: null }), { direction: 0 });
  expectOk(validateMouseScrollPayload({ direction: -1 }), { direction: -1 });
  expectOk(validateMouseScrollPayload({ direction: 1 }), { direction: 1 });
  expectOk(validateMouseScrollPayload({ direction: '0', extra: 1 }), { direction: 0 });
});

test('validateMouseScrollPayload rejects directions outside -1/0/1 and bad payloads', () => {
  expectFail(validateMouseScrollPayload({ direction: 2 }), 'INVALID_DIRECTION');
  expectFail(validateMouseScrollPayload({ direction: -3 }), 'INVALID_DIRECTION');
  expectFail(validateMouseScrollPayload({ direction: 0.5 }), 'INVALID_DIRECTION');
  expectFail(validateMouseScrollPayload({ direction: 'up' }), 'INVALID_DIRECTION');
  expectFail(validateMouseScrollPayload('up'), 'INVALID_PAYLOAD');
  expectFail(validateMouseScrollPayload(null), 'INVALID_PAYLOAD');
});

// ─── Lobby CLAIM_SLOT payloads ───────────────────────────────────────

test('lobby slot limits are frozen and expose the 1..8 slot range', () => {
  assert.equal(Object.isFrozen(LOBBY_LIMITS), true);
  assert.equal(LOBBY_LIMITS.MIN_SLOT, 1);
  assert.equal(LOBBY_LIMITS.MAX_SLOT, 8);
  assert.equal(LOBBY_LIMITS.MAX_NAME_LENGTH, 16);
});

test('validateClaimSlotPayload normalizes slot, name and colour', () => {
  expectOk(validateClaimSlotPayload({ slot: 3, name: 'Žan', color: '#AbCdEf' }), {
    slot: 3,
    name: 'Žan',
    color: '#AbCdEf',
  });
  expectOk(validateClaimSlotPayload({ slot: '8', name: '  Bexx  ', color: ' #00f0ff ' }), {
    slot: 8,
    name: 'Bexx',
    color: '#00f0ff',
  });
  expectOk(validateClaimSlotPayload({ slot: 3, name: 'Player', color: '#123456', extra: true }), {
    slot: 3,
    name: 'Player',
    color: '#123456',
  });
});

test('validateClaimSlotPayload keeps only the canonical output fields', () => {
  const result = validateClaimSlotPayload({ slot: 2, name: 'Anna', color: '#FF0000', slot2: 9, type: 'CLAIM_SLOT' });
  expectOk(result, { slot: 2, name: 'Anna', color: '#FF0000' });
  assert.deepEqual(Object.keys(result.value).sort(), ['color', 'name', 'slot']);
});

test('validateClaimSlotPayload sanitizes names, strips markup and caps them at 16 chars', () => {
  expectOk(validateClaimSlotPayload({ slot: 1, name: '<b>Hacker</b>' }), {
    slot: 1,
    name: 'bHacker/b',
    color: '#00f0ff',
  });
  expectOk(validateClaimSlotPayload({ slot: 2, name: 'A&B"quote\'' }), {
    slot: 2,
    name: 'ABquote',
    color: '#00f0ff',
  });
  const long = validateClaimSlotPayload({ slot: 4, name: 'X'.repeat(40) });
  assert.equal(long.ok, true);
  assert.equal(long.value.name.length, LOBBY_LIMITS.MAX_NAME_LENGTH);
});

test('validateClaimSlotPayload falls back to a default name and colour', () => {
  expectOk(validateClaimSlotPayload({ slot: 5 }), { slot: 5, name: 'Player 5', color: '#00f0ff' });
  expectOk(validateClaimSlotPayload({ slot: 5, name: '   ', color: 'red' }), {
    slot: 5,
    name: 'Player 5',
    color: '#00f0ff',
  });
  expectOk(validateClaimSlotPayload({ slot: 5, color: '#GGGGGG' }, { fallbackColor: '#123456' }), {
    slot: 5,
    name: 'Player 5',
    color: '#123456',
  });
  expectOk(validateClaimSlotPayload({ slot: 5, name: null, color: 42 }), {
    slot: 5,
    name: 'Player 5',
    color: '#00f0ff',
  });
});

test('validateClaimSlotPayload rejects out-of-range slots and non-object payloads', () => {
  for (const slot of [0, 9, -1, 100, 'abc', null, undefined, NaN]) {
    expectFail(validateClaimSlotPayload({ slot, name: 'Player' }), 'INVALID_SLOT');
  }
  expectFail(validateClaimSlotPayload({}), 'INVALID_SLOT');
  expectFail(validateClaimSlotPayload(null), 'INVALID_PAYLOAD');
  expectFail(validateClaimSlotPayload(undefined), 'INVALID_PAYLOAD');
  expectFail(validateClaimSlotPayload('3'), 'INVALID_PAYLOAD');
  expectFail(validateClaimSlotPayload([3]), 'INVALID_PAYLOAD');
});

test('validateClaimSlotPayload never mutates its input', () => {
  const payload = { slot: 6, name: ' <i>Zoe</i> ', color: 'bad', extra: { nested: true } };
  const snapshot = JSON.parse(JSON.stringify(payload));
  validateClaimSlotPayload(payload, { fallbackColor: '#ABCDEF' });
  assert.deepEqual(payload, snapshot);
});
