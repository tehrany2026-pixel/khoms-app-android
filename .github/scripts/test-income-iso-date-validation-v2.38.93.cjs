'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
const c={Date,Intl,Number,String,Math,Object,Array};vm.createContext(c);
for(const n of ['khomsCalendarParts','khomsCalendarPartsFromISO','khomsCalendarAnniversary','khomsParseCalendarDate','khomsBuildIncomeLedger'])vm.runInContext(extract(n),c);
const y={fiscalProfile:'employed',calendar:'شمسی',startISO:'2025-03-21',workStartTime:'00:00'};
const rows=[
 {id:'valid',type:'income',amount:1000000,incomeOwnedDateISO:'2025-05-01',incomeOwnedTime:'12:00'},
 {id:'invalid-day',type:'income',amount:500000,incomeOwnedDateISO:'2025-02-31',incomeOwnedTime:'12:00'},
 {id:'invalid-month',type:'income',amount:300000,incomeOwnedDateISO:'2025-13-01',incomeOwnedTime:'12:00'},
 {id:'leap-day',type:'income',amount:200000,incomeOwnedDateISO:'2024-02-29',incomeOwnedTime:'12:00'}
];
const r=c.khomsBuildIncomeLedger(y,rows);
assert.equal(r.periods.reduce((n,p)=>n+p.incomeTotal,0),1000000,'impossible dates must not enter the income ledger');
assert(r.unresolved.some(x=>x.itemId==='invalid-day'),'February 31 must be rejected');
assert(r.unresolved.some(x=>x.itemId==='invalid-month'),'month 13 must be rejected');
assert(r.unresolved.some(x=>x.itemId==='leap-day'),'valid but out-of-period leap date should be separately flagged, not normalized');
assert.equal(r.complete,false);
console.log('Income ISO date integrity regression: PASS (invalid rollover dates blocked; valid dates remain date-checked)');
