'use strict';
const assert = require('node:assert/strict');
const { calculateKhamenei } = require('../../engines/khamenei');
const valid = { debts: [], capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes: [{ amount: 1000, periodValid: true }], expenses: [] };
let r = calculateKhamenei(valid);
assert.equal(r.status, 'review');
assert.equal(r.code, 'source_scope_incomplete');
r = calculateKhamenei({ ...valid, sourceAuditComplete: true });
assert.equal(r.status, 'review');
assert.equal(r.code, 'source_scope_incomplete');
r = calculateKhamenei({ ...valid, sourceAuditComplete: true, unsupportedItemCount: 1 });
assert.equal(r.status, 'review');
assert.equal(r.code, 'source_scope_incomplete');
const ledgerKeys = ['debts','capitalAssets','receivables','familyFunds','householdGoods','agriculturalProducts','specialItems','corporateEntities'];
for (const key of ledgerKeys) {
  const incomplete = { ...valid, sourceAuditComplete: true, unsupportedItemCount: 0 };
  delete incomplete[key];
  r = calculateKhamenei(incomplete);
  assert.equal(r.status, 'review', key + ' must be explicitly audited');
  assert.equal(r.code, 'source_scope_incomplete');
}
r = calculateKhamenei({ ...valid, sourceAuditComplete: true, unsupportedItemCount: 0 });
assert.equal(r.status, 'calculated');
assert.equal(r.khums, 200);
r = calculateKhamenei({ sourceAuditComplete: true, unsupportedItemCount: 0, debts: [], capitalAssets: {}, receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes: [], expenses: [] });
assert.equal(r.status, 'review');
assert.equal(r.code, 'source_scope_incomplete');
console.log('Khamenei source-scope fail-closed gate: PASS (26 assertions)');
