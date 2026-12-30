'use strict';

/**
 * MASHINA KONTROL — Static UI contract tests for public/
 *
 * These checks are static on purpose: they lock in the dark monochrome theme
 * tokens, keep palettes consistent between kontrol.css / index.html / kontrol.js
 * and guard the 44px mobile touch-target rules without launching a browser.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'public', 'kontrol.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'public', 'kontrol.js'), 'utf8');

// CSS custom properties set at runtime from JS / inline styles.
const DYNAMIC_VARS = new Set([
  '--selected-color',
  '--selected-glow',
  '--swatch-color',
  '--bay-color',
  '--bay-glow',
  '--player-accent',
  '--player-glow',
]);

function parseVars(body) {
  const vars = {};
  for (const match of body.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[`--${match[1].toLowerCase()}`] = match[2].trim();
  }
  return vars;
}

function paletteFor(theme) {
  if (theme === 'charcoal') {
    const rootBlock = css.match(/:root\s*\{([^}]*)\}/);
    return rootBlock ? parseVars(rootBlock[1]) : null;
  }
  const block = css.match(new RegExp(`\\[data-theme="${theme}"\\][^{]*\\{([^}]*)\\}`));
  return block ? parseVars(block[1]) : null;
}

function mediaBlock(signature) {
  const start = css.indexOf(signature);
  if (start === -1) return '';
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  return '';
}

function htmlThemes() {
  const themes = [];
  for (const match of html.matchAll(/class="theme-opt-btn[^"]*"[^>]*data-theme="([^"]+)"/g)) {
    themes.push(match[1]);
  }
  return themes;
}

function jsChromeColors() {
  const mapBlock = js.match(/const THEME_CHROME_COLORS = \{([\s\S]*?)\};/);
  assert.ok(mapBlock, 'kontrol.js must declare THEME_CHROME_COLORS');
  const colors = {};
  for (const pair of mapBlock[1].matchAll(/([a-z0-9-]+)\s*:\s*'(#[0-9A-Fa-f]{3,8})'/g)) {
    colors[pair[1]] = pair[2].toUpperCase();
  }
  return colors;
}

// ─── Stylesheet integrity ────────────────────────────────────────────

test('kontrol.css has balanced braces', () => {
  let depth = 0;
  let minDepth = 0;
  for (const ch of css) {
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(depth, 0, 'unclosed CSS block');
  assert.equal(minDepth, 0, 'stray closing brace in kontrol.css');
});

test('every CSS custom property referenced by var() is defined', () => {
  const used = new Set();
  for (const match of css.matchAll(/var\((--[a-z0-9-]+)/gi)) {
    used.add(match[1].toLowerCase());
  }
  const defined = new Set();
  for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
    defined.add(match[1].toLowerCase());
  }
  const missing = [...used].filter((name) => !defined.has(name) && !DYNAMIC_VARS.has(name));
  assert.deepEqual(missing, [], `undefined CSS variables: ${missing.join(', ')}`);
});

// ─── Theme system consistency ────────────────────────────────────────

test('core semantic tokens exist in :root', () => {
  const vars = parseVars(css.match(/:root\s*\{([^}]*)\}/)[1]);
  for (const token of ['--accent-on', '--accent-hover', '--shadow-hard', '--touch-min', '--bg-app', '--text-main']) {
    assert.ok(vars[token], `missing :root token ${token}`);
  }
  assert.equal(vars['--touch-min'], '44px');
});

test('every theme button in index.html has CSS palette, CSS preview and JS chrome colour', () => {
  const themes = htmlThemes();
  assert.ok(themes.length >= 6, `expected at least 6 themes, found ${themes.length}`);
  assert.ok(themes.includes('graphite'), 'Graphite Mono theme should be selectable');

  const chrome = jsChromeColors();
  for (const theme of themes) {
    const vars = paletteFor(theme);
    assert.ok(vars, `missing CSS palette block for theme "${theme}"`);
    for (const token of ['--bg-app', '--text-main']) {
      assert.ok(vars[token], `theme "${theme}" must define ${token}`);
    }

    const preview = new RegExp(`\\.theme-opt-btn\\[data-theme="${theme}"\\]`);
    assert.match(css, preview, `missing theme preview swatch for "${theme}"`);

    assert.ok(chrome[theme], `missing THEME_CHROME_COLORS entry for "${theme}"`);
    assert.equal(
      chrome[theme],
      vars['--bg-app'].toUpperCase(),
      `chrome colour for "${theme}" must match its --bg-app`
    );
  }
});

test('dark palettes keep readable accent ink (--accent-on)', () => {
  for (const theme of ['charcoal', 'paper', 'amber', 'retro', 'stealth', 'graphite']) {
    const vars = paletteFor(theme) || parseVars(css.match(/:root\s*\{([^}]*)\}/)[1]);
    assert.match(vars['--accent-on'], /^#[0-9A-Fa-f]{6}$/, `theme "${theme}" needs a valid --accent-on`);
    assert.notEqual(
      vars['--accent-on'].toUpperCase(),
      vars['--text-main'].toUpperCase(),
      `theme "${theme}" accent ink should contrast with body text`
    );
  }
});

test('accent fills use semantic tokens instead of hardcoded white ink', () => {
  assert.equal(/color:\s*#(?:FFFFFF|FFF)\s*;/i.test(css), false, 'raw white accent ink found in kontrol.css');
  assert.equal(/background:\s*#E51837/i.test(css), false, 'raw crimson hover found in kontrol.css');
  const accentOnUses = [...css.matchAll(/var\(--accent-on\)/g)].length;
  assert.ok(accentOnUses >= 15, `expected --accent-on to be used across controls, found ${accentOnUses}`);
});

test('index.html initial theme and theme-color match the charcoal palette', () => {
  assert.match(html, /<html[^>]*data-theme="charcoal"/);
  const charcoal = paletteFor('charcoal');
  const meta = html.match(/<meta name="theme-color" content="(#[0-9A-Fa-f]{3,8})">/);
  assert.ok(meta, 'missing theme-color meta tag');
  assert.equal(meta[1].toUpperCase(), charcoal['--bg-app'].toUpperCase());
  assert.match(js, /meta\[name="theme-color"\]/, 'setTheme should sync the theme-color meta tag');
});

// ─── Mobile touch targets ────────────────────────────────────────────

test('coarse-pointer media block enforces 44px hit targets', () => {
  const coarse = mediaBlock('@media (hover: none) and (pointer: coarse)');
  assert.ok(coarse.length > 0, 'missing coarse-pointer media block');
  assert.match(coarse, /min-height:\s*var\(--touch-min\)/);

  for (const selector of [
    '.action-btn',
    '.mode-btn',
    '.theme-opt-btn',
    '.kb-util-btn',
    '.pres-aux-btn',
    '.lobby-join-btn',
    '.edit-tool-action',
    '.player-slot-badge',
  ]) {
    assert.ok(coarse.includes(selector), `coarse-pointer rules must cover ${selector}`);
  }

  assert.match(coarse, /\.action-btn#btn-fullscreen\s*\{[^}]*width:\s*var\(--touch-min\)/);
  assert.match(coarse, /\.lobby-swatch\s*\{[^}]*width:\s*var\(--touch-min\)/);
  assert.match(coarse, /\.edit-tool-btn\s*\{[^}]*width:\s*var\(--touch-min\)/);
});

test('modal close button keeps a 44px hit box in every layout', () => {
  const close = css.match(/\.modal-close-btn\s*\{([^}]*)\}/);
  assert.ok(close, 'missing .modal-close-btn rule');
  assert.match(close[1], /min-width:\s*var\(--touch-min\)/);
  assert.match(close[1], /min-height:\s*var\(--touch-min\)/);
});

test('portrait layout bumps compact controls to the 44px touch minimum', () => {
  const portrait = mediaBlock('@media (orientation: portrait), (max-width: 600px)');
  assert.ok(portrait.length > 0, 'missing portrait media block');

  for (const selector of [
    '.mode-btn',
    '.hw-bumper',
    '.layout-opt',
    '.meta-pill-btn',
    '.pres-aux-btn',
    '.kb-util-btn',
    '.kb-send-btn',
    '.kb-row',
  ]) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rule = portrait.match(new RegExp(`${escaped}[^{]*\\{([^}]*)\\}`));
    assert.ok(rule, `portrait rules missing for ${selector}`);
    assert.match(rule[1], /min-height:\s*var\(--touch-min\)/, `${selector} must enforce 44px min-height in portrait`);
  }

  const home = portrait.match(/\.home-badge-btn\s*\{([^}]*)\}/);
  assert.match(home[1], /width:\s*var\(--touch-min\)/);
  assert.match(home[1], /height:\s*var\(--touch-min\)/);
});

test('short landscape header keeps compact but usable 36px targets', () => {
  const landscape = mediaBlock('@media (max-height: 450px) and (orientation: landscape)');
  assert.ok(landscape.length > 0, 'missing short-landscape media block');
  assert.match(landscape, /\.mode-btn\s*\{[^}]*min-height:\s*36px/);
  assert.match(landscape, /\.action-btn\s*\{[^}]*min-width:\s*36px/);
  assert.match(landscape, /\.action-btn#btn-fullscreen\s*\{[^}]*width:\s*36px/);
});

// ─── Markup sanity ───────────────────────────────────────────────────

test('index.html keeps button markup balanced', () => {
  const open = [...html.matchAll(/<button\b/g)].length;
  const close = [...html.matchAll(/<\/button>/g)].length;
  assert.equal(open, close, 'mismatched <button> tags in index.html');
  assert.ok(open >= 30, `unexpectedly few buttons (${open})`);
});
