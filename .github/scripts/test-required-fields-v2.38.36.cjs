const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const start=html.indexOf('function validateRequiredItemFields(type){');
assert(start>=0,'required-field validator missing');
const end=html.indexOf('\nfunction addItem()',start);
assert(end>start,'validator function end missing');
const v=html.slice(start,end);
for(const term of ['needChecked','m_expense_asset_year_end_value','m_frugal','m_kafan_social_status','m_kafan_year_end_value'])assert(v.includes(term),'required field missing: '+term);
for(const term of ['m_expense_category','m_expense_funding','m_expense_date','m_debt_worker_status','m_continuous_expense','m_capital_payability','m_capital_partial_payable_base'])assert(html.includes(term),'item form field missing: '+term);
assert(v.includes("type==='expense_asset'")&&v.includes("type==='annual_saving'")&&v.includes("type==='کفن'"));

console.log('required field validation source tests: PASS (15 checks)');
