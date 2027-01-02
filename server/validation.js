'use strict';

/**
 * MASHINA KONTROL — Input Validation Helpers
 *
 * Pure, dependency-free validators for payloads arriving over the WebSocket
 * control channel (macro deck, typed text, button presses).
 *
 * Part of Mashina Studio (https://mashina-studio.eu)
 * Author: Mashina Studio / Bexx
 *
 * Conventions:
 *  - Every validator is total: it never throws and never mutates its input.
 *  - Every validator returns a result object `{ ok, value, error }`:
 *      ok: true  -> `value` holds the normalized payload, `error` is null
 *      ok: false -> `value` is null, `error` is `{ code, message }`
 *  - Error `code` values are stable, machine-readable identifiers:
 *      INVALID_PAYLOAD, MISSING_ACTION, UNKNOWN_ACTION, INVALID_KEY,
 *      INVALID_TEXT, EMPTY_TEXT, TEXT_TOO_LONG, INVALID_COMMAND,
 *      EMPTY_COMMAND, COMMAND_TOO_LONG, UNSAFE_COMMAND, SHELL_DISABLED,
 *      INVALID_STICK, INVALID_AXIS, INVALID_DELTA, INVALID_BUTTON,
 *      INVALID_DIRECTION, INVALID_SLOT
 */

const MACRO_LIMITS = Object.freeze({
  MAX_KEY_LENGTH: 64,
  MAX_CHORD_TOKENS: 5,
  MAX_TEXT_LENGTH: 4096,
  MAX_COMMAND_LENGTH: 512,
});

const MACRO_ACTIONS = Object.freeze(['KEY', 'TEXT', 'SHELL']);

// Analog stick and pointer limits. MAX_POINTER_DELTA mirrors the int16 range of
// the compact binary trackpad frame so JSON and binary motion stay consistent.
const INPUT_LIMITS = Object.freeze({
  MAX_AXIS: 1,
  MAX_POINTER_DELTA: 32767,
  MIN_BUTTON: 1,
  MAX_BUTTON: 5,
});

const STICK_IDS = Object.freeze(['LEFT', 'RIGHT']);
const SCROLL_DIRECTIONS = Object.freeze([-1, 0, 1]);

// Lobby slot limits. The lobby exposes 8 player slots, each with a display
// name capped at 16 characters.
const LOBBY_LIMITS = Object.freeze({
  MIN_SLOT: 1,
  MAX_SLOT: 8,
  MAX_NAME_LENGTH: 16,
});

