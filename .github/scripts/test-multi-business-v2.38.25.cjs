const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
function parseDate(s){const m=String(s||'').match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);if(!m)return {ok:false};const t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return {ok:true,epochDay:Math.floor(t/86400000)};}
function anniversary(iso){const [y,m,d]=iso.split('-').map(Number);return {ok:true,iso:new Date(Date.UTC(y+1,m-1,d,12)).toISOString().slice(0,10)};}
const ctx={Date,Set,Number,Math,String,Array,Object,khomsParseCalendarDate:parseDate,khomsCalendarAnniversary:anniversary,khomsAuditExpenseRule:()=>({deductionApplied:false,deductionAmount:0,reason:'not applicable'}),decisionFor:()=>({status:'excluded'})};
vm.createContext(ctx);vm.runInContext(extract('khomsBuildIncomeLedger'),ctx);
function business(id,line,amount,owned,start,significant='yes',different='yes',books='yes'){return {id,type:'income',amount,incomeKind:'business',incomeBusinessLine:line,incomeOwnedDateISO:owned,incomeBusinessStartISO:start,incomeBusinessStartTime:'09:00',incomeBusinessDifferentType:different,incomeBusinessSeparateBooks:books,incomeBusinessSignificant:significant};}
let r=ctx.khomsBuildIncomeLedger({fiscalProfile:'multiple_businesses',calendar:'میلادی'},[business('a','مغازه',1000,'2024-02-01','2024-01-01'),business('b','کشاورزی',800,'2024-03-01','2024-02-01')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,2);assert.equal(r.taxableBase,1800,'two significant different businesses with separate books get separate years');
r=ctx.khomsBuildIncomeLedger({fiscalProfile:'multiple_businesses',calendar:'میلادی'},[business('a','مغازه',1000,'2024-02-01','2024-01-01','yes'),business('b','کار فرعی',200,'2024-03-01','2024-01-01','no')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,1);assert.equal(r.taxableBase,1200,'small side business is included in the main business year');
r=ctx.khomsBuildIncomeLedger({fiscalProfile:'multiple_businesses',calendar:'میلادی'},[business('a','مغازه',1000,'2024-02-01','2024-01-01','yes'),business('b','کار فرعی',200,'2024-03-01','2024-01-01','no'),{id:'gift',type:'income',amount:50,incomeKind:'occasional',incomeOwnedDateISO:'2024-04-01',incomeAssignedBusinessLine:'مغازه'}]);
assert.equal(r.complete,true);assert.equal(r.taxableBase,1250,'occasional income is attached to the selected business year');
r=ctx.khomsBuildIncomeLedger({fiscalProfile:'multiple_businesses',calendar:'میلادی',startISO:'2024-01-01',workStartTime:'09:00'},[business('a','مغازه',1000,'2024-02-01','2024-01-01','yes','no','no'),business('b','کار دیگر',800,'2024-03-01','2024-02-01','yes','no','no')]);
assert.equal(r.complete,true);assert.equal(r.periods.length,1);assert.equal(r.taxableBase,1800,'same type/shared books use the common year');
r=ctx.khomsBuildIncomeLedger({fiscalProfile:'multiple_businesses',calendar:'میلادی'},[business('a','مغازه',1000,'2024-02-01','2024-01-01','yes'),business('b','کشاورزی',800,'2024-03-01','2024-02-01','yes','yes','no')]);
assert.equal(r.complete,false,'different books are required for independent years');
const nonEmployedBusiness=ctx.khomsBuildIncomeLedger({fiscalProfile:'non_employed',calendar:'میلادی'},[{id:'seasonal',type:'income',amount:500,incomeKind:'business',incomeOwnedDateISO:'2024-01-01'}]);
assert.equal(nonEmployedBusiness.complete,true,'Insignificant business income of a non-employed person gets an independent year');assert.equal(nonEmployedBusiness.taxableBase,500);
assert.ok(html.includes('incomeBusinessStartISO')&&html.includes('incomeBusinessDifferentType')&&html.includes('incomeBusinessSeparateBooks')&&html.includes('incomeBusinessSignificant')&&html.includes('incomeAssignedBusinessLine'),'multi-business data fields must be visible and persisted');
console.log('multi-business fiscal tests: PASS (15 checks)');
