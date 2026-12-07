'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const h=fs.readFileSync('app/src/main/assets/index.html','utf8'),s=h.indexOf('var DECISION_RULES ='),e=h.indexOf('
function decisionFor',s),f=h.indexOf('// Independent marja profiles',e);
assert(s>=0&&e>s&&f>e);const c={Object,Number,Math};vm.runInNewContext(h.slice(s,e)+'
'+h.slice(e,f)+'
this.decide=decisionFor;',c);
const base={property_mode:'trade_credit_appreciation_648',trade_648_trade_purpose:'yes',trade_648_purchase_source:'credit',trade_648_debt_status:'unpaid',trade_648_remains_at_year_end:'yes',trade_648_purchase_price:100,trade_648_year_end_value:150,trade_648_sale_possible:'yes',trade_648_inflation_only:'no',trade_648_real_profit_confirmed:'yes'};
let x=c.decide('property_asset',base);assert.equal(x.status,'taxable');assert.equal(x.base,50);assert(x.reason.includes('۶۴۸'));
x=c.decide('property_asset',{...base,trade_648_purchase_source:'current_income',trade_648_debt_status:'not_applicable',trade_648_year_end_value:150});assert.equal(x.status,'taxable');assert.equal(x.base,150);
x=c.decide('property_asset',{...base,trade_648_debt_status:'partial'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,trade_648_remains_at_year_end:'no'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,trade_648_sale_possible:'no'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,trade_648_inflation_only:'yes'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,trade_648_real_profit_confirmed:'no'});assert.equal(x.status,'review');
x=c.decide('property_asset',{...base,trade_648_inflation_only:'partial',trade_648_inflation_factor:1.2,trade_648_adjusted_basis:120,trade_648_year_end_value:150});assert.equal(x.status,'taxable');assert.equal(x.base,30);
x=c.decide('property_asset',{...base,trade_648_trade_purpose:'no'});assert.equal(x.status,'review');
for(const k of ['trade_648_trade_purpose','trade_648_purchase_source','trade_648_debt_status','trade_648_remains_at_year_end','trade_648_purchase_price','trade_648_year_end_value','trade_648_sale_possible','trade_648_inflation_only','trade_648_real_profit_confirmed','trade_648_inflation_factor','trade_648_adjusted_basis'])assert(h.includes("'"+k+"':'m_"+k+"'"),'persist '+k);
for(const id of ['m_trade_648_trade_purpose','m_trade_648_purchase_source','m_trade_648_debt_status','m_trade_648_remains_at_year_end','m_trade_648_purchase_price','m_trade_648_year_end_value','m_trade_648_sale_possible','m_trade_648_inflation_only','m_trade_648_real_profit_confirmed','m_trade_648_inflation_factor','m_trade_648_adjusted_basis'])assert(h.includes('id="'+id+'"'),'UI '+id);
assert(h.includes('مسئله ۶۴۸'));console.log('Sistani trade inventory credit issue 648: PASS (24 assertions)');
