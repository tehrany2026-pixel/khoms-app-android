const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const h=fs.readFileSync('app/src/main/assets/index.html','utf8');const a=h.indexOf('var DECISION_RULES ='),b=h.indexOf('\nfunction decisionFor',a);const c={};vm.runInNewContext(h.slice(a,b)+'\nthis.rules=DECISION_RULES;',c);const d=c.rules.property_asset.decide;
function check(m,status,base){const r=d(m);assert.equal(r.status,status,JSON.stringify(m));if(base!==undefined)assert.equal(r.base,base,JSON.stringify(m));}
check({property_mode:'home_with_existing_taxed_asset',property_new_home_source:'current_income',property_existing_exempt_asset_sufficient:'yes',amount:1000,property_current_value:1000},'taxable',1000);
check({property_mode:'home_with_existing_taxed_asset',property_new_home_source:'taxed',amount:1000,property_current_value:1000},'excluded');
check({property_mode:'home_with_existing_taxed_asset',property_new_home_source:'current_income',property_existing_exempt_asset_sufficient:'no',property_within_shan:'yes',amount:1000,property_current_value:1000},'excluded');
check({property_mode:'home_with_existing_taxed_asset',property_new_home_source:'current_income',property_existing_exempt_asset_sufficient:'no',property_within_shan:'no',amount:1000,property_current_value:1000},'taxable',1000);
check({property_mode:'home_with_existing_taxed_asset',property_new_home_source:'current_income',amount:1000,property_current_value:1000},'review');
check({property_mode:'personal_to_shop',property_sale_price:900,property_purchase_price:1000,property_current_value:1000},'excluded');
check({property_mode:'personal_to_shop',property_sale_price:1200,property_purchase_price:1000,property_current_value:1000},'review');
assert(h.includes('propertyAssetReviewFieldsHtml()'),'property form must be included in year screen');
assert(h.includes("property_asset: ['property']"),'property form visibility mapping must be connected');
assert(h.includes("'property_existing_exempt_asset_sufficient':'m_property_existing_exempt_asset_sufficient'"),'issue 636 answer must persist and remain editable');
assert(h.includes("issue: '636-637, 652-657', when: 'property_asset'"),'property registry must cite issues 636 and 637');
console.log('Sistani property issues 636–637: PASS (11 checks)');
