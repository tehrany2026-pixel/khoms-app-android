'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const h=fs.readFileSync('app/src/main/assets/index.html','utf8'),s=h.indexOf('var DECISION_RULES ='),e=h.indexOf('
function decisionFor',s),f=h.indexOf('// Independent marja profiles',e);
assert(s>=0&&e>s&&f>e);const c={Object,Number,Math};vm.runInNewContext(h.slice(s,e)+'
'+h.slice(e,f)+'
this.decide=decisionFor;',c);
const base={property_mode:'preserve_value_649',preserve_649_taxed_source:'yes',preserve_649_intent:'preserve',preserve_649_sold:'yes',preserve_649_purchase_value:100,preserve_649_sale_value:150,preserve_649_inflation:'no',preserve_649_real_gain_unspent:50};
let x=c.decide('property_asset',base);assert.equal(x.status,'taxable');assert.equal(x.base,50);assert(x.reason.includes('۶۴۹'));
x=c.decide('property_asset',{...base,preserve_649_sold:'no'});assert.equal(x.status,'excluded');
x=c.decide('property_asset',{...base,preserve_649_taxed_source:'no'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,preserve_649_intent:'trade'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,preserve_649_inflation:'yes',preserve_649_inflation_factor:1.2,preserve_649_adjusted_basis:120,preserve_649_sale_value:150,preserve_649_real_profit_confirmed:'yes',preserve_649_real_gain_unspent:30});assert.equal(x.status,'taxable');assert.equal(x.base,30);
x=c.decide('property_asset',{...base,preserve_649_inflation:'yes',preserve_649_inflation_factor:1.2,preserve_649_adjusted_basis:120,preserve_649_sale_value:150,preserve_649_real_profit_confirmed:'no'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,preserve_649_real_gain_unspent:55});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,preserve_649_inflation:'yes',preserve_649_inflation_factor:1.5,preserve_649_adjusted_basis:150,preserve_649_sale_value:150,preserve_649_real_profit_confirmed:'yes'});assert.equal(x.status,'review','inflation-only appreciation remains under obligatory precaution');
for(const k of ['preserve_649_taxed_source','preserve_649_intent','preserve_649_sold','preserve_649_purchase_value','preserve_649_sale_value','preserve_649_inflation','preserve_649_inflation_factor','preserve_649_adjusted_basis','preserve_649_real_profit_confirmed','preserve_649_real_gain_unspent'])assert(h.includes("'"+k+"':'m_"+k+"'"),'persist '+k);
for(const id of ['m_preserve_649_taxed_source','m_preserve_649_intent','m_preserve_649_sold','m_preserve_649_purchase_value','m_preserve_649_sale_value','m_preserve_649_inflation','m_preserve_649_inflation_factor','m_preserve_649_adjusted_basis','m_preserve_649_real_profit_confirmed','m_preserve_649_real_gain_unspent'])assert(h.includes('id="'+id+'"'),'UI '+id);
assert(h.includes('مسئله ۶۴۹'));console.log('Sistani preserving purchasing power issue 649: PASS (24 assertions)');
