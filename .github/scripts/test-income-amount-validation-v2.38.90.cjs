'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){
 const marker='function '+name+'(';
 const start=html.indexOf(marker);
 assert(start>=0,'missing '+name);
 const brace=html.indexOf('{',start);
 let depth=0,quote='',escape=false;
 for(let i=brace;i<html.length;i++){
  const c=html[i];
  if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}
  if(c==='{')depth++;
  else if(c==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('unclosed '+name);
}
const context={Date,Intl,Number,String,Math,Object,Array};
vm.createContext(context);
for(const name of ['khomsCalendarParts','khomsCalendarPartsFromISO','khomsCalendarAnniversary','khomsParseCalendarDate','khomsBuildIncomeLedger'])vm.runInContext(extract(name),context);
const y={fiscalProfile:'employed',calendar:'شمسی',startISO:'2025-03-21',workStartTime:'00:00'};
const rows=[
 {id:'good',type:'income',amount:1000000,incomeOwnedDateISO:'2025-05-01',incomeOwnedTime:'12:00',note:'درآمد معتبر'},
 {id:'negative',type:'income',amount:-100000,incomeOwnedDateISO:'2025-05-02',incomeOwnedTime:'12:00'},
 {id:'zero',type:'income',amount:0,incomeOwnedDateISO:'2025-05-03',incomeOwnedTime:'12:00'},
 {id:'text',type:'income',amount:'نامشخص',incomeOwnedDateISO:'2025-05-04',incomeOwnedTime:'12:00'},
 {id:'missing',type:'income',incomeOwnedDateISO:'2025-05-05',incomeOwnedTime:'12:00'}
];
const result=context.khomsBuildIncomeLedger(y,rows);
assert.equal(result.incomeCount,1,'only the valid positive income may enter the ledger');
assert.equal(result.periods.reduce((n,p)=>n+p.incomeTotal,0),1000000,'invalid amounts must not change the income base');
assert.equal(result.unresolved.length,4,'each invalid income amount must block finalization');
for(const id of ['negative','zero','text','missing'])assert(result.unresolved.some(x=>x.itemId===id),'missing blocking audit for '+id);
assert.equal(result.complete,false,'a ledger with invalid income amounts must not be complete');
console.log('Income amount validation regression: PASS (negative, zero, nonnumeric and missing amounts block finalization)');
