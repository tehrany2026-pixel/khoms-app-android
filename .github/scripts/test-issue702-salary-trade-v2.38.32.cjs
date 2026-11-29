const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
const start=html.indexOf('    business_cross_jabr: {',html.indexOf('var DECISION_RULES =')),end=html.indexOf('    debt: {',start);
assert(start>=0&&end>start,'issue 702 decision rule missing');
const crossRule=vm.runInNewContext('({'+html.slice(start,end).trim().replace(/,$/,'')+'}).business_cross_jabr');
function parseDate(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return {ok:false};return {ok:true,epochDay:Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3],12)/86400000)};}
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number);return {ok:true,iso:new Date(Date.UTC(y+1,m-1,d,12)).toISOString().slice(0,10)};}
const ctx={DECISION_RULES:{business_cross_jabr:crossRule},Object,Date,Set,Math,Number,String,Array,khomsParseCalendarDate:parseDate,khomsCalendarAnniversary:anniversary,khomsAuditExpenseRule:()=>({deductionApplied:false,deductionAmount:0,reason:'test'})};
vm.createContext(ctx);vm.runInContext(extract('decisionFor'),ctx);vm.runInContext(extract('khomsBuildIncomeLedger'),ctx);
function income(){return {id:'trade',type:'income',amount:10000,incomeKind:'business',incomeOwnedDateISO:'2024-02-01',incomeOwnedTime:'09:00'};}
function cross(id,paid=true,amount=3000,date='2023-10-01'){return {id,type:'business_cross_jabr',amount,linkedIncomeId:'trade',meta:{cross_salary_used_for_business_expense:true,cross_salary_year_taxed:paid,cross_salary_business_expense_amount:amount,cross_salary_business_expense_date:date}};}
const year={fiscalProfile:'employed',calendar:'میلادی',startISO:'2024-01-01',workStartTime:'09:00'};
let r=ctx.khomsBuildIncomeLedger(year,[income(),cross('salary-cost')]);
assert.equal(r.complete,true);assert.equal(r.taxableBase,7000);assert.equal(r.deductionTotal,3000);
r=ctx.khomsBuildIncomeLedger(year,[income(),cross('not-taxed',false)]);
assert.equal(r.complete,false,'salary amount not taxed in the employee year cannot be deducted under issue 702');
r=ctx.khomsBuildIncomeLedger(year,[income(),cross('missing-date',true,3000,'')]);
assert.equal(r.complete,false,'the date of the salary-funded business expense is required');
r=ctx.khomsBuildIncomeLedger(year,[income(),cross('future-date',true,3000,'2025-03-01')]);
assert.equal(r.complete,false,'future expense date cannot be applied to a past business year');
r=ctx.khomsBuildIncomeLedger(year,[income(),cross('capped',true,15000,'2023-10-01')]);
assert.equal(r.complete,true);assert.equal(r.taxableBase,0,'deduction is capped at the linked trade income');
const otherExpense={id:'ordinary',type:'expense',amount:8000,linkedIncomeId:'trade',meta:{expense_date:'2024-03-01',expense_funding_source:'current_income'}};
ctx.khomsAuditExpenseRule=()=>({status:'deductible',deductionApplied:true,deductionAmount:8000,reason:'test expense'});
r=ctx.khomsBuildIncomeLedger(year,[income(),cross('over-cap',true,3000,'2023-10-01'),otherExpense]);
assert.equal(r.complete,false,'salary offset cannot exceed trade income remaining after other expenses');
assert.ok(html.includes('cross_salary_year_taxed')&&html.includes('cross_salary_business_expense_date')&&html.includes("x.type==='business_cross_jabr'"));
console.log('issue 702 salary-to-trade deduction tests: PASS (18 checks)');
