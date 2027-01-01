'use strict';

/**
 * MASHINA KONTROL — Unit tests for public/ws-reconnect.js
 *
 * Covers the reconnect/backoff contract extracted out of public/kontrol.js:
 * pure backoff math, countdown seconds, and the stateful scheduler driven by
 * a deterministic fake clock (no real timers, no browser).
 *
 * Run with: npm test  (or: node test/ws-reconnect.test.js)
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const reconnect = require(path.join(__dirname, '..', 'public', 'ws-reconnect.js'));
const {
  RECONNECT_BASE_MS,
  RECONNECT_MAX_MS,
  RECONNECT_FACTOR,
  COUNTDOWN_TICK_MS,
  computeReconnectDelay,
  remainingSeconds,
  createReconnectScheduler,
} = reconnect;

// ─── Fake clock / timers ─────────────────────────────────────────────

function createFakeClock(startMs = 1000000) {
  let now = startMs;
  let nextId = 1;
  const timeouts = new Map();
  const intervals = new Map();

  function nextEvent(limit) {
    let best = null;
    for (const [id, entry] of timeouts) {
      if (entry.at <= limit && (best === null || entry.at < best.at)) {
        best = { id, at: entry.at, kind: 'timeout', entry };
      }
    }
    for (const [id, entry] of intervals) {
      if (entry.nextAt <= limit && (best === null || entry.nextAt < best.at)) {
        best = { id, at: entry.nextAt, kind: 'interval', entry };
      }
    }
    return best;
  }

  return {
    now: () => now,
    setTimeout(fn, ms) {
      const id = nextId++;
      timeouts.set(id, { fn, at: now + ms, ms });
      return id;
    },
    clearTimeout(id) {
      timeouts.delete(id);
    },
    setInterval(fn, ms) {
      const id = nextId++;
      intervals.set(id, { fn, ms, nextAt: now + ms });
      return id;
    },
    clearInterval(id) {
      intervals.delete(id);
    },
    pendingTimeouts: () => Array.from(timeouts.values()).map((t) => t.ms),
    pendingTimeoutCount: () => timeouts.size,
    pendingIntervalCount: () => intervals.size,
    tick(ms) {
      now += ms;
    },
    advance(ms) {
      const target = now + ms;
      for (;;) {
        const next = nextEvent(target);
        if (!next) break;
        now = next.at;
        if (next.kind === 'timeout') {
          timeouts.delete(next.id);
          next.entry.fn();
        } else {
          next.entry.nextAt = now + next.entry.ms;
          next.entry.fn();
        }
      }
      now = target;
    },
  };
}

function createHarness(options = {}) {
  const clock = createFakeClock();
  const events = {
    schedules: [],
    attempts: [],
    ticks: [],
    snapshots: [],
  };
  const scheduler = createReconnectScheduler({
    now: clock.now,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    setInterval: clock.setInterval,
    clearInterval: clock.clearInterval,
    onSchedule: (info) => events.schedules.push(info),
    onAttempt: () => events.attempts.push(clock.now()),
    onCountdownTick: (secs) => events.ticks.push(secs),
    onChange: (snap) => events.snapshots.push(snap),
    ...options,
  });
  return { clock, events, scheduler };
}

// ─── Module surface ──────────────────────────────────────────────────

test('module exports a frozen API with the shipped reconnect constants', () => {
  assert.equal(Object.isFrozen(reconnect), true);
  assert.equal(RECONNECT_BASE_MS, 1500);
  assert.equal(RECONNECT_MAX_MS, 15000);
  assert.equal(RECONNECT_FACTOR, 1.5);
  assert.equal(COUNTDOWN_TICK_MS, 250);
  assert.equal(typeof computeReconnectDelay, 'function');
  assert.equal(typeof remainingSeconds, 'function');
  assert.equal(typeof createReconnectScheduler, 'function');
  assert.equal(typeof globalThis.MashinaReconnect, 'undefined', 'Node require() must not pollute globals');
});

// ─── Backoff math ────────────────────────────────────────────────────

test('computeReconnectDelay grows 1.5x per attempt from the default base', () => {
  assert.equal(computeReconnectDelay(1), 1500);
  assert.equal(computeReconnectDelay(2), 2250);
  assert.equal(computeReconnectDelay(3), 3375);
  assert.equal(computeReconnectDelay(4), 5063);
  assert.equal(computeReconnectDelay(5), 7594);
  assert.equal(computeReconnectDelay(6), 11391);
});

test('computeReconnectDelay caps at RECONNECT_MAX_MS for later attempts', () => {
  assert.equal(computeReconnectDelay(7), RECONNECT_MAX_MS);
  assert.equal(computeReconnectDelay(20), RECONNECT_MAX_MS);
  assert.equal(computeReconnectDelay(1000), RECONNECT_MAX_MS);
});

test('computeReconnectDelay honours a per-call base delay override', () => {
  assert.equal(computeReconnectDelay(1, 100), 100);
  assert.equal(computeReconnectDelay(2, 100), 150);
  assert.equal(computeReconnectDelay(3, 100), 225);
  assert.equal(computeReconnectDelay(1, 2000), 2000);
  assert.equal(computeReconnectDelay(2, 2000), 3000);
  assert.equal(computeReconnectDelay(6, 2000), RECONNECT_MAX_MS, 'cap still applies to the override');
});

test('computeReconnectDelay supports custom factor and maxDelayMs', () => {
  const opts = { maxDelayMs: 4000, factor: 2 };
  assert.equal(computeReconnectDelay(1, 1000, opts), 1000);
  assert.equal(computeReconnectDelay(2, 1000, opts), 2000);
  assert.equal(computeReconnectDelay(3, 1000, opts), 4000);
  assert.equal(computeReconnectDelay(6, 1000, opts), 4000);
});

test('computeReconnectDelay normalizes malformed attempts and bases', () => {
  assert.equal(computeReconnectDelay(0), RECONNECT_BASE_MS, 'attempt 0 is treated as the first attempt');
  assert.equal(computeReconnectDelay(-5), RECONNECT_BASE_MS);
  assert.equal(computeReconnectDelay(1.9), RECONNECT_BASE_MS, 'fractional attempts floor to 1');
  assert.equal(computeReconnectDelay(undefined), RECONNECT_BASE_MS);
  assert.equal(computeReconnectDelay('3'), 3375, 'numeric strings are coerced');
  assert.equal(computeReconnectDelay(2, 'nope'), 2250, 'invalid base falls back to the default');
  assert.equal(computeReconnectDelay(1, -100), 0, 'negative bases clamp to zero');
  assert.equal(computeReconnectDelay(3, 100, { factor: 0.5 }), 100, 'factor below 1 is clamped to 1');
});

// ─── Countdown seconds ───────────────────────────────────────────────

test('remainingSeconds rounds up and never goes negative', () => {
  assert.equal(remainingSeconds(0, 1000), 0);
  assert.equal(remainingSeconds(undefined, 1000), 0);
  assert.equal(remainingSeconds(null, 1000), 0);
  assert.equal(remainingSeconds(1000, 3000), 0, 'past due timestamps clamp to zero');
  assert.equal(remainingSeconds(1001, 1000), 1, 'sub-second remainders round up to 1s');
  assert.equal(remainingSeconds(2000, 1000), 1);
  assert.equal(remainingSeconds(2001, 1000), 2);
  assert.equal(remainingSeconds(15000, 1000), 14);
});

test('remainingSeconds defaults to Date.now() when nowMs is omitted', () => {
  assert.equal(remainingSeconds(Date.now() + 5000), 5);
  assert.equal(remainingSeconds(Date.now() - 5000), 0);
});

// ─── Scheduler: scheduling & backoff ─────────────────────────────────

test('schedule() arms a capped-backoff retry and the 250ms countdown tick', () => {
  const { clock, events, scheduler } = createHarness();

  const waitMs = scheduler.schedule();

  assert.equal(waitMs, 1500);
  assert.equal(scheduler.attempt, 1);
  assert.equal(scheduler.dueAt, clock.now() + 1500);
  assert.equal(scheduler.pending, true);
  assert.equal(scheduler.countdownActive, true);
  assert.deepEqual(clock.pendingTimeouts(), [1500]);
  assert.equal(clock.pendingIntervalCount(), 1);
  assert.equal(events.schedules.length, 1);
  assert.deepEqual(events.schedules[0], { attempt: 1, waitMs: 1500, dueAt: clock.now() + 1500 });
  assert.equal(events.attempts.length, 0, 'the retry callback must not fire before the delay elapses');
  assert.equal(events.snapshots[events.snapshots.length - 1].dueAt, clock.now() + 1500);
});

test('repeated schedule() calls back off geometrically and cap at 15s', () => {
  const { events, scheduler } = createHarness();

  const waits = [];
  for (let i = 0; i < 8; i++) waits.push(scheduler.schedule());

  assert.deepEqual(waits, [1500, 2250, 3375, 5063, 7594, 11391, 15000, 15000]);
  assert.equal(scheduler.attempt, 8);
  assert.deepEqual(events.schedules.map((s) => s.attempt), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('schedule() cancels any pending timer so only one retry is ever in flight', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500
  scheduler.schedule(); // 2250 replaces it

  assert.equal(scheduler.attempt, 2);
  assert.equal(scheduler.pending, true);
  assert.equal(events.schedules.length, 2);
  assert.equal(clock.pendingTimeoutCount(), 1, 'the superseded timeout must be cleared');
  assert.deepEqual(clock.pendingTimeouts(), [2250]);

  scheduler.schedule(100); // attempt 3 -> round(100 * 1.5^2) = 225
  assert.equal(scheduler.attempt, 3);
  assert.equal(clock.pendingTimeoutCount(), 1);
  assert.deepEqual(clock.pendingTimeouts(), [225]);
});

test('only the latest scheduled retry fires after the clock advances', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500
  scheduler.schedule(); // 2250 replaces the 1500 timer

  clock.advance(1500);
  assert.equal(events.attempts.length, 0, 'the replaced timer must never fire');

  clock.advance(750);
  assert.equal(events.attempts.length, 1, 'only the surviving retry fires at 2250ms');
});

test('schedule(delay) uses the per-call base delay for the first attempt', () => {
  const { events, scheduler } = createHarness();

  assert.equal(scheduler.schedule(2000), 2000);
  assert.deepEqual(events.schedules[0], { attempt: 1, waitMs: 2000, dueAt: 1000000 + 2000 });

  assert.equal(scheduler.schedule(100), 150, 'attempt 2 applies 1.5x to the new base');
  assert.equal(scheduler.schedule(100), 225, 'attempt 3 applies 1.5^2');
});

// ─── Scheduler: timer firing & countdown ─────────────────────────────

test('the retry timer fires onAttempt once, clears the countdown and keeps the attempt', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500
  clock.advance(1499);
  assert.equal(events.attempts.length, 0);
  assert.equal(scheduler.pending, true);

  clock.advance(1);
  assert.equal(events.attempts.length, 1);
  assert.equal(events.attempts[0], 1000000 + 1500);
  assert.equal(scheduler.pending, false, 'the timeout handle is released before onAttempt runs');
  assert.equal(scheduler.dueAt, 0);
  assert.equal(scheduler.countdownActive, false);
  assert.equal(scheduler.attempt, 1, 'attempt counter resets only via reset()');
  assert.equal(clock.pendingIntervalCount(), 0);
});

test('the countdown interval emits decreasing whole seconds until the retry fires', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500ms
  clock.advance(1500);

  assert.deepEqual(events.ticks, [2, 1, 1, 1, 1]);
  assert.equal(events.attempts.length, 1);
});

test('a failed reconnect keeps incrementing the backoff across fired attempts', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500
  clock.advance(1500);
  assert.equal(events.attempts.length, 1);

  assert.equal(scheduler.schedule(), 2250, 'second attempt still counts as attempt 2');
  clock.advance(2250);
  assert.equal(events.attempts.length, 2);

  assert.equal(scheduler.schedule(), 3375);
  clock.advance(3375);
  assert.equal(events.attempts.length, 3);
  assert.deepEqual(events.schedules.map((s) => s.attempt), [1, 2, 3]);
});

// ─── Scheduler: cancel / clear / reset ───────────────────────────────

test('cancelTimer() drops the pending retry but preserves attempt and countdown', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500
  scheduler.cancelTimer();

  assert.equal(scheduler.pending, false);
  assert.equal(scheduler.attempt, 1);
  assert.equal(scheduler.dueAt, 1000000 + 1500);
  assert.equal(scheduler.countdownActive, true);

  clock.advance(5000);
  assert.equal(events.attempts.length, 0, 'the cancelled retry never fires');
});

test('cancelTimer() is a no-op (and silent) when nothing is pending', () => {
  const { events, scheduler } = createHarness();

  const before = events.snapshots.length;
  scheduler.cancelTimer();
  assert.equal(events.snapshots.length, before);
  assert.equal(scheduler.pending, false);
});

test('clearCountdown() stops the interval and zeroes dueAt but keeps the pending retry', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // 1500
  scheduler.clearCountdown();

  assert.equal(scheduler.countdownActive, false);
  assert.equal(scheduler.dueAt, 0);
  assert.equal(scheduler.pending, true);
  assert.equal(scheduler.attempt, 1);
  assert.equal(clock.pendingIntervalCount(), 0);

  const ticksBefore = events.ticks.length;
  clock.advance(1500);
  assert.equal(events.ticks.length, ticksBefore, 'no countdown ticks after clearCountdown()');
  assert.equal(events.attempts.length, 1, 'the retry itself still fires');
});

test('startCountdown() restarts the interval only while dueAt is set', () => {
  const { clock, scheduler } = createHarness();

  scheduler.startCountdown();
  assert.equal(scheduler.countdownActive, false, 'no interval without a due timestamp');
  assert.equal(clock.pendingIntervalCount(), 0);

  scheduler.schedule(); // 1500
  scheduler.clearCountdown();
  scheduler.startCountdown();
  assert.equal(scheduler.countdownActive, false, 'dueAt was cleared, so nothing to count down');

  scheduler.schedule(); // attempt 2 -> 2250
  scheduler.cancelTimer(); // retry timer dropped, dueAt intact
  assert.equal(scheduler.countdownActive, true);

  scheduler.clearCountdown();
  assert.equal(scheduler.countdownActive, false);
  scheduler.startCountdown();
  assert.equal(scheduler.countdownActive, false, 'still no due timestamp to restore');
});

test('cancel() clears every timer while preserving the attempt counter', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule(); // attempt 1
  scheduler.schedule(); // attempt 2
  scheduler.cancel();

  assert.equal(scheduler.pending, false);
  assert.equal(scheduler.countdownActive, false);
  assert.equal(scheduler.dueAt, 0);
  assert.equal(scheduler.attempt, 2);
  assert.equal(clock.pendingTimeoutCount(), 0);
  assert.equal(clock.pendingIntervalCount(), 0);

  clock.advance(60000);
  assert.equal(events.attempts.length, 0);
});

test('reset() clears timers, countdown, attempt counter and dueAt', () => {
  const { clock, events, scheduler } = createHarness();

  scheduler.schedule();
  scheduler.schedule();
  assert.equal(scheduler.attempt, 2);

  const snapshotsBefore = events.snapshots.length;
  scheduler.reset();

  assert.equal(scheduler.attempt, 0);
  assert.equal(scheduler.dueAt, 0);
  assert.equal(scheduler.pending, false);
  assert.equal(scheduler.countdownActive, false);
  assert.equal(clock.pendingTimeoutCount(), 0);
  assert.equal(clock.pendingIntervalCount(), 0);
  assert.equal(events.snapshots.length, snapshotsBefore + 1, 'reset() emits exactly one onChange');

  const snap = events.snapshots[events.snapshots.length - 1];
  assert.deepEqual(snap, { attempt: 0, dueAt: 0, retryTimer: null, countdownTimer: null, pending: false });

  clock.advance(60000);
  assert.equal(events.attempts.length, 0);
  assert.equal(scheduler.schedule(), 1500, 'backoff restarts from the base delay after reset()');
});

// ─── Scheduler: app-state mirroring & wiring ─────────────────────────

test('onChange snapshots let the client mirror attempt/dueAt/timer handles', () => {
  const { clock, scheduler, events } = createHarness();
  const appState = { reconnectAttempt: 0, reconnectDueAt: 0, reconnectCountdown: null };

  const mirroring = createReconnectScheduler({
    now: clock.now,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    setInterval: clock.setInterval,
    clearInterval: clock.clearInterval,
    onChange: (snap) => {
      appState.reconnectAttempt = snap.attempt;
      appState.reconnectDueAt = snap.dueAt;
      appState.reconnectCountdown = snap.countdownTimer;
    },
  });

  assert.equal(scheduler.attempt, 0, 'unconfigured harness stays independent');

  mirroring.schedule();
  assert.equal(appState.reconnectAttempt, 1);
  assert.equal(appState.reconnectDueAt, 1000000 + 1500);
  assert.notEqual(appState.reconnectCountdown, null);

  mirroring.reset();
  assert.equal(appState.reconnectAttempt, 0);
  assert.equal(appState.reconnectDueAt, 0);
  assert.equal(appState.reconnectCountdown, null);
  assert.equal(events.snapshots.length, 0, 'separate scheduler instances do not share callbacks');
});

test('scheduler works with the default real timers and cleans up on reset()', () => {
  const attempts = [];
  const scheduler = createReconnectScheduler({
    onAttempt: () => attempts.push('fired'),
  });

  const waitMs = scheduler.schedule();
  assert.equal(waitMs, RECONNECT_BASE_MS);
  assert.equal(scheduler.pending, true);
  assert.equal(scheduler.countdownActive, true);

  scheduler.reset();
  assert.equal(scheduler.pending, false);
  assert.equal(scheduler.countdownActive, false);
  assert.equal(attempts.length, 0);
});

test('callbacks are optional and default to no-ops', () => {
  const clock = createFakeClock();
  const scheduler = createReconnectScheduler({
    now: clock.now,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    setInterval: clock.setInterval,
    clearInterval: clock.clearInterval,
  });

  assert.equal(scheduler.schedule(), 1500);
  clock.advance(1500);
  assert.equal(scheduler.pending, false);
  assert.doesNotThrow(() => scheduler.reset());
});
