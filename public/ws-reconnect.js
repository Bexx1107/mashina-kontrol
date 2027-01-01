/**
 * MASHINA KONTROL — WebSocket Reconnect Backoff Scheduler
 *
 * Extracted from the `public/kontrol.js` IIFE so the reconnect/backoff logic can
 * be unit-tested in Node without a browser. Works both as a classic browser
 * <script> (exposes `window.MashinaReconnect`) and as a CommonJS module.
 *
 * Backoff contract (unchanged from the inline implementation):
 *   wait(attempt) = min(maxDelayMs, round(baseDelayMs * factor^(attempt - 1)))
 * `attempt` is 1-based, so the first retry waits exactly `baseDelayMs` and every
 * following retry grows by `factor` (1.5×) until it hits `maxDelayMs` (15s).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MashinaReconnect = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RECONNECT_BASE_MS = 1500;
  const RECONNECT_MAX_MS = 15000;
  const RECONNECT_FACTOR = 1.5;
  const COUNTDOWN_TICK_MS = 250;

  function toFiniteNumber(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /**
   * Capped exponential backoff wait for a 1-based retry attempt.
   *
   * @param {number} attempt       1-based retry attempt (invalid → 1)
   * @param {number} [baseDelayMs] Wait for the first attempt (defaults to 1500)
   * @param {{ maxDelayMs?: number, factor?: number }} [options]
   * @returns {number} Delay in milliseconds, never above `maxDelayMs`
   */
  function computeReconnectDelay(attempt, baseDelayMs, options) {
    const base = Math.max(0, toFiniteNumber(baseDelayMs, RECONNECT_BASE_MS));
    const opts = options || {};
    const max = Math.max(base, toFiniteNumber(opts.maxDelayMs, RECONNECT_MAX_MS));
    const factor = Math.max(1, toFiniteNumber(opts.factor, RECONNECT_FACTOR));
    const normalizedAttempt = Math.max(1, Math.floor(toFiniteNumber(attempt, 1)));
    const waitMs = Math.round(base * Math.pow(factor, normalizedAttempt - 1));
    return clamp(waitMs, 0, max);
  }

  /**
   * Whole seconds left until `dueAt` (rounded up, never negative). Used for the
   * "retry in Ns" banner copy; a missing/zero `dueAt` yields 0.
   *
   * @param {number} dueAt         Epoch ms timestamp of the next retry
   * @param {number} [nowMs]       Current epoch ms (defaults to Date.now())
   * @returns {number}
   */
  function remainingSeconds(dueAt, nowMs) {
    const due = toFiniteNumber(dueAt, 0);
    if (!(due > 0)) return 0;
    const now = toFiniteNumber(nowMs, Date.now());
    return Math.max(0, Math.ceil((due - now) / 1000));
  }

  /**
   * Stateful reconnect scheduler: owns the pending retry timeout, the backoff
   * attempt counter, the next-due timestamp and the 250ms countdown interval.
   *
   * All side effects are injected through callbacks/options so the scheduler
   * itself stays deterministic and testable:
   *   - `onSchedule({ attempt, waitMs, dueAt })` — a retry was scheduled (update UI)
   *   - `onAttempt()`                             — the retry timer fired (open socket)
   *   - `onCountdownTick(secondsLeft)`            — countdown interval tick
   *   - `onChange(snapshot)`                      — any state mutation (mirror into app state)
   * Timers/clock can be overridden via `setTimeout`, `clearTimeout`, `setInterval`,
   * `clearInterval` and `now`.
   *
   * @param {object} [options]
   */
  function createReconnectScheduler(options) {
    const opts = options || {};
    const baseDelayMs = Math.max(0, toFiniteNumber(opts.baseDelayMs, RECONNECT_BASE_MS));
    const maxDelayMs = Math.max(baseDelayMs, toFiniteNumber(opts.maxDelayMs, RECONNECT_MAX_MS));
    const factor = Math.max(1, toFiniteNumber(opts.factor, RECONNECT_FACTOR));
    const countdownTickMs = Math.max(1, toFiniteNumber(opts.countdownTickMs, COUNTDOWN_TICK_MS));
    const now = typeof opts.now === 'function' ? opts.now : function () { return Date.now(); };
    const setTimeoutFn = typeof opts.setTimeout === 'function'
      ? opts.setTimeout
      : function (fn, ms) { return setTimeout(fn, ms); };
    const clearTimeoutFn = typeof opts.clearTimeout === 'function'
      ? opts.clearTimeout
      : function (id) { clearTimeout(id); };
    const setIntervalFn = typeof opts.setInterval === 'function'
      ? opts.setInterval
      : function (fn, ms) { return setInterval(fn, ms); };
    const clearIntervalFn = typeof opts.clearInterval === 'function'
      ? opts.clearInterval
      : function (id) { clearInterval(id); };

    const onSchedule = typeof opts.onSchedule === 'function' ? opts.onSchedule : function () {};
    const onAttempt = typeof opts.onAttempt === 'function' ? opts.onAttempt : function () {};
    const onCountdownTick = typeof opts.onCountdownTick === 'function' ? opts.onCountdownTick : function () {};
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};

    let attempt = 0;
    let dueAt = 0;
    let retryTimer = null;
    let countdownTimer = null;

    function snapshot() {
      return {
        attempt: attempt,
        dueAt: dueAt,
        retryTimer: retryTimer,
        countdownTimer: countdownTimer,
        pending: retryTimer !== null,
      };
    }

    function notify() {
      onChange(snapshot());
    }

    function stopTimer() {
      if (retryTimer !== null) {
        clearTimeoutFn(retryTimer);
        retryTimer = null;
      }
    }

    function stopCountdown() {
      if (countdownTimer !== null) {
        clearIntervalFn(countdownTimer);
        countdownTimer = null;
      }
    }

    /**
     * Schedule the next reconnect attempt. Cancels any pending timer first, so
     * only one retry can ever be in flight. Returns the wait in milliseconds.
     */
    function schedule(delay) {
      stopTimer();
      const baseDelay = delay === undefined || delay === null ? baseDelayMs : delay;
      attempt += 1;
      const waitMs = computeReconnectDelay(attempt, baseDelay, { maxDelayMs: maxDelayMs, factor: factor });
      dueAt = now() + waitMs;

      retryTimer = setTimeoutFn(function () {
        retryTimer = null;
        stopCountdown();
        dueAt = 0;
        notify();
        onAttempt();
      }, waitMs);

      stopCountdown();
      countdownTimer = setIntervalFn(function () {
        onCountdownTick(remainingSeconds(dueAt, now()));
      }, countdownTickMs);

      notify();
      onSchedule({ attempt: attempt, waitMs: waitMs, dueAt: dueAt });
      return waitMs;
    }

    /** Drop the pending retry timeout but keep the attempt counter and countdown. */
    function cancelTimer() {
      const hadTimer = retryTimer !== null;
      stopTimer();
      if (hadTimer) notify();
    }

    /** Stop the countdown interval and clear the due timestamp. */
    function clearCountdown() {
      stopCountdown();
      dueAt = 0;
      notify();
    }

    /** Restart the countdown interval for the current `dueAt` (no-op if unset). */
    function startCountdown() {
      stopCountdown();
      if (dueAt) {
        countdownTimer = setIntervalFn(function () {
          onCountdownTick(remainingSeconds(dueAt, now()));
        }, countdownTickMs);
      }
      notify();
    }

    /** Cancel everything in flight while preserving the backoff attempt counter. */
    function cancel() {
      stopTimer();
      stopCountdown();
      dueAt = 0;
      notify();
    }

    /** Full reset — cancels timers/countdown and zeroes the attempt counter. */
    function reset() {
      stopTimer();
      stopCountdown();
      attempt = 0;
      dueAt = 0;
      notify();
    }

    return {
      schedule: schedule,
      cancelTimer: cancelTimer,
      clearCountdown: clearCountdown,
      startCountdown: startCountdown,
      cancel: cancel,
      reset: reset,
      snapshot: snapshot,
      get attempt() { return attempt; },
      get dueAt() { return dueAt; },
      get pending() { return retryTimer !== null; },
      get countdownActive() { return countdownTimer !== null; },
    };
  }

  return Object.freeze({
    RECONNECT_BASE_MS: RECONNECT_BASE_MS,
    RECONNECT_MAX_MS: RECONNECT_MAX_MS,
    RECONNECT_FACTOR: RECONNECT_FACTOR,
    COUNTDOWN_TICK_MS: COUNTDOWN_TICK_MS,
    computeReconnectDelay: computeReconnectDelay,
    remainingSeconds: remainingSeconds,
    createReconnectScheduler: createReconnectScheduler,
  });
});
