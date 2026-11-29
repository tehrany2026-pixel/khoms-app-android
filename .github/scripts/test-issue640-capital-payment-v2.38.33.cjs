const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
const start=html.indexOf('    capital: {',html.indexOf('var DECISION_RULES =')),end=html.indexOf('    gift: {',start);
assert(start>=0&&end>start,'capital decision rule missing');
const capitalRule=vm.runInNewContext('({'+html.slice(start,end).trim().replace(/,$/,'')+'}).capital');
const ctx={DECISION_RULES:{capital:capitalRule},Object};vm.createContext(ctx);vm.runInContext(extract('decisionFor'),ctx);
function decide(meta){return ctx.decisionFor('capital',meta);}
let r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_payability:'yes'});assert.equal(r.status,'taxable');assert.equal(r.base,10000);
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_payability:'partial',capital_partial_payable_base:3000});assert.equal(r.status,'taxable');assert.equal(r.base,3000);
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_payability:'partial',capital_partial_payable_base:12000});assert.equal(r.status,'review');
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_payability:'partial',capital_partial_payable_base:0});assert.equal(r.status,'review');
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_payability:'no'});assert.equal(r.status,'excluded');
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_payability:''});assert.equal(r.status,'review');
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:false,capital_can_pay_tax_without_hardship:true});assert.equal(r.status,'taxable');assert.equal(r.base,10000,'legacy records remain supported');
r=decide({capital_value:10000,capital_type:'basic',capital_from_taxed:true,capital_payability:'yes'});assert.equal(r.status,'excluded');
r=decide({capital_value:10000,capital_type:'development',capital_from_taxed:false});assert.equal(r.status,'taxable');assert.equal(r.base,10000);
r=decide({capital_value:0,capital_type:'basic',capital_payability:'yes'});assert.equal(r.status,'review');
assert.ok(html.includes('capital_payability')&&html.includes('capital_partial_payable_base')&&html.includes('دستگردان و اقساط چندساله'));
console.log('issue 640 capital payment tests: PASS (20 checks)');
