'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){
 const marker='function '+name+'(';
 const start=html.indexOf(marker);
 assert(start>=0,'missing '+name);
 const brace=html.indexOf('{',start);
 let depth=0,quote='',escape=false;
 for(let i=brace;i<html.length;i++){
  const c=html[i];
  if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}
  if(c==='{')depth++;
  else if(c==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('unclosed '+name);
}
const c={Array,String};vm.createContext(c);vm.runInContext(extract('khomsFiscalFoundationReviewReasons'),c);
const base={owner_capacity:'adult',employment_status:'employed',seasonal_income:'no',multiple_businesses:'no',investment_or_rent:'no',job_ended_midyear:'no',fiscal_year_changed:'no',doubt_year_arrival:'no',doubt_culpability:'no',deceased_before_year_end:'no',early_payment:'no',zakat_overlap:'no'};
let a={...base,multiple_businesses:'yes'};
assert.equal(c.khomsFiscalFoundationReviewReasons(a,'multiple_businesses').length,0,'multiple-business cases are handled by the dedicated multi-business ledger');
a={...base,seasonal_income:'yes'};
assert.equal(c.khomsFiscalFoundationReviewReasons(a,'employed').length,0,'seasonal income is covered by the employed annual ledger');
a={...base,investment_or_rent:'yes'};
assert.equal(c.khomsFiscalFoundationReviewReasons(a,'employed').length,0,'rental/investment income is covered by the selected employed profile');
a={...base,employment_status:'non_employed',investment_or_rent:'yes'};
assert.equal(c.khomsFiscalFoundationReviewReasons(a,'non_employed').length,0,'non-employed separate-income periods remain available when income is not significant');
a={...base,doubt_year_arrival:'yes',doubt_culpability:'no'};
assert.equal(c.khomsFiscalFoundationReviewReasons(a,'employed').length,0,'non-negligent doubt under issue 580 does not automatically block');
a={...base,doubt_year_arrival:'yes',doubt_culpability:'yes'};
assert(c.khomsFiscalFoundationReviewReasons(a,'employed').some(x=>x.includes('۵۸۰')),'negligent doubt must remain for reconciliation/review');
a={...base,job_ended_midyear:'yes'};
assert(c.khomsFiscalFoundationReviewReasons(a,'employed').some(x=>x.includes('۵۷۶')),'mid-year retirement/ending work remains reviewed');
a={...base,owner_capacity:'minor'};
assert(c.khomsFiscalFoundationReviewReasons(a,'employed').some(x=>x.includes('۵۶۰')),'minor ownership remains specially reviewed');
console.log('Sistani fiscal foundation regression: PASS (issues 564-570 and 580; unresolved special cases stay blocked)');
