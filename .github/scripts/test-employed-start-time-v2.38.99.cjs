'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
const c={Date,Intl,Number,String,Math,Object,Array};vm.createContext(c);
for(const n of ['khomsCalendarParts','khomsCalendarPartsFromISO','khomsCalendarAnniversary','khomsParseCalendarDate','khomsBuildIncomeLedger'])vm.runInContext(extract(n),c);
const now=new Date(),prior=new Date(Date.UTC(now.getFullYear()-1,now.getMonth(),now.getDate(),12));
const iso=prior.getUTCFullYear()+'-'+String(prior.getUTCMonth()+1).padStart(2,'0')+'-'+String(prior.getUTCDate()).padStart(2,'0');
const income={id:'work-income',type:'income',amount:1000000,incomeOwnedDateISO:iso,incomeOwnedTime:'00:00',incomeKind:'business'};
const bad=c.khomsBuildIncomeLedger({fiscalProfile:'employed',calendar:'میلادی',startISO:iso,workStartTime:'99:99'},[income]);
assert.equal(bad.periods.length,0,'impossible work start time must not create a fiscal period');
assert(bad.unresolved.some(x=>x.reason.includes('ساعت معتبر')),'invalid work start time must block finalization');
const good=c.khomsBuildIncomeLedger({fiscalProfile:'employed',calendar:'میلادی',startISO:iso,workStartTime:'00:00'},[income]);
assert.equal(good.periods.length,1);
assert.equal(good.periods[0].matured,true);
console.log('Employed fiscal start-time validation regression: PASS');
