'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
const c={Array,String};vm.createContext(c);vm.runInContext(extract('khomsFiscalFoundationReviewReasons'),c);
const base={owner_capacity:'adult',employment_status:'employed',seasonal_income:'no',multiple_businesses:'no',investment_or_rent:'no',job_ended_midyear:'no',job_return_intent:'not_applicable',lunar_calendar_verified:'no',fiscal_year_changed:'no',doubt_year_arrival:'no',doubt_culpability:'no',deceased_before_year_end:'no',early_payment:'no',zakat_overlap:'no'};
assert(c.khomsFiscalFoundationReviewReasons(base,'employed','قمری').some(x=>x.includes('۵۷۷')),'unverified lunar calendar must block finalization');
base.lunar_calendar_verified='yes';
assert.equal(c.khomsFiscalFoundationReviewReasons(base,'employed','قمری').length,0,'explicit local calendar verification permits the lunar workflow');
base.lunar_calendar_verified='not_applicable';
assert.equal(c.khomsFiscalFoundationReviewReasons(base,'employed','شمسی').length,0,'non-lunar calendars do not require lunar confirmation');
console.log('Sistani issue 577 lunar-calendar confirmation regression: PASS');
