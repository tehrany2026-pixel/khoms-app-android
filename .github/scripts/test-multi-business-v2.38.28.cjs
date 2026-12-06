const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
function parseDate(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return {ok:false};const t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return {ok:true,epochDay:Math.floor(t/86400000)};}
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number);return {ok:true,iso:new Date(Date.UTC(y+1,m-1,d,12)).toISOString().slice(0,10)};}
const ctx={Date,Set,Number,Math,String,Array,Object,khomsParseCalendarDate:parseDate,khomsCalendarAnniversary:anniversary,khomsAuditExpenseRule:()=>({deductionApplied:false,deductionAmount:0,reason:'test'}),decisionFor:()=>({status:'excluded'})};
vm.createContext(ctx);vm.runInContext(extract('khomsBuildIncomeLedger'),ctx);
function income(id,line,amount,owned,start,time='09:00',different='yes',books='yes',significant='yes',kind='business',assigned=''){return {id,type:'income',amount,incomeKind:kind,incomeBusinessLine:line,incomeOwnedDateISO:owned,incomeBusinessStartISO:start,incomeBusinessStartTime:time,incomeBusinessDifferentType:different,incomeBusinessSeparateBooks:books,incomeBusinessSignificant:significant,incomeAssignedBusinessLine:assigned};}
function run(items,extra={}){return ctx.khomsBuildIncomeLedger(Object.assign({fiscalProfile:'multiple_businesses',calendar:'میلادی',startISO:'2024-01-01',workStartTime:'09:00'},extra),items);}
let r=run([income('a1','تجارت',1000,'2024-02-01','2024-01-01','09:00','yes','yes'),income('b1','کشاورزی',800,'2024-03-01','2024-02-01','08:00','yes','yes')],{startISO:'',workStartTime:''});
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1800);assert.notEqual(r.periods[0].startISO,r.periods[1].startISO,'different significant businesses with separate books have independent years');
r=run([income('a','پارچه‌فروشی',1000,'2024-02-01','2024-01-01','09:00','no','yes'),income('b','کفش‌فروشی',800,'2024-03-01','2024-01-01','09:00','no','yes')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1800);assert.ok(r.periods.every(p=>p.startISO==='2024-01-01'),'same type with separate books shares the existing year but separate accounting');
r=run([income('a','پارچه‌فروشی',1000,'2024-02-01','2024-01-01','09:00','no','no'),income('b','کفش‌فروشی',800,'2024-03-01','2024-01-01','09:00','no','no')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,1);assert.equal(r.taxableBase,1800,'same type and shared books are one accounting unit');
r=run([income('a','تجارت',1000,'2024-02-01','2024-01-01','09:00','yes','no'),income('b','کشاورزی',800,'2024-03-01','2024-01-01','09:00','yes','no')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1800,'different types do not offset losses merely because the year is shared');
r=run([income('main','تجارت',1000,'2024-02-01','2024-01-01','09:00','yes','yes','yes'),income('side','کار فرعی',200,'2024-03-01','2024-02-01','09:00','yes','yes','no')],{startISO:'',workStartTime:''});
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.periods[0].startISO,r.periods[1].startISO,'insignificant side business shares the main fiscal year');assert.equal(r.taxableBase,1200,'insignificant side business joins the main fiscal year without a separate tax year');
r=run([income('a','تجارت',1000,'2024-02-01','2024-01-01','09:00','yes','yes','yes'),income('b','کشاورزی',800,'2024-03-01','2024-02-01','08:00','yes','yes','yes')],{startISO:'',workStartTime:''});
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1800);
r=run([income('a','تجارت',1000,'2024-02-01','2024-01-01','09:00','no','no','yes'),income('b','کشاورزی',800,'2024-03-01','2024-01-01','09:00','yes','no','yes')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2,'different types with shared books must remain separate accounting units');
r=run([income('a','تجارت',1000,'2024-02-01','2024-01-01','09:00','yes','yes','yes'),income('b','کشاورزی',800,'2024-03-01','2024-02-01','08:00','yes','yes','yes'),income('gift','',50,'2024-04-01','','09:00','','','','occasional','کشاورزی')],{startISO:'',workStartTime:''});
assert.equal(r.complete,true);assert.equal(r.taxableBase,1850,'occasional income can be assigned to one chosen business year');
assert.ok(html.includes('incomeBusinessStartISO')&&html.includes('incomeBusinessDifferentType')&&html.includes('incomeBusinessSeparateBooks')&&html.includes('incomeBusinessSignificant')&&html.includes('incomeAssignedBusinessLine'));
console.log('multi-business fiscal ledger tests: PASS (24 checks)');
