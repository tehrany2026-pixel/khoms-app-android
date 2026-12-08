'use strict';
const assert = require('node:assert/strict');
const { calculateKhamenei, circulatingCapital, fixedCapital, shares, deductibleDebt, giftOrInheritance, insuranceReceipt } = require('../../engines/khamenei');

let r = calculateKhamenei({
  sourceAuditComplete: true, unsupportedItemCount: 0,
  debts: [], capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [],
  incomes: [{ amount: 1000000, periodValid: true }],
  expenses: [{ amount: 300000, eligible: true, periodValid: true }],
  debts: [{ amount: 100000, kind: 'living_expense', createdAfterFirstIncome: true, createdInCurrentYear: true }]
});
assert.equal(r.status, 'calculated');
assert.equal(r.khumsBase, 600000);
assert.equal(r.khums, 120000);

r = circulatingCapital({ livingNeedAfterKhums: 'sufficient', fundedByIncome: true, livingNeedAfterKhums: 'sufficient', marketableValueAtYearEnd: 2000000, hasBuyer: true, firstYearAfterPurchase: true });
assert.equal(r.khums, 400000);
r = circulatingCapital({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', marketableValueAtYearEnd: 2500000, hasBuyer: true, firstYearAfterPurchase: false, growthSincePriorYear: 500000, inflationAdjustment: 300000 });
assert.equal(r.khumsBase, 200000);
assert.equal(r.khums, 40000);
r = circulatingCapital({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', marketableValueAtYearEnd: 2500000, hasBuyer: false, firstYearAfterPurchase: false, growthSincePriorYear: 500000, inflationAdjustment: 300000 });
assert.equal(r.status, 'review');

r = fixedCapital({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', firstYearAfterPurchase: true, marketableValueAtYearEnd: 5000000 });
assert.equal(r.khums, 1000000);
r = fixedCapital({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', firstYearAfterPurchase: false, sold: false });
assert.equal(r.status, 'excluded');
r = fixedCapital({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', firstYearAfterPurchase: false, sold: true, saleProceeds: 8000000, originalTaxedCost: 5000000, inflationAdjustment: 1000000 });
assert.equal(r.khumsBase, 2000000);
assert.equal(r.khums, 400000);

r = circulatingCapital({ fundedByIncome: true, livingNeedAfterKhums: 'insufficient', marketableValueAtYearEnd: 1000000, hasBuyer: true, firstYearAfterPurchase: true });
assert.equal(r.status, 'excluded');
r = fixedCapital({ fundedByIncome: true, livingNeedAfterKhums: 'unknown', firstYearAfterPurchase: true, marketableValueAtYearEnd: 1000000 });
assert.equal(r.status, 'review');

r = shares({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', purpose: 'price_growth', firstYearAfterPurchase: true, marketableValueAtYearEnd: 3000000, hasBuyer: true });
assert.equal(r.khums, 600000);
r = shares({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', purpose: 'price_growth', firstYearAfterPurchase: false, growthSincePriorYear: 800000, inflationAdjustment: 500000, hasBuyer: true });
assert.equal(r.khumsBase, 300000);
r = shares({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', purpose: 'preserve_value', firstYearAfterPurchase: false, sold: false });
assert.equal(r.status, 'excluded');
r = shares({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', purpose: 'annual_dividend', hasDividendIncome: true, dividendIncludedInIncomeLedger: false, firstYearAfterPurchase: false, sold: false });
assert.equal(r.status, 'review');
r = shares({ fundedByIncome: true, livingNeedAfterKhums: 'sufficient', purpose: 'annual_dividend', firstYearAfterPurchase: false, sold: true, saleProceeds: 5000000, originalTaxedCost: 3500000, inflationAdjustment: 500000 });
assert.equal(r.khumsBase, 1000000);

r = deductibleDebt({ amount: 500000, kind: 'living_expense', createdAfterFirstIncome: true, createdInCurrentYear: true });
assert.equal(r.status, 'deductible');
r = deductibleDebt({ amount: 500000, kind: 'living_expense', createdAfterFirstIncome: false, createdInCurrentYear: true, paidWithinFiveDaysAfterYearEnd: true });
assert.equal(r.status, 'review'); // the five-day rule is only for a prior-year living expense
r = deductibleDebt({ amount: 500000, kind: 'living_expense', priorYearLivingExpense: true, paidWithinFiveDaysAfterYearEnd: true });
assert.equal(r.status, 'deductible');
r = deductibleDebt({ amount: 500000, kind: 'business_expense', sameYearIncome: true, expenseCreatesNoAsset: true });
assert.equal(r.deduction, 500000);

r = calculateKhamenei({ sourceAuditComplete: true, unsupportedItemCount: 0, debts: [], capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes: [{ amount: 1, periodValid: false }], expenses: [] });
assert.equal(r.status, 'review');
r = giftOrInheritance({ kind: 'gift' });
assert.equal(r.status, 'excluded');
r = giftOrInheritance({ kind: 'inheritance', heldForTrade: true, appreciationExists: true });
assert.equal(r.status, 'review');
r = giftOrInheritance({ kind: 'gift', shamTransferForKhumsEvasion: true });
assert.equal(r.status, 'review');

r = insuranceReceipt({ kind: 'contractual_compensation', amount: 900000 });
assert.equal(r.status, 'excluded');
r = insuranceReceipt({ kind: 'medical_expense_reimbursement', amount: 200000, originalExpensePaidFromCurrentYearIncome: true, remainsAtYearEnd: true });
assert.equal(r.khums, 40000);
r = insuranceReceipt({ kind: 'medical_expense_reimbursement', amount: 200000, originalExpensePaidFromCurrentYearIncome: true, remainsAtYearEnd: false });
assert.equal(r.status, 'excluded');
r = insuranceReceipt({ kind: 'other', amount: 200000 });
assert.equal(r.status, 'review');

r = calculateKhamenei({ sourceAuditComplete: true, unsupportedItemCount: 0, capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes: [], expenses: [], debts: {} });
assert.equal(r.status, 'review');
console.log('Khamenei isolated engine unit tests: PASS');
