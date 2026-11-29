const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
function parseDate(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return {ok:false};return {ok:true,epochDay:Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3],12)/86400000)};}
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number);return {ok:true,iso:new Date(Date.UTC(y+1,m-1,d,12)).toISOString().slice(0,10)};}
const ctx={Date,Set,Number,Math,String,Array,Object,khomsParseCalendarDate:parseDate,khomsCalendarAnniversary:anniversary,khomsAuditExpenseRule:(ex)=>({status:'deductible',reason:'valid test expense',deductionApplied:true,deductionAmount:Number(ex.amount)||0}),decisionFor:()=>({status:'excluded'})};
vm.createContext(ctx);vm.runInContext(extract('khomsBuildIncomeLedger'),ctx);
function inc(id,line,amount,owned,start,different,books,significant){return {id,type:'income',amount,incomeKind:'business',incomeBusinessLine:line,incomeOwnedDateISO:owned,incomeBusinessStartISO:start,incomeBusinessStartTime:'09:00',incomeBusinessDifferentType:different,incomeBusinessSeparateBooks:books,incomeBusinessSignificant:significant};}
function run(items){return ctx.khomsBuildIncomeLedger({fiscalProfile:'multiple_businesses',calendar:'میلادی'},items);}
function cost(id,linked,amount,date){return {id,type:'expense',amount,linkedIncomeId:linked,meta:{expense_date:date,expense_funding_source:'current_income'}};}
let r=run([inc('main','تجارت',1000,'2024-02-01','2024-01-01','yes','yes','yes'),inc('side','کشاورزی',200,'2024-04-01','2024-03-01','yes','yes','no'),cost('side-loss','side',500,'2024-05-01')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1000,'loss of an insignificant different business must not reduce the main business profit');assert.equal(r.periods.find(p=>p.incomeItems.some(i=>i.id==='side')).nonOffsetLoss,300);
r=run([inc('main','پارچه‌فروشی',1000,'2024-02-01','2024-01-01','no','no','yes'),inc('side','کفش‌فروشی',200,'2024-04-01','2024-01-01','no','no','no'),cost('same-books-cost','side',500,'2024-05-01')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,1);assert.equal(r.taxableBase,700,'same type and shared books may be combined');
r=run([inc('main','پارچه‌فروشی',1000,'2024-02-01','2024-01-01','no','yes','yes'),inc('side','کفش‌فروشی',200,'2024-04-01','2024-01-01','no','yes','no'),cost('separate-books-cost','side',500,'2024-05-01')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1000,'same type but separate books do not offset the main business profit');
r=run([inc('main','کارمندی',1000,'2024-02-01','2024-01-01','yes','no','yes'),inc('side','کشاورزی',200,'2024-04-01','2024-01-01','yes','no','no'),cost('different-type-cost','side',500,'2024-05-01')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1000,'different business types do not offset losses even with shared cash flow');
assert.ok(r.groups.some(g=>g.lossNotOffset===300));
assert.ok(html.includes('separateAccounting')&&html.includes('lossNotOffset')&&html.includes('business:side:'));
console.log('business loss isolation regression tests: PASS (18 checks)');
