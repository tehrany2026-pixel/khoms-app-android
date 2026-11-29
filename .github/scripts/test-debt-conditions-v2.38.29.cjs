const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extractFunction(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
const start=html.indexOf('    debt: {',html.indexOf('var DECISION_RULES ='));
const end=html.indexOf('    share: {',start);
assert(start>=0&&end>start,'debt decision rule not found');
const debtRule=vm.runInNewContext('({'+html.slice(start,end).trim().replace(/,$/,'')+'}).debt');
const ctx={DECISION_RULES:{debt:debtRule},Object};vm.createContext(ctx);vm.runInContext(extractFunction('decisionFor'),ctx);
function decide(meta){return ctx.decisionFor('debt',meta);}
function base(extra={}){return Object.assign({debt_amount:1000,debt_expense_answer:'yes',noncontinuous_expense:true,continuous_expense:false},extra);}
let r=decide(base({debt_worker_status:'employed',expense_and_income_same_year:true,debt_after_work_started:true}));assert.equal(r.status,'deductible');
r=decide(base({debt_worker_status:'employed',expense_and_income_same_year:true,debt_after_work_started:false}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'employed',expense_and_income_same_year:false,debt_after_work_started:true}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'employed',noncontinuous_expense:false,continuous_expense:true,expense_and_income_same_year:true}));assert.equal(r.status,'deductible');
r=decide(base({debt_worker_status:'employed',noncontinuous_expense:false,continuous_expense:true,expense_and_income_same_year:false,debt_continuous_exception_confirmed:true}));assert.equal(r.status,'deductible');
r=decide(base({debt_worker_status:'employed',noncontinuous_expense:false,continuous_expense:true,expense_and_income_same_year:false,debt_continuous_exception_confirmed:false}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'not_employed',income_existed_at_expense:true,income_within_12_months:true}));assert.equal(r.status,'deductible');
r=decide(base({debt_worker_status:'not_employed',income_existed_at_expense:true,income_within_12_months:false}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'not_employed',income_existed_at_expense:false,income_within_12_months:true}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'not_employed',noncontinuous_expense:false,continuous_expense:true,debt_continuous_exception_confirmed:true}));assert.equal(r.status,'deductible');
r=decide(base({debt_worker_status:'not_employed',noncontinuous_expense:false,continuous_expense:true,debt_continuous_exception_confirmed:false}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'not_employed',noncontinuous_expense:true,continuous_expense:true,income_existed_at_expense:true,income_within_12_months:true}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'',income_existed_at_expense:true,income_within_12_months:true}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'employed',debt_expense_answer:'no',expense_and_income_same_year:true,debt_after_work_started:true}));assert.equal(r.status,'review');
r=decide(base({debt_worker_status:'employed',debt_amount:0,expense_and_income_same_year:true,debt_after_work_started:true}));assert.equal(r.status,'review');
assert.ok(html.includes('m_income_within_12_months')&&html.includes('m_continuous_expense')&&html.includes('m_debt_worker_status'));
console.log('standalone debt rule regression tests: PASS (32 checks)');
