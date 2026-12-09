'use strict';
const assert=require('node:assert/strict');
const runtime=require('../javadi-amoli-runtime');
const engine=require('../javadi-amoli');
function env(overrides={}){const e={KhomsJavadiAmoliEngine:engine,todayISO:'2026-03-01',confirm:()=>true,save:()=>true,app:()=>{},alert:m=>{e.alerts.push(m);},alerts:[],money:n=>String(n),khomsCalendarAnniversary:()=>({ok:true,iso:'2025-01-01'}),khomsParseCalendarDate:v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?{ok:true,iso:v}:{ok:false},now:()=>new Date('2026-03-01T12:00:00Z')};return Object.assign(e,overrides);}
function year(items){return {marja:'آیت‌الله جوادی آملی',fiscalProfile:'employed',calendar:'میلادی',startISO:'2024-01-01',items};}
const income={id:'i1',type:'income',amount:1000,incomeKind:'business',incomeOwnedDateISO:'2024-02-01'};
const expense={id:'e1',type:'expense',amount:200,meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'2024-06-01'}};
let y=year([income,expense]),g=env();assert.equal(runtime.calculate(y,g),true);assert.equal(y.result.base,800);assert.equal(y.result.khums,160);assert.equal(y.result.marjaId,'javadi');assert.equal(y.result.audit.fullMarjaCoverage,false);assert.equal(y.result.audit.paymentBlocked,true);assert.equal(y.result.audit.preliminaryIncomePeriod,true);assert.equal(y.result.audit.unresolvedReviewCount,1);assert.equal(g.alerts.length,0);
y=year([income,{id:'d',type:'debt',amount:100}]);g=env();assert.equal(runtime.calculate(y,g),false);assert.equal(y.result,undefined);assert.match(g.alerts[0],/بدهی/);
y=year([{...income,incomeKind:'occasional'}]);g=env();assert.equal(runtime.calculate(y,g),false);assert.match(g.alerts[0],/اتفاقی/);
y=year([income,{...expense,meta:{...expense.meta,expense_within_shan:'no'}}]);g=env();assert.equal(runtime.calculate(y,g),false);assert.match(g.alerts[0],/تناسب/);
y=year([income]);g=env({todayISO:'2024-12-31'});assert.equal(runtime.calculate(y,g),false);assert.match(g.alerts[0],/هنوز به پایان نرسیده/);
y=year([income]);g=env({confirm:()=>false});assert.equal(runtime.calculate(y,g),false);assert.equal(y.javadiSourceAuditConfirmed,undefined);
y=year([income]);g=env({save:()=>false});assert.equal(runtime.calculate(y,g),false);assert.equal(y.javadiSourceAuditConfirmed,false);assert.equal(y.result,undefined);
y=year([income]);g=env();assert.equal(runtime.calculate(y,g),true);const previous=y.result;y.items.push({id:'new',type:'debt',amount:20});y.result=previous;y.javadiSourceAuditConfirmed=false;g=env();assert.equal(runtime.calculate(y,g),false);assert.equal(y.result,previous);
console.log('Javadi Amoli limited runtime integration: PASS (20 assertions)');