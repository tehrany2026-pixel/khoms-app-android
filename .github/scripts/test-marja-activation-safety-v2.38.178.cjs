'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const html = fs.readFileSync('app/src/main/assets/index.html', 'utf8');
const profilesStart = html.indexOf('var MARJA_PROFILES = [');
const profilesEnd = html.indexOf('\n];\nfunction marjaProfileFor', profilesStart);
assert.ok(profilesStart >= 0 && profilesEnd > profilesStart, 'marja profile registry must exist');
const profiles = vm.runInNewContext(html.slice(profilesStart, profilesEnd + 3).replace('var MARJA_PROFILES =', ''));
const byId = Object.fromEntries(profiles.map(p => [p.id, p]));
for (const id of ['sistani','khamenei','behjat','sadeq_shirazi','javadi','imam_khomeini','fazel_lankarani'])
  assert.ok(byId[id], `requested marja profile ${id} must exist`);
assert.equal(byId.sistani.status, 'verified_partial');
assert.equal(byId.khamenei.status, 'limited_verified');
for (const id of Object.keys(byId).filter(id => !['sistani','khamenei'].includes(id)))
  assert.equal(byId[id].status, 'not_verified', `${id} must remain blocked until its own source audit and engine pass`);

assert.ok(html.includes("calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei'"), 'calculation button must be limited to two isolated engines');
const calcStart = html.indexOf('function calcYear()');
const calcEnd = html.indexOf('\nfunction ', calcStart + 10);
const calc = html.slice(calcStart, calcEnd);
assert.ok(calc.includes("if(selectedMarjaId==='khamenei')return window.KhomsKhameneiRuntime.calculate(y)"), 'Khamenei must route only to its own runtime');
assert.ok(calc.includes("if (selectedMarjaId !== 'sistani') return alert("), 'all other marjas must stop before Sistani rules');
assert.ok(calc.indexOf("selectedMarjaId !== 'sistani'") < calc.indexOf('var r = RULES.sistani'), 'marja guard must run before Sistani rules');

const adapter = require('../../engines/khamenei-adapter');
const engine = require('../../engines/khamenei');
const helpers = {
  engine, todayISO: '2026-03-01',
  anniversary(iso) { const [y,m,d] = iso.split('-').map(Number); return {ok:true,iso:new Date(Date.UTC(y+1,m-1,d)).toISOString().slice(0,10)}; },
  parseDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? {ok:true,iso:v} : {ok:false}; }
};
const income = {id:'i1',type:'income',amount:1000,incomeOwnedDateISO:'2024-02-01',khameneiIncomePattern:'daily_business',incomeKind:'business'};
let result = adapter.buildKhameneiPeriods({calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income],helpers);
assert.equal(result.status,'review');
assert.equal(result.code,'source_audit_confirmation');
result = adapter.buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income,{id:'d1',type:'debt',amount:100}],helpers);
assert.equal(result.status,'review');
assert.equal(result.code,'unsupported_items');
result = adapter.buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income,{id:'a1',type:'trade_asset',amount:500}],helpers);
assert.equal(result.status,'review');
assert.equal(result.code,'unsupported_items');
console.log('Marja activation isolation and fail-closed guards: PASS');
