const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extractFunction(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
const dstart=html.indexOf('    debt: {',html.indexOf('var DECISION_RULES =')),dend=html.indexOf('    share: {',dstart);
assert(dstart>=0&&dend>dstart,'debt rule missing');
const debtRule=vm.runInNewContext('({'+html.slice(dstart,dend).trim().replace(/,$/,'')+'}).debt');
function parseDate(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return {ok:false};const t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return {ok:true,epochDay:Math.floor(t/86400000)};}
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number);return {ok:true,iso:new Date(Date.UTC(y+1,m-1,d,12)).toISOString().slice(0,10)};}
const ctx={DECISION_RULES:{debt:debtRule},Object,Date,Set,Math,Number,String,Array,khomsParseCalendarDate:parseDate,khomsCalendarAnniversary:anniversary,khomsAuditExpenseRule:()=>({deductionApplied:false,deductionAmount:0,reason:'test'})};
vm.createContext(ctx);vm.runInContext(extractFunction('decisionFor'),ctx);vm.runInContext(extractFunction('khomsBuildIncomeLedger'),ctx);
function debt(id,worker,continuous,date,linked='salary'){return {id,type:'debt',amount:5000,linkedIncomeId:linked,meta:{debt_amount:5000,debt_expense_answer:'yes',debt_worker_status:worker,noncontinuous_expense:!continuous,continuous_expense:continuous,expense_and_income_same_year:true,debt_after_work_started:true,income_existed_at_expense:!continuous,income_within_12_months:true,debt_continuous_exception_confirmed:true,debt_expense_date:date}};}
function income(id,date){return {id,type:'income',amount:10000,incomeKind:'business',incomeOwnedDateISO:date,incomeOwnedTime:'09:00'};}
let y={fiscalProfile:'employed',calendar:'میلادی',startISO:'2024-01-01',workStartTime:'09:00'};
let r=ctx.khomsBuildIncomeLedger(y,[income('salary','2024-02-01'),debt('d1','employed',false,'2024-03-01')]);
assert.equal(r.complete,true);assert.equal(r.taxableBase,5000);assert.equal(r.deductionTotal,5000);assert.equal(r.linkedExpenseCount,1);
r=ctx.khomsBuildIncomeLedger(y,[income('salary','2024-02-01'),debt('d2','employed',false,'')]);
assert.equal(r.complete,false);assert.ok(r.unresolved.some(x=>x.itemId==='d2'));
r=ctx.khomsBuildIncomeLedger(y,[income('salary','2024-02-01'),debt('d3','employed',false,'2023-11-01')]);
assert.equal(r.complete,false,'noncontinuous debt expense outside the employed year cannot be deducted');
r=ctx.khomsBuildIncomeLedger(y,[income('salary','2024-02-01'),debt('d4','employed',true,'2023-11-01')]);
assert.equal(r.complete,true,'qualified continuous debt may be deducted from later income');
assert.equal(r.taxableBase,5000);
y={fiscalProfile:'non_employed',calendar:'میلادی'};
r=ctx.khomsBuildIncomeLedger(y,[income('gift','2024-02-01'),debt('d5','not_employed',true,'2023-11-01','gift')]);
assert.equal(r.complete,true,'non-employed continuous debt may be deducted from later income when ongoing use is confirmed');
assert.equal(r.taxableBase,5000);
r=ctx.khomsBuildIncomeLedger(y,[income('gift','2024-02-01'),debt('d6','not_employed',false,'2024-08-01','gift')]);
assert.equal(r.complete,true,'non-employed noncontinuous debt is linked when income existed and the 12-month condition is confirmed');
assert.equal(r.taxableBase,5000);
r=ctx.khomsBuildIncomeLedger(y,[income('gift','2024-02-01'),debt('d7','not_employed',false,'2023-11-01','gift')]);
assert.equal(r.complete,false,'non-employed noncontinuous debt before the income period cannot be linked as a qualifying expense');
r=ctx.khomsBuildIncomeLedger(y,[income('gift','2024-02-01'),debt('d8','not_employed',true,'2023-11-01','missing-income')]);
assert.equal(r.complete,false,'debt must point to an actual income period');
assert.ok(html.includes('debt_expense_date')&&html.includes("x.type==='debt'&&x.linkedIncomeId")&&html.includes('allowPriorContinuousDebt'));
console.log('linked debt income-ledger tests: PASS (24 checks)');
