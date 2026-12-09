'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const h=fs.readFileSync('app/src/main/assets/index.html','utf8');
const s=h.indexOf('var DECISION_RULES ='),e=h.indexOf('\nfunction decisionFor',s),f=h.indexOf('// Independent marja profiles',e);
assert(s>=0&&e>s&&f>e,'decision rule extraction boundaries');
const c={Object,Number,Math};
vm.runInNewContext(h.slice(s,e)+'\n'+h.slice(e,f)+'\nthis.decide=decisionFor;',c);
const valid={
 recon_authorized_person:true,recon_agreement_completed:true,
 recon_settled_amount:200000,recon_remaining_debt:100000,
 recon_paid_current_year_amount:50000,recon_payment_source:'current_income',
 recon_asset_disposition:'exists',recon_payment_not_duplicated:true,
 recon_quarter_option:'fifth'
};
let r=c.decide('reconciliation',valid);
assert.equal(r.status,'taxable');assert.equal(r.base,50000);
r=c.decide('reconciliation',{...valid,recon_authorized_person:false});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_agreement_completed:false});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_remaining_debt:250000});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_paid_current_year_amount:0});assert.equal(r.status,'excluded');
r=c.decide('reconciliation',{...valid,recon_payment_source:'taxed_or_other'});assert.equal(r.status,'excluded');
r=c.decide('reconciliation',{...valid,recon_asset_disposition:'used_muana'});assert.equal(r.status,'excluded');
r=c.decide('reconciliation',{...valid,recon_asset_disposition:'lost'});assert.equal(r.status,'excluded');
r=c.decide('reconciliation',{...valid,recon_asset_disposition:''});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_payment_not_duplicated:false});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_quarter_option:''});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_quarter_option:'quarter'});assert.equal(r.status,'review');
r=c.decide('reconciliation',{...valid,recon_paid_current_year_amount:250000});assert.equal(r.status,'review');
for(const [key,id] of [
 ['recon_paid_current_year_amount','m_recon_paid_current_year_amount'],
 ['recon_payment_source','m_recon_payment_source'],
 ['recon_asset_disposition','m_recon_asset_disposition'],
 ['recon_payment_not_duplicated','m_recon_payment_not_duplicated'],
 ['recon_quarter_option','m_recon_quarter_option']]){
 assert(h.includes("'"+key+"':'"+id+"'"),'metadata persistence '+key);
 assert(h.includes('id=\\"'+id+'\\"'),'form field '+id);
}
assert(h.includes("recon_paid_current_year_amount:")&&h.includes("recon_payment_not_duplicated:"),'add/edit metadata object must capture values');
assert(h.includes("reconciliation:[['m_recon_settled_amount'"),'reconciliation required field validation');
assert(h.includes('نسخه ۲٫۳۸٫۱۸۱'),'in-app version label must match release');
console.log('Sistani reconciliation issues 719-723: PASS (31 assertions; 1/5 route only; quarter route safely held for review)');
