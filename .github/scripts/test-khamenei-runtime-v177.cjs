'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const runtime=require('../../engines/khamenei-runtime.js');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const packageJson=JSON.parse(fs.readFileSync('package.json','utf8'));
function env(confirmValue,saveValue=true){
  let saves=0,apps=0,alerts=[];
  const engine={calculateKhamenei:()=>({status:'calculated',annualIncome:1000,eligibleExpenses:200,debtDeductions:0,annualBase:800,khumsBase:800,khums:160})};
  const adapter={buildKhameneiPeriods:(year,items,helpers)=>{
    assert.equal(year.khameneiSourceAuditConfirmed,true,'runtime must obtain the explicit audit confirmation first');
    return {status:'ready',periods:[{startDate:'2024-01-01',endDate:'2025-01-01',incomeIds:['i1'],expenseIds:['e1'],input:{}}]};
  }};
  return {engine,adapter,alerts,get saves(){return saves;},get apps(){return apps;},
    context:{KhomsKhameneiEngine:engine,KhomsKhameneiAdapter:adapter,Date,
      now:()=>new Date('2026-12-08T08:00:00Z'),todayISO:'2026-12-08',
      khomsCalendarAnniversary:()=>({ok:true,iso:'2025-01-01'}),
      khomsParseCalendarDate:()=>({ok:true,iso:'2024-01-01'}),
      money:n=>String(n),confirm:()=>confirmValue,alert:m=>{alerts.push(String(m));},
      save:()=>{saves++;return saveValue;},app:()=>{apps++;}}
  };
}
const y={id:'y1',marja:'آیت‌الله خامنه‌ای',items:[{id:'i1',type:'income',amount:1000},{id:'e1',type:'expense',amount:200}]};
let e=env(true,true),ok=runtime.calculate(y,e.context);
assert.equal(ok,true);assert.equal(y.khameneiSourceAuditConfirmed,true);assert.equal(y.result.khums,160);assert.equal(y.result.ruleVersion,'Khamenei-independent-2.38.178');assert.equal(y.result.audit.sourceAuditComplete,true);assert.equal(e.saves,2);assert.equal(e.apps,1);
const cancelled={id:'y2',items:[{id:'i1',type:'income',amount:1000}]};e=env(false,true);ok=runtime.calculate(cancelled,e.context);
assert.equal(ok,false);assert.equal(cancelled.khameneiSourceAuditConfirmed,undefined);assert.equal(cancelled.result,undefined);assert.equal(e.saves,0);
const saveFailed={id:'y3',items:[{id:'i1',type:'income',amount:1000}]};e=env(true,false);ok=runtime.calculate(saveFailed,e.context);
assert.equal(ok,undefined);assert.equal(saveFailed.khameneiSourceAuditConfirmed,false);assert.equal(saveFailed.result,undefined);assert.equal(e.apps,0);
assert(html.includes('src="khamenei-engine.js"')&&html.includes('src="khamenei-adapter.js"')&&html.includes('src="khamenei-runtime.js"'));
assert(html.includes("window.KhomsKhameneiRuntime.calculate(y)"));
assert(packageJson.build.files.includes('app/src/main/assets/khamenei-engine.js'));
assert(packageJson.build.files.includes('app/src/main/assets/khamenei-adapter.js'));
assert(packageJson.build.files.includes('app/src/main/assets/khamenei-runtime.js'));
assert.equal(packageJson.version,'2.38.178','release metadata and engine rule version must match');
console.log('Khamenei runtime production gate: PASS (15 assertions)');
