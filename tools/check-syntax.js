#!/usr/bin/env node
'use strict';

/**
 * MASHINA KONTROL — Cross-Platform Syntax Check
 *
 * Runs `node --check` over every JavaScript source file in the repository.
 * Used by `npm run check` so a broken edit is caught before booting the
 * Electron shell or the headless daemon.
 *
 * Usage:
 *   node tools/check-syntax.js          # check all tracked source folders
 *   node tools/check-syntax.js public   # check only the given folder(s)
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const DEFAULT_DIRS = ['server', 'electron', 'public', 'test', 'tools'];
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.git', 'bin', 'vigem_pkg', 'drivers']);
const EXTENSIONS = new Set(['.js', '.cjs', '.mjs']);

function collect(dir, out) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collect(path.join(dir, entry.name), out);
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function main() {
  const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
  const targets = (requested.length > 0 ? requested : DEFAULT_DIRS).map((dir) =>
    path.isAbsolute(dir) ? dir : path.join(root, dir)
  );

  const files = [];
  for (const target of targets) {
    if (!fs.existsSync(target)) continue;
    if (fs.statSync(target).isFile()) files.push(target);
    else collect(target, files);
  }
  files.sort();

  if (files.length === 0) {
    console.error(`[check-syntax] No JavaScript files found in: ${targets.join(', ')}`);
    process.exit(1);
  }

  const failures = [];
  for (const file of files) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      const detail = String((err.stderr && err.stderr.toString()) || err.message || '').trim();
      failures.push({ file: path.relative(root, file) || file, detail });
    }
  }

  if (failures.length > 0) {
    console.error(`[check-syntax] ${failures.length} of ${files.length} file(s) failed the syntax check:`);
    for (const failure of failures) {
      console.error(`\n  ✖ ${failure.file}\n${failure.detail.split('\n').map((line) => `    ${line}`).join('\n')}`);
    }
    process.exit(1);
  }

  console.log(`[check-syntax] OK — ${files.length} JavaScript file(s) parsed cleanly.`);
}

main();
