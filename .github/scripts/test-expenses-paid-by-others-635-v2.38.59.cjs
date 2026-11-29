const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const h=fs.readFileSync('app/src/main/assets/index.html','utf8');
const a=h.indexOf('function khomsAuditExpenseRule(item)'),b=h.indexOf('\nfunction khomsBuildIncomeLedger',a);assert(a>=0&&b>a,'expense audit function must exist');
const c={};vm.runInNewContext(h.slice(a,b)+'\nthis.audit=khomsAuditExpenseRule;',c);
const item={id:'e1',amount:500,meta:{expense_category:'annual_consumable',expense_funding_source:'other_support',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'2026-10-01'}};
const r=c.audit(item);assert.equal(r.status,'not_deductible_from_current_income');assert.equal(r.deductionApplied,false);assert.equal(r.deductionAmount,0);assert(r.reason.includes('مسأله ۶۳۵'));
assert(h.includes('این هزینه را شخص دیگری پرداخت کرده است'),'expense form must offer external support funding');
assert(h.includes('۶۳۵'),'expense form and audit must explain issue 635');
console.log('Sistani issue 635 external support expenses: PASS (6 checks)');
