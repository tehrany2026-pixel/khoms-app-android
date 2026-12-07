'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(source,name){const marker='function '+name+'(';const start=source.indexOf(marker);assert(start>=0,'missing '+name);const brace=source.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<source.length;i++){const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c.charCodeAt(0)===96){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return source.slice(start,i+1);}throw Error('unclosed '+name);}
const ledger=extract(html,'khomsBuildIncomeLedger');
const context={decisionFor:()=>({status:'taxable',base:1200}),current:()=>({day:Math.floor(Date.UTC(2026,11,7,12)/86400000)}),day:function(iso){const m=String(iso||'').match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3],t=Date.UTC(y,mo-1,d,12),dt=new Date(t);return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d?Math.floor(t/86400000):null;}};
vm.createContext(context);vm.runInContext(extract(ledger,'khomsAuditLinkedExpenseAssets'),context);
const income={id:'inc',incomeOwnedDateISO:'2026-01-10'};
const period=()=>({key:'p',startISO:'2026-01-10',dueISO:'2027-01-10',incomeItems:[income],incomeTotal:10000,deductionTotal:0});
const asset=(date,id)=>({id,type:'expense_asset',amount:1000,linkedIncomeId:'inc',incomeOwnedDateISO:date,meta:{bought_with_current_year_income:true,remaining_at_year_end:true,used_as_expense:false,expense_asset_use_purpose:'ordinary',expense_asset_year_end_value:1200}});
let p=period(),u=[];let r=context.khomsAuditLinkedExpenseAssets([asset('2026-01-11','valid')],[income],[p],u);assert.equal(r.handled.valid,true);assert.equal(u.length,0);
for(const [date,id,pattern] of [['2026-01-10','same-day',/همان روز/],['2026-02-31','invalid-day',/تاریخ خرید/],['2027-01-11','future',/تاریخ خرید/],['2025-12-31','before-period',/تاریخ خرید/]]){p=period();u=[];r=context.khomsAuditLinkedExpenseAssets([asset(date,id)],[income],[p],u);assert.equal(r.handled[id],undefined,id+' must not be handled');assert.equal(u.length,1,id+' must be unresolved');assert.match(u[0].reason,pattern,id+' reason');assert.equal(p.assetPurchaseCostTotal||0,0,id+' must not change period totals');}
assert.ok(html.includes('day(pDate)===null'));
assert.ok(html.includes('day(pDate)<=day(iDate)'));
assert.ok(html.includes('day(pDate)>current().day'));
console.log('Sistani asset purchase date validation: PASS (17 assertions)');