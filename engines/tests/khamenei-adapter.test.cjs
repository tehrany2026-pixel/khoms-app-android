'use strict';
const assert=require('node:assert/strict');
const {buildKhameneiPeriods}=require('../khamenei-adapter');
const engine=require('../khamenei');
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number),dt=new Date(Date.UTC(y+1,m-1,d));return {ok:true,iso:dt.toISOString().slice(0,10)};}
const helpers={engine,anniversary,parseDate:(v)=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?{ok:true,iso:v}:{ok:false},todayISO:'2026-03-01'};
const income=(id,date,pattern='daily_business',kind='business',amount=1000)=>({id,type:'income',amount,incomeOwnedDateISO:date,khameneiIncomePattern:pattern,incomeKind:kind});
const expense=(id,date,link='',category='annual_consumable')=>({id,type:'expense',amount:200,linkedIncomeId:link,meta:{expense_category:category,expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:date}});
let auditMissing=buildKhameneiPeriods({calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('audit','2024-02-01')],helpers);assert.equal(auditMissing.status,'review');assert.equal(auditMissing.code,'source_audit_confirmation');
let r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),expense('e1','2024-06-01')],helpers);
assert.equal(r.status,'ready');assert.equal(r.periods.length,1);assert.equal(r.periods[0].startDate,'2024-01-01');assert.equal(r.periods[0].endDate,'2025-01-01');
let calc=engine.calculateKhamenei(r.periods[0].input);assert.equal(calc.status,'calculated');assert.equal(calc.annualBase,800);assert.equal(calc.khums,160);
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',fiscalProfile:'employed'},[income('i1','2024-02-01','periodic_income'),income('i2','2024-04-01','periodic_income')],helpers);
assert.equal(r.status,'ready');assert.equal(r.periods[0].startDate,'2024-02-01');assert.equal(r.periods[0].input.incomes.length,2);
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',fiscalProfile:'employed'},[income('i1','2024-02-01','agriculture')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_pattern_unclassified');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',fiscalProfile:'employed'},[income('i1','2024-02-01','cheque_income')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_pattern_unclassified');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',fiscalProfile:'employed'},[income('i1','2024-01-01','occasional_income','occasional'),income('i2','2024-06-01','occasional_income','occasional'),expense('e1','2024-07-01','i2'),expense('e2','2024-02-01','i1')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_pattern_unclassified');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),{id:'d1',type:'debt',amount:100}],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'unsupported_items');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),income('i2','2024-03-01','periodic_income')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_pattern_missing');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2025-01-01',fiscalProfile:'employed'},[income('i1','2025-02-01')],{...helpers,todayISO:'2025-12-01'});
assert.equal(r.status,'review');assert.equal(r.code,'period_not_matured');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),expense('e1','2024-06-01','', 'annual_durable')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'expense_qualification');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[{...income('i1','2024-02-01'),khameneiIncomePattern:''}],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_pattern_missing');
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی'},[income('i1','2024-02-30','periodic_income')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_data');
// Empty/null/whitespace amounts must never be coerced to zero.
for(const bad of ['', '   ', null, undefined, NaN, -1]){
  r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[{...income('bad-income','2024-02-01'),amount:bad}],helpers);
  assert.equal(r.status,'review');assert.equal(r.code,'income_data');
}
for(const bad of ['', '   ', null, undefined, NaN, -1]){
  r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),{...expense('bad-expense','2024-06-01'),amount:bad}],helpers);
  assert.equal(r.status,'review');assert.equal(r.code,'expense_amount');
}
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),{...expense('zero-expense','2024-06-01'),amount:0}],helpers);
assert.equal(r.status,'ready');assert.equal(r.periods[0].input.expenses[0].amount,0);
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی'},[income('i1','2024-02-30','periodic_income')],helpers);
assert.equal(r.status,'review');assert.equal(r.code,'income_data');
console.log('Khamenei production adapter: PASS (missing-amount fail-closed guards)');
