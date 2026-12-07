'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
const c={Array,String};vm.createContext(c);vm.runInContext(extract('khomsFiscalFoundationReviewReasons'),c);
const a={owner_capacity:'adult',employment_status:'non_employed',seasonal_income:'no',multiple_businesses:'yes',investment_or_rent:'no',job_ended_midyear:'no',fiscal_year_changed:'no',doubt_year_arrival:'no',doubt_culpability:'no',deceased_before_year_end:'no',early_payment:'no',zakat_overlap:'no'};
assert(c.khomsFiscalFoundationReviewReasons(a,'multiple_businesses').some(x=>x.includes('غیرشاغل')),'a multiple-business profile must not be accepted as non-employed');
a.employment_status='employed';
assert.equal(c.khomsFiscalFoundationReviewReasons(a,'multiple_businesses').length,0,'a consistent employed multi-business profile remains eligible for the dedicated ledger');
console.log('Multiple-business employment consistency regression: PASS');
