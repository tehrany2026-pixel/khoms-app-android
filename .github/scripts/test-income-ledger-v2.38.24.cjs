const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
function parseDate(s){const m=String(s||'').match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);if(!m)return {ok:false};const t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return {ok:true,iso:`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`,epochDay:Math.floor(t/86400000)};}
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number);const target=new Date(Date.UTC(y+1,m-1,d,12));return {ok:true,iso:target.toISOString().slice(0,10)};}
const ctx={console,Set,Number,Math,Date,String,Array,Object,khomsParseCalendarDate:parseDate,khomsCalendarAnniversary:anniversary,decisionFor:()=>({status:'excluded'})};
vm.createContext(ctx);vm.runInContext(extract('khomsAuditExpenseRule'),ctx);vm.runInContext(extract('khomsBuildIncomeLedger'),ctx);
function income(id,amount,date,kind='business'){return {id,type:'income',amount,incomeOwnedDateISO:date,incomeOwnedTime:'09:00',incomeKind:kind,note:id};}
function expense(id,amount,date,target,meta={}){return {id,type:'expense',amount,linkedIncomeId:target,meta:Object.assign({expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:date,expense_remaining_value:'no'},meta)};}
let y={fiscalProfile:'employed',calendar:'میلادی',startISO:'2025-01-01',workStartTime:'09:00'};
let r=ctx.khomsBuildIncomeLedger(y,[income('i1',1000,'2025-02-01'),expense('e1',300,'2025/04/01','i1')]);
assert.equal(r.taxableBase,700,'employed annual remainder');assert.equal(r.deductionTotal,300);assert.equal(r.complete,true);assert.equal(r.periods[0].matured,true);
y={fiscalProfile:'non_employed',calendar:'میلادی'};
r=ctx.khomsBuildIncomeLedger(y,[income('i2',900,'2024-01-01','occasional'),expense('e2',200,'2024/05/01','i2')]);
assert.equal(r.taxableBase,700,'non-employed independent period');assert.equal(r.complete,true);
r=ctx.khomsBuildIncomeLedger(y,[income('i3',500,'2026-08-01','occasional')]);
assert.equal(r.taxableBase,0,'unmatured non-employed income');assert.equal(r.periods[0].matured,false);
r=ctx.khomsBuildIncomeLedger(y,[income('i4',500,'2024-01-01','occasional'),{id:'e4',type:'expense',amount:100,meta:{expense_date:'2024/02/01'}}]);
assert.equal(r.complete,false,'unlinked expense blocks final settlement');
y={fiscalProfile:'multiple_businesses',calendar:'میلادی',startISO:'2025-01-01',workStartTime:'09:00'};
r=ctx.khomsBuildIncomeLedger(y,[income('i5',100,'2025-02-01')]);assert.equal(r.complete,false,'multiple business period remains guarded');
const audit=ctx.khomsAuditExpenseRule(expense('e6',250,'2025/04/01','i6'));
assert.equal(audit.deductionApplied,true);assert.equal(audit.deductionAmount,250);
const nonQualifying=ctx.khomsAuditExpenseRule(expense('e7',250,'2025/04/01','i7',{expense_funding_source:'taxed_money'}));
assert.equal(nonQualifying.deductionApplied,false,'taxed money is not deducted twice');
const future=ctx.khomsBuildIncomeLedger({fiscalProfile:'non_employed',calendar:'میلادی'},[income('i8',500,'2026-08-01','occasional')]);
assert.equal(future.taxableBase,0);
const employedOccasional=ctx.khomsBuildIncomeLedger({fiscalProfile:'employed',calendar:'میلادی',startISO:'2024-01-01',workStartTime:'09:00'},[income('salary2',1000,'2024-02-01','business'),income('gift2',100,'2024-03-01','occasional')]);
assert.equal(employedOccasional.taxableBase,1100,'Occasional income of an employed person must be included in the same work year');assert.equal(employedOccasional.complete,true);
const lunar=ctx.khomsBuildIncomeLedger({fiscalProfile:'non_employed',calendar:'قمری'},[income('i9',500,'2024-01-01','occasional')]);
assert.equal(lunar.taxableBase,500,'Lunar income period must be calculated');assert.equal(lunar.complete,true,'Lunar calendar caveat must not block the calculation');assert.ok(lunar.calendarCaveat,'Lunar date caveat must be visible');
console.log('income-ledger regression tests: PASS (13 checks)');
