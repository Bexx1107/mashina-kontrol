'use strict';

/**
 * MASHINA KONTROL — Documentation contract tests
 *
 * Keeps README.md honest: every npm script, every environment variable read by
 * the daemon/host, and every repository path named in the docs must exist.
 * Static assertions only — nothing is spawned and no server is started.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const daemonSource = fs.readFileSync(path.join(root, 'server', 'daemon.js'), 'utf8');
const electronSource = fs.readFileSync(path.join(root, 'electron', 'main.js'), 'utf8');

test('README documents every npm script exposed by package.json', () => {
  for (const script of Object.keys(pkg.scripts)) {
    const documented =
      readme.includes(`npm run ${script}`) || readme.includes(`npm ${script}`);
    assert.equal(documented, true, `README must document the npm script "${script}"`);
  }
});

test('README documents the core local dev commands', () => {
  for (const needle of ['npm install', 'npm start', 'npm run electron', 'npm test', 'npm run check']) {
    assert.equal(readme.includes(needle), true, `README must mention "${needle}"`);
  }
});

test('README documents every environment variable read by the runtime', () => {
  const envVars = new Set();
  for (const source of [daemonSource, electronSource]) {
    for (const match of source.matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g)) {
      envVars.add(match[1]);
    }
  }
  assert.ok(envVars.size > 0, 'expected to find process.env reads in the runtime sources');
  for (const name of envVars) {
    assert.equal(readme.includes(name), true, `README must document the env var "${name}"`);
  }
});

test('every repository path named in README backticks exists on disk', () => {
  const candidates = new Set();
  for (const match of readme.matchAll(/`([A-Za-z0-9_.-]+\/[A-Za-z0-9_./-]+\.(?:js|cjs|mjs|json|cs|c|exe|dll|md|yml|ps1|bat|html|css))`/g)) {
    candidates.add(match[1]);
  }
  assert.ok(candidates.size >= 8, `expected README to reference repository files, found ${candidates.size}`);

  const missing = [];
  for (const candidate of candidates) {
    const abs = path.join(root, candidate);
    if (!fs.existsSync(abs)) missing.push(candidate);
  }
  assert.deepEqual(missing, [], `README references files that do not exist: ${missing.join(', ')}`);
});

test('README architecture notes list the core source folders', () => {
  for (const entry of ['server/daemon.js', 'server/validation.js', 'electron/main.js', 'public/kontrol.js', 'test/test-loop.js', 'tools/check-syntax.js']) {
    assert.equal(readme.includes(entry), true, `README architecture notes must mention ${entry}`);
  }
});

test('the check script points at an existing tool and covers the source folders', () => {
  assert.equal(pkg.scripts.check, 'node tools/check-syntax.js');
  const toolPath = path.join(root, 'tools', 'check-syntax.js');
  assert.equal(fs.existsSync(toolPath), true, 'tools/check-syntax.js must exist');

  const toolSource = fs.readFileSync(toolPath, 'utf8');
  for (const dir of ['server', 'electron', 'public', 'test', 'tools']) {
    assert.equal(fs.existsSync(path.join(root, dir)), true, `source folder ${dir} must exist`);
    assert.match(toolSource, new RegExp(`'${dir}'`), `check-syntax.js must cover the ${dir} folder`);
  }
});

test('README documents the daemon HTTP endpoints that the PWA depends on', () => {
  for (const endpoint of ['/api/info', '/api/pin', '/api/driver/install', '/api/presets']) {
    assert.match(daemonSource, new RegExp(endpoint.replace(/\//g, '\\/')), `daemon must still serve ${endpoint}`);
    assert.equal(readme.includes(endpoint), true, `README must document ${endpoint}`);
  }
});
