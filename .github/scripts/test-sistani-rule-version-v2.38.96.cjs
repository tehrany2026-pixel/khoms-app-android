'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
assert.match(html,/version:\\s*'2026-12-09-sistani-fiscal-ledger-2\\.38\\.\\d+'/,'Sistani rule registry must retain its internal audited version');
assert(!html.includes("version: '2026-11-29-sistani-fiscal-ledger-2.38.59'"),'stale Sistani engine version must not remain active');
assert(html.includes('ruleVersion: r.version'),'calculation snapshots must preserve the engine version internally');
assert(!html.includes('esc(r.ruleVersion)'),'internal engine version must not be displayed to users');
console.log('Sistani rule-version audit regression: PASS');
