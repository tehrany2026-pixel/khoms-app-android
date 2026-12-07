'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
assert(html.includes("version: '2026-12-07-sistani-fiscal-ledger-2.38.100'"),'calculation result must identify the current Sistani engine version');
assert(!html.includes("version: '2026-11-29-sistani-fiscal-ledger-2.38.59'"),'stale Sistani engine version must not remain active');
assert(html.includes('ruleVersion: r.version'),'calculation snapshots must preserve the engine version');
console.log('Sistani rule-version audit regression: PASS');
