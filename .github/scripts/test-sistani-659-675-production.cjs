'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const rules=require(path.join(process.cwd(),'engines/sistani-selected.js'));
global.window={KhomsSistaniSelectedRules:rules};
const runtime=require(path.join(process.cwd(),'engines/sistani-production-adapter.js'));
const html=fs.readFileSync(path.join(process.cwd(),'app/src/main/assets/index.html'),'utf8');
function extract(start,end){const a=html.indexOf(start);assert(a>=0,'missing '+start);const b=html.indexOf(end,a);assert(b>a,'missing end '+end);return html.slice(a,b);}
const rulesSource=extract('var DECISION_RULES = {','\n};')+'\n};';
const decisionSource=extract('function decisionFor(type, meta, amount)','\n// Independent marja profiles');
const context={Object,Number,Math,String,Array,Set,window:{KhomsSistaniSelectedRules:rules,KhomsSistaniSelectedRuntime:runtime}};
vm.runInNewContext(rulesSource+'\n'+decisionSource+'\nthis.decide=decisionFor;',context);
const decide=meta=>context.decide('property_asset',meta,100);
let r;
r=decide({property_mode:'shroud_appreciation_660',shroud_660_taxed_source:'yes',shroud_660_not_for_sale:'yes',shroud_660_not_annual_need:'yes',shroud_660_sacred_writing_gain:'yes',shroud_660_materials_source:'current_income',shroud_660_value_increase:40});
assert.equal(r.status,'taxable');assert.equal(r.base,40);
r=decide({property_mode:'commercial_timber_trees_663',tree_663_purchase_source:'current_income',tree_663_wood_trade_purpose:'yes',tree_663_period:'first',tree_663_sapling_purchase_cost:50,tree_663_annual_growth_value:20});
assert.equal(r.status,'taxable');assert.equal(r.base,70);
r=decide({property_mode:'mixed_maturity_crops_664',crop_664_ripe_value:100,crop_664_ripe_used_for_need:20,crop_664_unripe_exists:'yes',crop_664_unripe_year_end_value:50,crop_664_unripe_need_deduction:10});
assert.equal(r.status,'taxable');assert.equal(r.base,120);
r=decide({property_mode:'deferred_service_wages_671',wage_671_work_performed:'yes',wage_671_total_contract_wage:1000,wage_671_current_year_work_wage:400,wage_671_current_year_unspent:200});
assert.equal(r.status,'taxable');assert.equal(r.base,200);
r=decide({property_mode:'tenant_prepaid_rent_675',tenant_675_prepaid:'yes',tenant_675_payment_source:'current_income',tenant_675_remaining_benefit_value:500,tenant_675_hardship_exception:'no'});
assert.equal(r.status,'taxable');assert.equal(r.base,500);
r=decide({property_mode:'rental_house_construction_659',house_659_not_annual_need:'yes',house_659_rental_intent:'yes',house_659_land_taxed:'yes',house_659_materials_taxed:'yes',house_659_other_current_costs:'no',house_659_income_expenses:20,house_659_total_cost:100,house_659_current_value:500});
assert.equal(r.status,'review');assert.equal(r.candidateBase,100);
r=decide({property_mode:'barren_land_tahjir_667',land_667_acquired:'paid',land_667_payment_source:'current_income',land_667_paid_this_year:'yes',land_667_work_type:'none',land_667_annual_need_same_year:'no',land_667_payment_amount:100});
assert.equal(r.status,'taxable');assert.equal(r.base,100);
r=decide({property_mode:'multi_year_sale_rent_672_674',multi_672_property_taxed:'yes',multi_672_period:'contract_year',multi_672_contract_amount:1000,multi_672_contract_year_spent:100,multi_672_total_value_decrease:200});
assert.equal(r.status,'review');assert.equal(r.candidateBase,700);
r=decide({property_mode:'multi_year_sale_rent_672_674',multi_672_property_taxed:'yes',multi_672_period:'later_year',multi_672_yearly_decrease_release:50,multi_672_actual_depreciation:40,multi_672_release_spent:10});
assert.equal(r.status,'review');assert.equal(r.candidateIncome,30);
r=decide({property_mode:'orchard_for_fruit_665',orchard_665_purpose:'fruit',orchard_665_period:'first',orchard_665_source:'current_income',orchard_665_land_value:200,orchard_665_plants_value:100,orchard_665_other_assets_value:0,orchard_665_establishment_expenses:50,orchard_665_annual_growth_surplus:20});
assert.equal(r.status,'taxable');assert.equal(r.base,270);
r=decide({property_mode:'orchard_for_fruit_665',orchard_665_purpose:'fruit',orchard_665_period:'later',orchard_665_source:'current_income'});
assert.equal(r.status,'review');
r=decide({property_mode:'orchard_as_trade_asset_666',orchard_666_source:'current_income',orchard_665_initial_khums_paid:'no',orchard_666_inflation:'no'});
assert.equal(r.status,'review');
r=decide({property_mode:'gold_currency_dealer_668'});
assert.equal(r.status,'review');
const fallbackContext={Object,Number,Math,String,Array,Set,window:{}};
vm.runInNewContext(rulesSource+'\\n'+decisionSource+'\\nthis.decide=decisionFor;',fallbackContext);
assert.equal(fallbackContext.decide('property_asset',{property_mode:'tenant_prepaid_rent_675'},100).status,'review');
assert(html.includes('sistani-selected-engine.js'));
assert(html.includes('sistani-production-adapter.js'));
const metaStart=html.indexOf('var ITEM_META_INPUTS='),metaEnd=html.indexOf(';',metaStart),metaCtx={};
vm.runInNewContext(html.slice(metaStart,metaEnd+1)+'\nthis.keys=Object.keys(ITEM_META_INPUTS);',metaCtx);
[
'house_659_not_annual_need','house_659_rental_intent','house_659_land_taxed','house_659_materials_taxed','house_659_income_expenses','house_659_total_cost','house_659_current_value',
'shroud_660_taxed_source','growth_661_principal_taxed','tree_663_purchase_source','crop_664_ripe_value','orchard_665_purpose','orchard_666_source',
'land_667_work_type','wage_671_work_performed','multi_672_type','tenant_675_prepaid'
].forEach(k=>assert(metaCtx.keys.includes(k),'missing persisted input '+k));
const profile=html.slice(html.indexOf('var RULES = {'),html.indexOf('\nfunction ruleFor'));
assert(profile.includes("when: 'property_asset', active: true"),'Sistani property source registry must remain active');
console.log('Sistani production HTML adapter 659-667 and 671-675: PASS (13 end-to-end decisions plus UI/persistence guards)');
