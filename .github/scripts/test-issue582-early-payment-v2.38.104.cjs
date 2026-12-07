'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,q='',esc=false;for(let i=brace;i<html.length;i++){const c=html[i];if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===q)q='';continue;}if(c==='"'||c==="'"||c==='`'){q=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
function anniversary(iso){const d=new Date(iso+'T12:00:00Z');d.setUTCFullYear(d.getUTCFullYear()+1);return {ok:true,iso:d.toISOString().slice(0,10)};}
const c={khomsCalendarAnniversary:anniversary,Date,Math,Number,String,Array,Object,Set,JSON};
vm.createContext(c);
vm.runInContext(extract('khomsBuildIncomeLedger'),c);
vm.runInContext(extract('khomsFiscalFoundationReviewReasons'),c);
const now=new Date(),owned=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),Math.max(1,now.getUTCDate()-2),12)).toISOString().slice(0,10);
const y=(early)=>({fiscalProfile:'non_employed',calendar:'شمسی',fiscalFoundationAudit:{early_payment:early,lunar_calendar_verified:'not_applicable'}});
const item={id:'inc-1',type:'income',amount:1000000,incomeOwnedDateISO:owned,incomeOwnedTime:'10:00',note:'درآمد آزمایشی'};
const normal=c.khomsBuildIncomeLedger(y('no'),[item]);
assert.equal(normal.periods.length,1);assert.equal(normal.periods[0].matured,false);assert.equal(normal.taxableBase,0);assert.equal(normal.groups[0].reviewRequired,true);
const early=c.khomsBuildIncomeLedger(y('yes'),[item]);
assert.equal(early.periods.length,1);assert.equal(early.periods[0].matured,false);assert.equal(early.periods[0].earlyPaymentIncluded,true);assert.equal(early.taxableBase,1000000);assert.equal(early.groups[0].reviewRequired,false);
const precaution=c.khomsBuildIncomeLedger({...y('no'),fiscalFoundationAudit:{early_payment:'no',income_known_to_remain:'yes',lunar_calendar_verified:'not_applicable'}},[item]);
assert.equal(precaution.taxableBase,1000000,'known unused income is included immediately under wajib precaution');assert.equal(precaution.periods[0].earlyPaymentRequiredByPrecaution,true);
const base={owner_capacity:'adult',employment_status:'non_employed',seasonal_income:'no',multiple_businesses:'no',investment_or_rent:'no',job_ended_midyear:'no',fiscal_year_changed:'no',doubt_year_arrival:'no',deceased_before_year_end:'no',zakat_overlap:'no',guardian_authority:'not_applicable',owner_follows_selected_marja:'not_applicable',lunar_calendar_verified:'not_applicable'};
let reasons=c.khomsFiscalFoundationReviewReasons({...base,early_payment:'yes',income_known_to_remain:'yes'},'non_employed','شمسی');
assert.equal(reasons.length,0,'optional early payment and known remaining income are valid paths');
reasons=c.khomsFiscalFoundationReviewReasons({...base,early_payment:'no',income_known_to_remain:'yes'},'non_employed','شمسی');
assert.equal(reasons.length,0,'known remaining income is included as immediately payable under wajib precaution');
reasons=c.khomsFiscalFoundationReviewReasons({...base,early_payment:'unsure',income_known_to_remain:'no'},'non_employed','شمسی');
assert(reasons.some(x=>x.includes('مسئله ۵۸۲')),'unclear early-payment status must be reviewed');
assert(html.includes('income_known_to_remain'),'issue 582 question must be present in UI');
console.log('Sistani issue 582 early payment: PASS (optional early payment, mandatory-caution trigger, immature income base, and blocking of uncertainty)');