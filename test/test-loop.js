#!/usr/bin/env node
'use strict';

/**
 * MASHINA KONTROL — Test Loop Runner
 *
 * Loads every `*.test.js` module in this directory so `npm test` runs the full
 * suite with the built-in node:test runner (no test framework dependency).
 */

const fs = require('node:fs');
const path = require('node:path');

const testDir = __dirname;
const testFiles = fs
  .readdirSync(testDir)
  .filter((name) => name.endsWith('.test.js'))
  .sort();

if (testFiles.length === 0) {
  console.error(`[test-loop] No *.test.js files found in ${testDir}`);
  process.exit(1);
}

console.log(`[test-loop] Running ${testFiles.length} test file(s): ${testFiles.join(', ')}`);

for (const file of testFiles) {
  require(path.join(testDir, file));
}