// Characters stripped from a player display name before broadcast.
const NAME_STRIP_RE = /[<>&"']/g;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

// Named keys are ASCII identifiers: A, BTN_A, NUM_0, F13, MEDIA_VOL_UP ...
const NAMED_KEY_RE = /^[A-Za-z0-9_]+$/;

// Tab (0x09), LF (0x0A) and CR (0x0D) are allowed inside typed text because
// multi-line text entry relies on them. Every other control character is not.
const FORBIDDEN_TEXT_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

// Any control character (including newlines) is rejected inside shell macros.
const ANY_CONTROL_RE = /[\u0000-\u001F\u007F]/;

// Characters that chain, redirect or evaluate a second command.
const SHELL_CHAIN_RE = /[;&|`<>\r\n]/;
const SHELL_SUBSHELL_RE = /\$\(/;

function ok(value) {
  return { ok: true, value, error: null };
}

function fail(code, message) {
  return { ok: false, value: null, error: { code, message } };
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function resolveLimit(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/**
 * A single printable ASCII character (0x20..0x7E) is always a valid key,
 * e.g. "A", "1", "/" or "-".
 */
function isPrintableAsciiChar(ch) {
  if (typeof ch !== 'string' || ch.length !== 1) return false;
  const code = ch.charCodeAt(0);
  return code >= 0x20 && code <= 0x7e;
}

/**
 * A single token inside a key spec (a lone key or one chord participant).
 */
function isValidKeyToken(token) {
  if (typeof token !== 'string' || token.length === 0) return false;
  if (token.length === 1) return isPrintableAsciiChar(token);
  if (token.length > MACRO_LIMITS.MAX_KEY_LENGTH) return false;
  return NAMED_KEY_RE.test(token);
}

/**
 * Normalize a key spec into the canonical form the input engine expects.
 *
 * Accepted forms:
 *  - single printable character: "A", "/", "-"   (case preserved)
 *  - named key: "BTN_A", "F13", "MEDIA_VOL_UP"   (upper-cased)
 *  - modifier chord: "LCONTROL+LSHIFT+M"         (upper-cased, max 4 joins)
 *
 * Returns the normalized spec, or null when the spec is malformed.
 */
function normalizeKeySpec(key) {
  if (typeof key !== 'string') return null;
  const trimmed = key.trim();
  if (trimmed.length === 0 || trimmed.length > MACRO_LIMITS.MAX_KEY_LENGTH) return null;

  if (trimmed.length === 1) {
    return isPrintableAsciiChar(trimmed) ? trimmed : null;
  }

  const tokens = trimmed.toUpperCase().split('+').map((token) => token.trim());
  if (tokens.length > MACRO_LIMITS.MAX_CHORD_TOKENS) return null;
  for (const token of tokens) {
    if (!isValidKeyToken(token)) return null;
  }
  return tokens.join('+');
}

/**
 * Validate a key spec (named key, single character or modifier chord).
 * @returns {{ok: boolean, value: string|null, error: {code: string, message: string}|null}}
 */
function validateKeySpec(key) {
  const normalized = normalizeKeySpec(key);
  if (normalized === null) {
    return fail(
      'INVALID_KEY',
      'Key must be a single printable character, a named key (e.g. BTN_A, F13) or a modifier chord (e.g. LCONTROL+LSHIFT+M)'
    );
  }
  return ok(normalized);
}

/**
 * Validate the free-form text typed by a TYPE_TEXT or MACRO_EXEC(TEXT) message.
 */
function validateTextPayload(text, options = {}) {
  const maxLength = resolveLimit(options.maxLength, MACRO_LIMITS.MAX_TEXT_LENGTH);

  if (typeof text !== 'string') {
    return fail('INVALID_TEXT', 'Text payload must be a string');
  }
  if (text.length === 0) {
    return fail('EMPTY_TEXT', 'Text payload must not be empty');
  }
  if (text.length > maxLength) {
    return fail('TEXT_TOO_LONG', `Text payload exceeds ${maxLength} characters`);
  }
  if (FORBIDDEN_TEXT_CONTROL_RE.test(text)) {
    return fail('INVALID_TEXT', 'Text payload contains disallowed control characters');
  }
  return ok(text);
}

/**
 * Validate the `{ text }` body of a TYPE_TEXT message.
 */
function validateTypeTextPayload(payload, options = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return fail('INVALID_PAYLOAD', 'Payload must be an object');
  }
  return validateTextPayload(payload.text, options);
}

/**
 * Validate the `{ key }` body of a BTN_DOWN / BTN_UP / BTN_TAP message.
 */
function validateButtonPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return fail('INVALID_PAYLOAD', 'Payload must be an object');
  }
  return validateKeySpec(payload.key);
}

/**
 * Validate a shell macro command.
 *
 * Shell macros are intentionally restricted to a single command: chaining,
 * redirection, pipes, backticks and `$(...)` substitution are rejected even
 * when the operator opted in with ALLOW_SHELL_MACROS=true.
 */
function validateShellCommand(cmd, options = {}) {
  const maxLength = resolveLimit(options.maxLength, MACRO_LIMITS.MAX_COMMAND_LENGTH);

  if (typeof cmd !== 'string') {
    return fail('INVALID_COMMAND', 'Shell command must be a string');
  }
  const trimmed = cmd.trim();
  if (trimmed.length === 0) {
    return fail('EMPTY_COMMAND', 'Shell command must not be empty');
  }
  if (trimmed.length > maxLength) {
    return fail('COMMAND_TOO_LONG', `Shell command exceeds ${maxLength} characters`);
  }
  if (ANY_CONTROL_RE.test(trimmed)) {
    return fail('INVALID_COMMAND', 'Shell command must not contain control characters');
  }
  if (SHELL_CHAIN_RE.test(trimmed) || SHELL_SUBSHELL_RE.test(trimmed)) {
    return fail(
      'UNSAFE_COMMAND',
      'Shell command must be a single command without chaining, pipes, redirection or subshell substitution'
    );
  }
  return ok(trimmed);
}

/**
 * Validate a MACRO_EXEC payload and return its normalized form.
 *
 * @param {*} payload               Raw `msg.payload` from the WebSocket frame.
 * @param {{allowShell?: boolean}} options
 *   `allowShell` mirrors the daemon's ALLOW_SHELL_MACROS gate. When false,
 *   SHELL actions are rejected with the SHELL_DISABLED code.
 * @returns {{ok: boolean, value: {action: string}|null, error: {code: string, message: string}|null}}
 */
function validateMacroPayload(payload, options = {}) {
  const allowShell = options.allowShell === true;

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return fail('INVALID_PAYLOAD', 'Macro payload must be an object');
  }

  const action = typeof payload.action === 'string' ? payload.action.trim().toUpperCase() : '';
  if (action.length === 0) {
    return fail('MISSING_ACTION', 'Macro payload requires an action (KEY, TEXT or SHELL)');
  }
  if (!MACRO_ACTIONS.includes(action)) {
    return fail('UNKNOWN_ACTION', `Unsupported macro action: ${String(payload.action).slice(0, 24)}`);
  }

  if (action === 'KEY') {
    const key = validateKeySpec(payload.key);
    if (!key.ok) return key;
    return ok({ action: 'KEY', key: key.value });
  }

  if (action === 'TEXT') {
    const text = validateTextPayload(payload.text);
    if (!text.ok) return text;
    return ok({ action: 'TEXT', text: text.value });
  }

  if (!allowShell) {
    return fail('SHELL_DISABLED', 'Shell macros are disabled. Set ALLOW_SHELL_MACROS=true to enable.');
  }

  const command = validateShellCommand(payload.cmd);
  if (!command.ok) return command;
  return ok({ action: 'SHELL', cmd: command.value });
}

/**
 * Convenience boolean wrapper around validateMacroPayload.
 */
function isValidMacroPayload(payload, options = {}) {
  return validateMacroPayload(payload, options).ok;
}

/**
 * Coerce a single finite number and clamp it into `[min, max]`.
 * Returns null when the value is missing or not a finite number.
 */
function clampFiniteNumber(value, min, max) {
  let n;
  if (typeof value === 'number') {
    n = value;
  } else if (typeof value === 'string' && value.trim().length > 0) {
    n = Number(value);
  } else {
    return null;
  }
  if (!Number.isFinite(n)) return null;
  return Math.min(Math.max(n, min), max);
}

/**
 * Validate a STICK_MOVE payload.
 *
 * `stick` is normalized to `LEFT` / `RIGHT` and both axes are clamped to the
 * normalized `[-1, 1]` range the virtual pad expects, so a malformed client can
 * never push out-of-range values into the native axis bridge.
 */
function validateStickPayload(payload) {
  if (!isPlainObject(payload)) {
    return fail('INVALID_PAYLOAD', 'Payload must be an object');
  }
  const stick = typeof payload.stick === 'string' ? payload.stick.trim().toUpperCase() : '';
  if (!STICK_IDS.includes(stick)) {
    return fail('INVALID_STICK', 'Stick must be LEFT or RIGHT');
  }
  const x = clampFiniteNumber(payload.x, -INPUT_LIMITS.MAX_AXIS, INPUT_LIMITS.MAX_AXIS);
  const y = clampFiniteNumber(payload.y, -INPUT_LIMITS.MAX_AXIS, INPUT_LIMITS.MAX_AXIS);
  if (x === null || y === null) {
    return fail('INVALID_AXIS', 'Stick axes x and y must be finite numbers');
  }
  return ok({ stick, x, y });
}

/**
 * Validate a MOUSE_MOVE payload: pointer deltas clamped to the int16 range of
 * the binary trackpad frame.
 */
function validateMouseMovePayload(payload) {
  if (!isPlainObject(payload)) {
    return fail('INVALID_PAYLOAD', 'Payload must be an object');
  }
  const maxDelta = INPUT_LIMITS.MAX_POINTER_DELTA;
  const dx = clampFiniteNumber(payload.dx, -maxDelta, maxDelta);
  const dy = clampFiniteNumber(payload.dy, -maxDelta, maxDelta);
  if (dx === null || dy === null) {
    return fail('INVALID_DELTA', 'Pointer deltas dx and dy must be finite numbers');
  }
  return ok({ dx, dy });
}

/**
 * Validate a MOUSE_CLICK payload. A missing button defaults to the primary
 * button (1); anything outside 1..5 is rejected.
 */
function validateMouseClickPayload(payload) {
  if (!isPlainObject(payload)) {
    return fail('INVALID_PAYLOAD', 'Payload must be an object');
  }
  const raw = payload.button === undefined || payload.button === null ? 1 : payload.button;
  const button = clampFiniteNumber(raw, INPUT_LIMITS.MIN_BUTTON, INPUT_LIMITS.MAX_BUTTON);
  if (button === null || !Number.isInteger(Number(raw))) {
    return fail('INVALID_BUTTON', 'Mouse button must be an integer between 1 and 5');
  }
  return ok({ button });
}

/**
 * Validate a MOUSE_SCROLL payload. A missing direction defaults to 0; only
 * -1 (previous/up), 0 (no-op) and 1 (next/down) are accepted.
 */
function validateMouseScrollPayload(payload) {
  if (!isPlainObject(payload)) {
    return fail('INVALID_PAYLOAD', 'Payload must be an object');
  }
  const raw = payload.direction === undefined || payload.direction === null ? 0 : payload.direction;
  const direction = Number(raw);
  if (!Number.isFinite(direction) || !SCROLL_DIRECTIONS.includes(direction)) {
    return fail('INVALID_DIRECTION', 'Scroll direction must be -1, 0 or 1');
  }
  return ok({ direction });
}

/**
 * Validate and normalize a CLAIM_SLOT payload.
 *
 * `slot` must parse to an integer between 1 and 8 (inclusive). `name` is
 * sanitized (markup characters stripped, trimmed) and capped at 16 characters,
 * falling back to `Player <slot>` when nothing usable remains. `color` must be
 * a `#RRGGBB` hex colour, otherwise the caller-supplied `fallbackColor` is used.
 *
 * @param {*} payload
 * @param {{fallbackColor?: string}} options
 */
function validateClaimSlotPayload(payload, options = {}) {
  if (!isPlainObject(payload)) {
    return fail('INVALID_PAYLOAD', 'Slot payload must be an object');
  }
  const slot = parseInt(payload.slot, 10);
  if (!Number.isInteger(slot) || slot < LOBBY_LIMITS.MIN_SLOT || slot > LOBBY_LIMITS.MAX_SLOT) {
    return fail(
      'INVALID_SLOT',
      `Invalid slot number (${LOBBY_LIMITS.MIN_SLOT}-${LOBBY_LIMITS.MAX_SLOT})`
    );
  }

  let name = typeof payload.name === 'string' ? payload.name : '';
  name = name.trim().replace(NAME_STRIP_RE, '').slice(0, LOBBY_LIMITS.MAX_NAME_LENGTH);
  if (name.length === 0) name = `Player ${slot}`;

  const rawColor = typeof payload.color === 'string' ? payload.color.trim() : '';
  const fallbackColor =
    typeof options.fallbackColor === 'string' && HEX_COLOR_RE.test(options.fallbackColor)
      ? options.fallbackColor
      : '#00f0ff';
  const color = HEX_COLOR_RE.test(rawColor) ? rawColor : fallbackColor;

  return ok({ slot, name, color });
}

module.exports = {
  MACRO_LIMITS,
  MACRO_ACTIONS,
  INPUT_LIMITS,
  LOBBY_LIMITS,
  STICK_IDS,
  SCROLL_DIRECTIONS,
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
  validateStickPayload,
  validateMouseMovePayload,
  validateMouseClickPayload,
  validateMouseScrollPayload,
  validateClaimSlotPayload,
};
