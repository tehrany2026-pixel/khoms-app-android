'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
const c={Array,String};vm.createContext(c);vm.runInContext(extract('khomsFiscalFoundationReviewReasons'),c);
const base={owner_capacity:'adult',employment_status:'employed',seasonal_income:'no',multiple_businesses:'no',investment_or_rent:'no',job_ended_midyear:'yes',job_return_intent:'yes',fiscal_year_changed:'no',doubt_year_arrival:'no',doubt_culpability:'no',deceased_before_year_end:'no',early_payment:'no',zakat_overlap:'no'};
assert.equal(c.khomsFiscalFoundationReviewReasons(base,'employed').length,0,'a retiree who remains unemployed and will not work again keeps the current employed fiscal year through its normal end');
let a={...base,job_return_intent:'no'};
assert(c.khomsFiscalFoundationReviewReasons(a,'employed').some(x=>x.includes('۵۷۶')),'new employment or intent to work again requires separate review');
a={...base,employment_status:'non_employed'};
assert(c.khomsFiscalFoundationReviewReasons(a,'non_employed').some(x=>x.includes('۵۷۶')),'the current year cannot be switched to non-employed mid-year');
console.log('Sistani issue 576 regression: PASS');
