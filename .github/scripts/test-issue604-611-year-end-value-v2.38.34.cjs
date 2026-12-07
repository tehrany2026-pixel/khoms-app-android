const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
const ds=html.indexOf('    expense_asset: {',html.indexOf('var DECISION_RULES =')),de=html.indexOf('    annual_saving: {',ds);
const ks=html.indexOf('    "کفن": {',html.indexOf('var DECISION_RULES =')),ke=html.indexOf('    jabr: {',ks);
assert(ds>=0&&de>ds&&ks>=0&&ke>ks,'issue 604/611 rules missing');
const rules=vm.runInNewContext('({'+html.slice(ds,de).trim().replace(/,$/,'')+','+html.slice(ks,ke).trim().replace(/,$/,'')+'})');
const ctx={DECISION_RULES:rules,Object};vm.createContext(ctx);vm.runInContext(extract('decisionFor'),ctx);
function decide(type,meta){return ctx.decisionFor(type,meta);}
let r=decide('expense_asset',{used_as_expense:true,bought_with_current_year_income:true,remaining_at_year_end:true,expense_asset_year_end_value:5000});assert.equal(r.status,'excluded');
r=decide('expense_asset',{used_as_expense:false,bought_with_current_year_income:true,remaining_at_year_end:true,expense_asset_year_end_value:5000});assert.equal(r.status,'taxable');assert.equal(r.base,5000);
r=decide('expense_asset',{used_as_expense:false,bought_with_current_year_income:true,remaining_at_year_end:true,amount:7000});assert.equal(r.status,'review','purchase price must not replace missing year-end value');
r=decide('expense_asset',{used_as_expense:false,bought_with_current_year_income:true,remaining_at_year_end:false,expense_asset_year_end_value:5000});assert.equal(r.status,'review');
r=decide('expense_asset',{used_as_expense:false,bought_with_current_year_income:false,remaining_at_year_end:true,expense_asset_year_end_value:5000});assert.equal(r.status,'review');
const kafanBase={kafan_purchase_source:'current_income',bought_with_current_year_income:true,kafan_used_for_deceased:'no',kafan_used_as_ihram_or_prayer:'no',remaining_at_year_end:true,kafan_year_end_value:1000};
r=decide('کفن',{...kafanBase,kafan_social_status:'yes'});assert.equal(r.status,'excluded');
r=decide('کفن',{...kafanBase,kafan_social_status:'no'});assert.equal(r.status,'taxable');assert.equal(r.base,1000);
r=decide('کفن',{...kafanBase,kafan_social_status:'no',kafan_year_end_value:''});assert.equal(r.status,'review','purchase price must not replace missing kafan year-end value');
r=decide('کفن',{...kafanBase,kafan_social_status:'no',remaining_at_year_end:false});assert.equal(r.status,'review');
r=decide('کفن',{...kafanBase,kafan_social_status:undefined});assert.equal(r.status,'review','unknown social-status answer cannot be assumed no');
assert.ok(html.includes('expense_asset_year_end_value')&&html.includes('kafan_year_end_value')&&html.includes('kafan_social_status')&&html.includes('بدون دریافت خودکار قیمت بازار'));
console.log('issues 604/611 year-end valuation tests: PASS (18 checks)');
