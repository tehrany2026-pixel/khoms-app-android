'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
const c={Date,Intl,Number,String,Math,Object,Array};vm.createContext(c);
for(const n of ['khomsCalendarParts','khomsCalendarPartsFromISO','khomsCalendarAnniversary','khomsParseCalendarDate','khomsBuildIncomeLedger'])vm.runInContext(extract(n),c);
const now=new Date();
const prior=new Date(Date.UTC(now.getFullYear()-1,now.getMonth(),now.getDate(),12));
const iso=prior.getUTCFullYear()+'-'+String(prior.getUTCMonth()+1).padStart(2,'0')+'-'+String(prior.getUTCDate()).padStart(2,'0');
const y={fiscalProfile:'non_employed',calendar:'میلادی'};
const missingTime=c.khomsBuildIncomeLedger(y,[{id:'unknown-time',type:'income',amount:1000000,incomeOwnedDateISO:iso,incomeOwnedTime:''}]);
assert.equal(missingTime.periods[0].matured,false,'unknown ownership time must not mature at the start of anniversary day');
assert(missingTime.unresolved.some(x=>x.itemId==='unknown-time'&&x.reason.includes('۵۷۵')),'same-day missing time must block a definitive result under issue 575');
const knownTime=c.khomsBuildIncomeLedger(y,[{id:'known-time',type:'income',amount:1000000,incomeOwnedDateISO:iso,incomeOwnedTime:'00:00'}]);
assert.equal(knownTime.periods[0].matured,true,'a known time already passed must mature the income');
console.log('Non-employed exact anniversary regression: PASS (issue 575; missing time blocks same-day conclusion)');
