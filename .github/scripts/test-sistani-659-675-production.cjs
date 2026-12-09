'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(process.cwd(),'app/src/main/assets/index.html'),'utf8');
function extract(start,end){const a=html.indexOf(start);assert(a>=0,'missing '+start);const b=html.indexOf(end,a);assert(b>a,'missing end '+end);return html.slice(a,b);}
const rulesSource=extract('var DECISION_RULES = {','\n};')+'\n};';
const decisionSource=extract('function decisionFor(type, meta, amount)','\n// Independent marja profiles');
const context={Object,Number,Math,String,Array,Set,state:{},window:{}};
vm.runInNewContext(fs.readFileSync('engines/sistani-selected.js','utf8'),context);
vm.runInNewContext(fs.readFileSync('engines/sistani-production-adapter.js','utf8'),context);
vm.runInNewContext(rulesSource+'\n'+decisionSource+'\nthis.decide=decisionFor;',context);
const decide=meta=>{context.window.__khomsActiveMarja='آیت‌الله سیستانی';return context.decide('property_asset',meta,100);};
let r;
r=decide({property_mode:'rental_house_construction_659',house_659_not_annual_need:'yes',house_659_rental_intent:'yes',house_659_land_taxed:'yes',house_659_materials_taxed:'yes',house_659_other_current_costs:'no',house_659_income_expenses:20,house_659_total_cost:100,house_659_current_value:500});
assert.equal(r.status,'review');assert.equal(r.candidateBase,100);assert.equal(r.issue,659);
assert.equal(decide({property_mode:'rental_house_construction_659',house_659_not_annual_need:'yes',house_659_rental_intent:'yes',house_659_land_taxed:'no'}).status,'review');
r=decide({property_mode:'shroud_appreciation_660',shroud_660_taxed_source:'yes',shroud_660_not_for_sale:'yes',shroud_660_not_annual_need:'yes',shroud_660_sacred_writing_gain:'yes',shroud_660_materials_source:'current_income',shroud_660_value_increase:40});
assert.equal(r.status,'taxable');assert.equal(r.base,40);
assert.equal(decide({property_mode:'shroud_appreciation_660',shroud_660_taxed_source:'yes',shroud_660_not_for_sale:'yes',shroud_660_not_annual_need:'yes',shroud_660_sacred_writing_gain:'yes',shroud_660_materials_source:'taxed',shroud_660_value_increase:40}).status,'excluded');
r=decide({property_mode:'taxed_asset_growth_661_662',growth_661_principal_taxed:'yes',growth_661_principal_not_need:'yes',growth_661_kind:'detached',growth_661_total_value:100,growth_661_used_for_need:20,growth_661_sold:'no',growth_661_year_end_remaining:80});
assert.equal(r.status,'taxable');assert.equal(r.base,80);
assert.equal(decide({property_mode:'taxed_asset_growth_661_662',growth_661_principal_taxed:'yes',growth_661_principal_not_need:'yes',growth_661_kind:'connected',growth_661_connected_wealth:'no',growth_661_total_value:100,growth_661_used_for_need:0,growth_661_sold:'no',growth_661_year_end_remaining:100}).status,'excluded');
r=decide({property_mode:'commercial_timber_trees_663',tree_663_purchase_source:'current_income',tree_663_wood_trade_purpose:'yes',tree_663_period:'first',tree_663_sapling_purchase_cost:50,tree_663_annual_growth_value:20});
assert.equal(r.status,'taxable');assert.equal(r.base,70);
assert.equal(decide({property_mode:'commercial_timber_trees_663',tree_663_purchase_source:'current_income',tree_663_wood_trade_purpose:'yes',tree_663_period:'later',tree_663_initial_khums_paid:'no',tree_663_annual_growth_value:20}).status,'review');
r=decide({property_mode:'mixed_maturity_crops_664',crop_664_ripe_value:100,crop_664_ripe_used_for_need:20,crop_664_unripe_exists:'yes',crop_664_unripe_year_end_value:50,crop_664_unripe_need_deduction:10});
assert.equal(r.status,'taxable');assert.equal(r.base,120);
r=decide({property_mode:'orchard_for_fruit_665',orchard_665_purpose:'fruit',orchard_665_period:'first',orchard_665_source:'current_income',orchard_665_land_value:200,orchard_665_plants_value:100,orchard_665_other_assets_value:0,orchard_665_establishment_expenses:50,orchard_665_annual_growth_surplus:20,orchard_665_orchard_sold:'no'});
assert.equal(r.status,'taxable');assert.equal(r.base,270);
assert.equal(decide({property_mode:'orchard_for_fruit_665',orchard_665_purpose:'sell_orchard',orchard_665_period:'first'}).status,'review');
r=decide({property_mode:'orchard_as_trade_asset_666',orchard_666_source:'current_income',orchard_666_remaining:'yes',orchard_666_sale_possible:'yes',orchard_666_inflation:'no',orchard_666_real_profit_confirmed:'yes',orchard_666_purchase_cost:100,orchard_666_current_value:150,orchard_666_annual_growth_surplus:20,orchard_665_initial_khums_paid:'yes'});
assert.equal(r.status,'taxable');assert.equal(r.base,70);
r=decide({property_mode:'barren_land_tahjir_667',land_667_acquired:'paid',land_667_payment_source:'current_income',land_667_paid_this_year:'yes',land_667_work_type:'none',land_667_annual_need_same_year:'no',land_667_payment_amount:100});
assert.equal(r.status,'taxable');assert.equal(r.base,100);
assert.equal(decide({property_mode:'barren_land_tahjir_667',land_667_acquired:'free',land_667_work_type:'none'}).status,'excluded');
r=decide({property_mode:'deferred_service_wages_671',wage_671_work_performed:'yes',wage_671_total_contract_wage:1000,wage_671_current_year_work_wage:400,wage_671_current_year_unspent:200});
assert.equal(r.status,'taxable');assert.equal(r.base,200);
assert.equal(decide({property_mode:'deferred_service_wages_671',wage_671_work_performed:'no'}).status,'excluded');
r=decide({property_mode:'multi_year_sale_rent_672_674',multi_672_type:'orchard',multi_672_property_taxed:'yes',multi_672_period:'contract_year',multi_672_contract_amount:1000,multi_672_contract_year_spent:100,multi_672_total_value_decrease:200});
assert.equal(r.status,'review');assert.equal(r.candidateBase,700);
r=decide({property_mode:'multi_year_sale_rent_672_674',multi_672_type:'rental_property',multi_672_property_taxed:'yes',multi_672_period:'contract_year',multi_672_contract_amount:1000,multi_672_contract_year_spent:100,multi_672_total_value_decrease:200});
assert.equal(r.status,'review');assert.equal(r.candidateBase,700);
r=decide({property_mode:'multi_year_sale_rent_672_674',multi_672_type:'orchard',multi_672_property_taxed:'yes',multi_672_period:'later_year',multi_672_yearly_decrease_release:80,multi_672_actual_depreciation:40,multi_672_release_spent:10});
assert.equal(r.status,'review');assert.equal(r.candidateIncome,30);
r=decide({property_mode:'tenant_prepaid_rent_675',tenant_675_prepaid:'yes',tenant_675_payment_source:'current_income',tenant_675_total_rent:1000,tenant_675_total_months:12,tenant_675_remaining_months:6,tenant_675_remaining_benefit_value:500,tenant_675_hardship_exception:'no'});
assert.equal(r.status,'taxable');assert.equal(r.base,500);
assert.equal(decide({property_mode:'tenant_prepaid_rent_675',tenant_675_prepaid:'yes',tenant_675_payment_source:'current_income',tenant_675_total_rent:1000,tenant_675_total_months:12,tenant_675_remaining_months:6,tenant_675_remaining_benefit_value:500,tenant_675_hardship_exception:'yes'}).status,'excluded');
assert(html.includes('sistani-selected-engine.js')&&html.includes('sistani-production-adapter.js'),'audited selected-rule runtime must be loaded in production');assert(html.includes('window.KhomsSistaniSelectedRuntime.supports(m.property_mode)'),'production decision router must invoke supported Sistani rules');for(const file of ['sistani-selected-engine.js','sistani-production-adapter.js','sistani-reconciliation.js'])assert(fs.existsSync(path.join(process.cwd(),'app/src/main/assets',file)),'missing production script '+file);
const metaStart=html.indexOf('var ITEM_META_INPUTS='),metaEnd=html.indexOf(';',metaStart),metaCtx={};
vm.runInNewContext(html.slice(metaStart,metaEnd+1)+'\nthis.keys=Object.keys(ITEM_META_INPUTS);',metaCtx);
[
'house_659_not_annual_need','house_659_rental_intent','house_659_land_taxed','house_659_materials_taxed','house_659_income_expenses','house_659_total_cost','house_659_current_value',
'shroud_660_taxed_source','growth_661_principal_taxed','tree_663_purchase_source','crop_664_ripe_value','orchard_665_purpose','orchard_666_source',
'land_667_work_type','wage_671_work_performed','multi_672_type','tenant_675_prepaid'
].forEach(k=>assert(metaCtx.keys.includes(k),'missing persisted input '+k));
const profile=html.slice(html.indexOf('var RULES = {'),html.indexOf('\nfunction ruleFor'));
assert(profile.includes("when: 'property_asset', active: true"),'Sistani property source registry must remain active');
assert(profile.includes("issue: '636-637, 642-644, 652-667, 671-675'"),'Sistani property source registry must include expanded issue coverage');
[
'rental_house_construction_659','shroud_appreciation_660','taxed_asset_growth_661_662','commercial_timber_trees_663',
'mixed_maturity_crops_664','orchard_for_fruit_665','orchard_as_trade_asset_666','barren_land_tahjir_667',
'deferred_service_wages_671','multi_year_sale_rent_672_674','tenant_prepaid_rent_675'
].forEach(mode=>assert(fs.readFileSync('engines/sistani-production-adapter.js','utf8').includes(mode),'missing production adapter route '+mode));
console.log('Sistani production HTML 659-667 and 671-675: PASS (21 decisions plus UI/persistence/registry guards)');
