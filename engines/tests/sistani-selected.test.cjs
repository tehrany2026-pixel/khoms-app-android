'use strict';
const assert = require('node:assert/strict');
const e = require('../sistani-selected');
assert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'no',acquired_from_current_year_income:'no',money_year_passed:'yes',purchase_price:100}).base,100);
assert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'no',acquired_from_current_year_income:'yes',year_end_value:200}).base,200);
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:3,family_count:1,designated:'no',animals:[{id:'a',value:10},{id:'b',value:30},{id:'c',value:50}]}).base,80);
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:2,family_count:1,designated:'yes',family_ids:['a'],animals:[{id:'a',value:20},{id:'b',value:40}]}).base,40);
assert.equal(e.tradeAppreciation645({trade_goods:'yes',capital_status:'taxed_or_exempt',sale_possible:'yes',gold_or_currency:'no',inflation_only:'no',year_end:'yes',current_value:150,cost_basis:100}).base,50);
assert.equal(e.tradeAppreciation645({trade_goods:'no'}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:2,family_count:1,designated:'no',animals:[{id:'a',value:10},{id:'a',value:20}]}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:null,family_count:0,designated:'no',total_value:100}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:2,family_count:1,designated:'yes',family_ids:['a','a'],animals:[{id:'a',value:10},{id:'b',value:20}]}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:2,family_count:1,designated:'yes',family_ids:['missing'],animals:[{id:'a',value:10},{id:'b',value:20}]}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:2,family_count:1,designated:'no',animals:[{id:'',value:10},{id:'b',value:20}]}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:3,family_count:1,designated:'no',animals:[{id:'c',value:10},{id:'b',value:10},{id:'a',value:50}]}).base,60);
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'inheritance',sold_this_year:'yes',sale_price:200,purchase_price:100,year_end_remaining:'yes'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'no'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'yes',purchase_price:100,sale_price:150,year_end_remaining:'yes'}).base,50);
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'yes',purchase_price:100,sale_price:150,year_end_remaining:'no'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'non_exchange',acquisition_kind:'gift',khums_paid_from_asset:'yes',sold_this_year:'yes',value_at_acquisition:100,sale_price:150,year_end_remaining:'yes'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'non_exchange',acquisition_kind:'gift',khums_paid_from_asset:'no',sold_this_year:'yes',value_at_acquisition:100,sale_price:150,year_end_remaining:'yes'}).base,10);
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'yes',transfer_type:'exchange'}).status,'review');
assert.equal(e.nonTradeAppreciation646({trade_goods:'yes'}).status,'review');
assert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'no',acquired_from_current_year_income:'yes',year_end_value:''}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:2,family_count:1,designated:'no',animals:[{id:'a',value:''},{id:'b',value:20}]}).status,'review');
assert.equal(e.tradeAppreciation645({trade_goods:'yes',capital_status:'taxed_or_exempt',sale_possible:'yes',gold_or_currency:'no',inflation_only:'no',year_end:'yes',current_value:'',cost_basis:100}).status,'review');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'yes',purchase_price:100,sale_price:'',year_end_remaining:'yes'}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:0,family_count:0,designated:'no',total_value:100}).status,'review');
assert.equal(e.livestock643_644({purpose:'products',purchase_source:'current_income',total_count:-1,family_count:0,designated:'no',total_value:100}).status,'review');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'yes',purchase_price:100,sale_price:150,year_end_remaining:'no'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'no'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'non_exchange',acquisition_kind:'gift',khums_paid_from_asset:'yes',sold_this_year:'yes',year_end_remaining:'yes',value_at_acquisition:100,sale_price:150}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'non_exchange',acquisition_kind:'gift',khums_paid_from_asset:'no',sold_this_year:'yes',year_end_remaining:'yes',value_at_acquisition:100,sale_price:150}).base,10);
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'yes',purchase_price:150,sale_price:100,year_end_remaining:'yes'}).status,'excluded');
assert.equal(e.nonTradeAppreciation646({trade_goods:'no',capital_status:'taxed_or_exempt',household_use:'no',transfer_type:'exchange',sold_this_year:'yes',purchase_price:-1,sale_price:150,year_end_remaining:'yes'}).status,'review');
console.log('Sistani selected issues 642-646: PASS (32 assertions)');


// Issues 647-651: inflation, unpaid trade purchases, value preservation and price falls.
assert.equal(e.inflationAppreciation647({total_gain:50,inflation_component:0}).base,50);
assert.equal(e.inflationAppreciation647({total_gain:50,inflation_component:30}).status,'review');
assert.equal(e.inflationAppreciation647({total_gain:20,inflation_component:30}).status,'review');
assert.equal(e.inflationAppreciation647({total_gain:'',inflation_component:0}).status,'review');
assert.equal(e.indebtedTradeGoods648({trade_goods:'yes',purchase_source:'credit',sale_possible:'yes',year_end_present:'yes',purchase_price:100,current_value:140,inflation_component:0}).base,40);
assert.equal(e.indebtedTradeGoods648({trade_goods:'yes',purchase_source:'current_income',sale_possible:'yes',year_end_present:'yes',purchase_price:100,current_value:140}).base,140);
assert.equal(e.indebtedTradeGoods648({trade_goods:'yes',purchase_source:'credit',sale_possible:'yes',year_end_present:'yes',purchase_price:100,current_value:140,inflation_component:20}).status,'review');
assert.equal(e.indebtedTradeGoods648({trade_goods:'yes',purchase_source:'credit',sale_possible:'no',year_end_present:'yes',purchase_price:100,current_value:140,inflation_component:0}).status,'excluded');
assert.equal(e.indebtedTradeGoods648({trade_goods:'yes',purchase_source:'credit',sale_possible:'yes',year_end_present:'yes',purchase_price:100,current_value:140,inflation_component:''}).status,'review');
assert.equal(e.preserveValueConversion649({purpose:'preserve_value',capital_status:'taxed_or_exempt',sold_this_year:'no'}).status,'excluded');
assert.equal(e.preserveValueConversion649({purpose:'preserve_value',capital_status:'taxed_or_exempt',sold_this_year:'yes',year_end_remaining:'yes',purchase_price:100,sale_price:150,inflation_component:0}).base,50);
assert.equal(e.preserveValueConversion649({purpose:'preserve_value',capital_status:'taxed_or_exempt',sold_this_year:'yes',year_end_remaining:'yes',purchase_price:100,sale_price:150,inflation_component:10}).status,'review');
assert.equal(e.preserveValueConversion649({purpose:'trade',capital_status:'taxed_or_exempt',sold_this_year:'no'}).status,'review');
assert.equal(e.preserveValueConversion649({purpose:'preserve_value',capital_status:'taxed_or_exempt',sold_this_year:'yes',year_end_remaining:'no',purchase_price:100,sale_price:150,inflation_component:0}).status,'excluded');
assert.equal(e.priceRiseThenFallSameYear650({sold_before_fall:'no',rise_and_fall_same_year:'yes',peak_value:180,year_end_value:140}).status,'excluded');
assert.equal(e.priceRiseThenFallSameYear650({sold_before_fall:'yes',rise_and_fall_same_year:'yes',peak_value:180,year_end_value:140}).status,'review');
assert.equal(e.priceRiseThenFallSameYear650({sold_before_fall:'no',rise_and_fall_same_year:'no',peak_value:180,year_end_value:140}).status,'review');
const issue651 = e.delayedSalePriceFall651({trade_goods:'yes',sale_possible:'yes',held_for_higher_price:'yes',next_year_price_fell:'yes',purchase_price:100,prior_year_end_value:180,next_year_value:150});
assert.equal(issue651.status,'review');
assert.equal(issue651.candidateBase,80);
assert.equal(issue651.obligatoryPrecaution,true);
assert.equal(e.delayedSalePriceFall651({trade_goods:'yes',sale_possible:'yes',held_for_higher_price:'yes',next_year_price_fell:'yes',purchase_price:100,prior_year_end_value:180,next_year_value:190}).status,'review');
assert.equal(e.delayedSalePriceFall651({trade_goods:'no',purchase_source:'current_income',household_use:'no',khums_paid_for_prior_year:'no',next_year_price_fell:'yes',prior_year_end_value:180,next_year_value:150}).base,150);
assert.equal(e.delayedSalePriceFall651({trade_goods:'no',purchase_source:'current_income',household_use:'no',khums_paid_for_prior_year:'yes',next_year_price_fell:'yes',prior_year_end_value:180,next_year_value:150}).status,'review');
console.log('Sistani selected issues 647-651: PASS (22 assertions)');


// Issues 652-658: gifted residences, taxed basis, construction and business premises.
assert.equal(e.saleOfGiftedResidence652({was_household_use:'yes',gift_type:'gifted_house'}).status,'excluded');
assert.equal(e.saleOfGiftedResidence652({was_household_use:'yes',gift_type:'gifted_purchase_money',sold_after_year:'yes',year_end_remaining:'yes',purchase_price:100,sale_price:150,inflation_component:0}).base,50);
assert.equal(e.saleOfGiftedResidence652({was_household_use:'yes',gift_type:'gifted_purchase_money',sold_after_year:'yes',year_end_remaining:'no',purchase_price:100,sale_price:150,inflation_component:0}).status,'excluded');
assert.equal(e.saleOfGiftedResidence652({was_household_use:'yes',gift_type:'gifted_purchase_money',sold_after_year:'yes',year_end_remaining:'yes',purchase_price:100,sale_price:150,inflation_component:10}).status,'review');
assert.equal(e.saleOfGiftedResidence652({was_household_use:'no',gift_type:'gifted_house'}).status,'review');
assert.equal(e.taxedValueBasis653({combinedKhumsPaid:'yes',valueAtKhumsPayment:100,currentValue:130}).additionalAppreciation,30);
assert.equal(e.taxedValueBasis653({combinedKhumsPaid:'yes',valueAtKhumsPayment:100,currentValue:90}).additionalAppreciation,0);
assert.equal(e.taxedValueBasis653({combinedKhumsPaid:'no',valueAtKhumsPayment:100,currentValue:130}).status,'review');
assert.equal(e.constructionLandAppreciation654({land_source:'taxed_or_exempt',construction_for_sale:'yes',sale_after_completion:'yes',land_sold_before_completion:'no',sold_completed_units:'no'}).status,'excluded');
assert.equal(e.constructionLandAppreciation654({land_source:'taxed_or_exempt',construction_for_sale:'yes',sale_after_completion:'yes',land_sold_before_completion:'no',sold_completed_units:'yes'}).status,'review');
assert.equal(e.exchangedBusinessPremises655({old_shop_status:'taxed_or_exempt',old_shop_held_for_sale:'no',new_shop_business_use:'yes',direct_exchange:'yes',old_shop_value:100,new_shop_value:150,cash_difference:0}).base,50);
assert.equal(e.exchangedBusinessPremises655({old_shop_status:'taxed_or_exempt',old_shop_held_for_sale:'no',new_shop_business_use:'yes',direct_exchange:'yes',old_shop_value:100,new_shop_value:150,cash_difference:50,cash_source:'taxed_or_exempt'}).status,'excluded');
assert.equal(e.exchangedBusinessPremises655({old_shop_status:'taxed_or_exempt',old_shop_held_for_sale:'no',new_shop_business_use:'yes',direct_exchange:'yes',old_shop_value:100,new_shop_value:150,cash_difference:50,cash_source:'current_income'}).base,50);
assert.equal(e.exchangedBusinessPremises655({old_shop_status:'taxed_or_exempt',old_shop_held_for_sale:'no',new_shop_business_use:'yes',direct_exchange:'yes',old_shop_value:100,new_shop_value:100,cash_difference:0}).status,'excluded');
assert.equal(e.homeForApartmentsContractor656({old_home_household_use:'yes',land_transfer_to_contractor:'yes',transferred_land_value:200,apartment_value_at_agreement:200}).status,'excluded');
assert.equal(e.homeForApartmentsContractor656({old_home_household_use:'yes',land_transfer_to_contractor:'yes',transferred_land_value:200,apartment_value_at_agreement:220}).status,'review');
assert.equal(e.shopRenovationAppreciation657({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',appreciation_amount:30,renovation_source:'current_income'}).base,30);
assert.equal(e.shopRenovationAppreciation657({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',appreciation_amount:30,renovation_source:'taxed_or_exempt'}).status,'excluded');
assert.equal(e.shopRenovationAppreciation657({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',appreciation_amount:30,renovation_source:'loan',loan_unpaid_at_year_end:'yes'}).status,'excluded');
assert.equal(e.shopRenovationAppreciation657({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',appreciation_amount:30,renovation_source:'loan',loan_unpaid_at_year_end:'no',loan_repayment_source:'current_income'}).base,30);
assert.equal(e.shopRenovationAppreciation657({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',appreciation_amount:30,renovation_source:'loan',loan_unpaid_at_year_end:'no',loan_repayment_source:'taxed_or_exempt'}).status,'excluded');
assert.equal(e.commercialPermitAppreciation658({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',permit_fee_source:'current_income',appreciation_amount:40}).base,40);
assert.equal(e.commercialPermitAppreciation658({shop_status:'taxed_or_exempt',shop_held_for_sale:'no',permit_fee_source:'taxed_or_exempt',appreciation_amount:40}).status,'review');
console.log('Sistani selected issues 652-658: PASS (23 assertions)');


// Issues 659-666: rental construction, shroud enhancement, yields, timber and orchards.
assert.equal(e.rentalHomeConstruction659({household_use:'no',rental_intent:'yes',land_and_materials_source:'taxed_or_exempt',depreciation_cost_from_income:20,total_project_cost:100,current_property_value:500}).status,'review');
assert.equal(e.rentalHomeConstruction659({household_use:'yes',rental_intent:'yes'}).status,'review');
assert.equal(e.rentalHomeConstruction659({household_use:'no',rental_intent:'yes',land_and_materials_source:'taxed_or_exempt',depreciation_cost_from_income:120,total_project_cost:100,current_property_value:500}).status,'review');
assert.equal(e.shroudInscriptionAppreciation660({shroud_source:'taxed_or_exempt',held_for_sale:'no',household_use:'no',appreciation_amount:40,materials_source:'taxed_or_exempt'}).status,'excluded');
assert.equal(e.shroudInscriptionAppreciation660({shroud_source:'taxed_or_exempt',held_for_sale:'no',household_use:'no',appreciation_amount:40,materials_source:'current_income'}).base,40);
assert.equal(e.shroudInscriptionAppreciation660({shroud_source:'taxed_or_exempt',held_for_sale:'no',household_use:'no',appreciation_amount:40,materials_source:'unknown'}).status,'review');
assert.equal(e.taxedAssetYields661_662({asset_status:'taxed_or_exempt',asset_is_household_use:'no',growth_type:'separate',growth_value:100,yearly_expenses:30,growth_sold:'no'}).base,70);
assert.equal(e.taxedAssetYields661_662({asset_status:'taxed_or_exempt',asset_is_household_use:'no',growth_type:'attached_substantial',connected_wealth:'yes',growth_value:100,yearly_expenses:30,growth_sold:'yes',proceeds_remaining_at_year_end:'no'}).status,'excluded');
assert.equal(e.taxedAssetYields661_662({asset_status:'taxed_or_exempt',asset_is_household_use:'yes',growth_type:'separate',growth_value:100,yearly_expenses:30,growth_sold:'no'}).status,'review');
assert.equal(e.taxedAssetYields661_662({asset_status:'taxed_or_exempt',asset_is_household_use:'no',growth_type:'minor_attached',growth_value:100,yearly_expenses:30,growth_sold:'no'}).status,'review');
assert.equal(e.timberTrees663({purpose:'commercial_timber',purchase_source:'current_income',year_stage:'first',seedling_value:50,annual_growth_value:20}).base,70);
assert.equal(e.timberTrees663({purpose:'commercial_timber',purchase_source:'current_income',year_stage:'later',seedling_value:50,annual_growth_value:20}).base,20);
assert.equal(e.timberTrees663({purpose:'household',purchase_source:'current_income',year_stage:'first',seedling_value:50,annual_growth_value:20}).status,'review');
assert.equal(e.staggeredHarvest664({harvest_state:'mixed',ripe_value:100,unripe_current_value:40,year_end_allowance:110}).base,30);
assert.equal(e.staggeredHarvest664({harvest_state:'mixed',ripe_value:100,unripe_current_value:40,year_end_allowance:150}).status,'excluded');
assert.equal(e.staggeredHarvest664({harvest_state:'mixed',ripe_value:100,unripe_current_value:'',year_end_allowance:20}).status,'review');
assert.equal(e.orchardForProduce665({purpose:'produce_not_orchard_sale',orchard_source:'aged_unpaid',purchase_price:200,transaction_type:'debt_in_dhimma'}).base,200);
assert.equal(e.orchardForProduce665({purpose:'produce_not_orchard_sale',orchard_source:'aged_unpaid',purchase_price:200,transaction_type:'cash'}).status,'review');
assert.equal(e.orchardForProduce665({purpose:'produce_not_orchard_sale',orchard_source:'taxed_or_exempt',sold_above_taxed_value:'no'}).status,'excluded');
assert.equal(e.orchardForProduce665({purpose:'produce_not_orchard_sale',orchard_source:'taxed_or_exempt',sold_above_taxed_value:'yes',taxed_value_basis:300,sale_price:360}).status,'review');
assert.equal(e.orchardForProduce665({purpose:'produce_not_orchard_sale',orchard_source:'current_income',current_orchard_value:500,establishment_costs:100}).base,400);
assert.equal(e.orchardForProduce665({purpose:'sell_orchard_itself',orchard_source:'current_income'}).status,'review');
assert.equal(e.orchardHeldForSale666({purpose:'sell_orchard_itself',original_taxable_base:100,current_value:150,annual_growth_value:20,sale_possible:'yes',khums_paid_on_original:'yes'}).base,70);
assert.equal(e.orchardHeldForSale666({purpose:'sell_orchard_itself',original_taxable_base:100,current_value:150,annual_growth_value:20,sale_possible:'no',khums_paid_on_original:'yes'}).status,'review');
assert.equal(e.orchardHeldForSale666({purpose:'sell_orchard_itself',original_taxable_base:100,current_value:150,annual_growth_value:20,sale_possible:'yes',khums_paid_on_original:'no'}).status,'review');
console.log('Sistani selected issues 659-666: PASS (25 assertions)');


// Issues 667-670: dead-land rights, gold/FX capital, benchmark accounting and fair liquidation value.
assert.equal(e.deadLandRights667({land_type:'originally_dead',action:'before_tahjir_or_revival'}).status,'excluded');
assert.equal(e.deadLandRights667({land_type:'originally_dead',action:'tahjir',becomes_household_use_same_year:'yes'}).status,'excluded');
assert.equal(e.deadLandRights667({land_type:'originally_dead',action:'revival',becomes_household_use_same_year:'no',current_right_value:500,taxed_or_exempt_cost:100}).base,400);
assert.equal(e.deadLandRights667({land_type:'originally_dead',action:'tahjir',becomes_household_use_same_year:'no',current_right_value:500,taxed_or_exempt_cost:100,consideration_paid_from_current_income:'yes',consideration_amount:50}).status,'review');
assert.equal(e.goldCurrencyTrader668({business_type:'gold_or_currency',accounting_method:'weight_or_units',opening_units:50,closing_units:50,opening_fiat_value:500,closing_fiat_value:700}).status,'excluded');
assert.equal(e.goldCurrencyTrader668({business_type:'gold_or_currency',accounting_method:'weight_or_units',opening_units:50,closing_units:55,opening_fiat_value:500,closing_fiat_value:500}).status,'review');
assert.equal(e.goldCurrencyTrader668({business_type:'gold_or_currency',accounting_method:'fiat_value',opening_units:50,closing_units:50,opening_fiat_value:500,closing_fiat_value:700}).status,'review');
assert.equal(e.goldCurrencyTrader668({business_type:'retail',accounting_method:'fiat_value',opening_units:50,closing_units:50,opening_fiat_value:500,closing_fiat_value:700}).status,'review');
assert.equal(e.otherTraderBenchmark669({business_type:'retail',capital_converted_to_benchmark:'yes',benchmark_type:'foreign_currency',initial_khums_settled:'yes',opening_benchmark_units:20000,closing_benchmark_units:25000}).status,'review');
assert.equal(e.otherTraderBenchmark669({business_type:'retail',capital_converted_to_benchmark:'yes',benchmark_type:'gold',initial_khums_settled:'no',opening_benchmark_units:10,closing_benchmark_units:15}).status,'review');
assert.equal(e.otherTraderBenchmark669({business_type:'gold_or_currency',capital_converted_to_benchmark:'yes',benchmark_type:'gold',initial_khums_settled:'yes',opening_benchmark_units:10,closing_benchmark_units:15}).status,'review');
assert.equal(e.tradeGoodsFairValuation670({owner_type:'merchant',fair_quick_sale_value:110,expected_retail_value:120,year_end_allowance:20,valuation_method:'fair_quick_sale',bulk_valuation:'yes',expert_needed:'no'}).status,'review');
assert.equal(e.tradeGoodsFairValuation670({owner_type:'merchant',fair_quick_sale_value:130,expected_retail_value:120,year_end_allowance:20,valuation_method:'fair_quick_sale',bulk_valuation:'yes',expert_needed:'no'}).status,'review');
assert.equal(e.tradeGoodsFairValuation670({owner_type:'merchant',fair_quick_sale_value:110,expected_retail_value:120,year_end_allowance:20,valuation_method:'retail',bulk_valuation:'yes',expert_needed:'no'}).status,'review');
assert.equal(e.tradeGoodsFairValuation670({owner_type:'merchant',fair_quick_sale_value:110,expected_retail_value:120,year_end_allowance:20,valuation_method:'fair_quick_sale',bulk_valuation:'yes',expert_needed:'yes',trusted_expert_confirmed:'no'}).status,'review');
assert.equal(e.tradeGoodsFairValuation670({owner_type:'non_merchant',fair_quick_sale_value:110,expected_retail_value:120,year_end_allowance:120,valuation_method:'fair_quick_sale',bulk_valuation:'yes',expert_needed:'no'}).status,'excluded');
console.log('Sistani selected issues 667-670: PASS (17 assertions)');


// Issues 671-675: work performed by year, multiyear sales/rent, depreciation and prepaid rent.
assert.equal(e.hiredWorkAcrossYears671({total_contract_fee:1000,work_value_current_year:40,work_value_total:100,payment_received:'no'}).status,'review');
assert.equal(e.hiredWorkAcrossYears671({total_contract_fee:1000,work_value_current_year:40,work_value_total:100,payment_received:'yes',amount_received:500}).candidateIncome,400);
assert.equal(e.hiredWorkAcrossYears671({total_contract_fee:1000,work_value_current_year:120,work_value_total:100,payment_received:'yes',amount_received:1200}).status,'review');
assert.equal(e.multiyearOrchardSale672({orchard_status:'taxed_or_exempt',sale_type:'multi_year_produce',total_contract_price:1000,orchard_depreciation_or_price_drop:200,current_year_allowance:300}).candidateBase,500);
assert.equal(e.multiyearOrchardSale672({orchard_status:'taxed_or_exempt',sale_type:'multi_year_produce',total_contract_price:1000,orchard_depreciation_or_price_drop:700,current_year_allowance:400}).status,'excluded');
assert.equal(e.multiyearRentalContract673({property_status:'taxed_or_exempt',property_type:'house',total_rent:1200,property_value_drop_during_lease:200,current_year_allowance:300}).candidateBase,700);
assert.equal(e.multiyearRentalContract673({property_status:'not_taxed',property_type:'house',total_rent:1200,property_value_drop_during_lease:200,current_year_allowance:300}).status,'review');
assert.equal(e.deferredDepreciationAllowance674({depreciation_allowance_remaining:100,current_year_depreciation:40,amount_spent_on_livelihood:100}).status,'excluded');
assert.equal(e.deferredDepreciationAllowance674({depreciation_allowance_remaining:100,current_year_depreciation:40,amount_spent_on_livelihood:60}).status,'excluded');
assert.equal(e.deferredDepreciationAllowance674({depreciation_allowance_remaining:100,current_year_depreciation:30,amount_spent_on_livelihood:20}).status,'review');
assert.equal(e.deferredDepreciationAllowance674({depreciation_allowance_remaining:100,current_year_depreciation:30,amount_spent_on_livelihood:20}).candidateIncome,10);
assert.equal(e.prepaidTenantRent675({paid_full_rent_from_current_income:'yes',remaining_lease_benefit_value:500,prepayment_necessary_for_dignity:'yes'}).status,'excluded');
assert.equal(e.prepaidTenantRent675({paid_full_rent_from_current_income:'yes',remaining_lease_benefit_value:500,prepayment_necessary_for_dignity:'no',remaining_lease_benefit_consumed:'no'}).base,500);
assert.equal(e.prepaidTenantRent675({paid_full_rent_from_current_income:'yes',remaining_lease_benefit_value:500,prepayment_necessary_for_dignity:'no',remaining_lease_benefit_consumed:'yes'}).status,'excluded');
console.log('Sistani selected issues 671-675: PASS (13 assertions)');


// Issues 676-678: bank investment agency, realized/advance profit and non-agency withdrawal.
assert.equal(e.bankAgencyInvestment676({funds_source:'current_income',sharia_agency_granted:'yes',bank_invests_under_islamic_contracts:'yes',reasonable_validity_probability:'yes',invested_amount:1000}).status,'review');
assert.equal(e.bankAgencyInvestment676({funds_source:'current_income',sharia_agency_granted:'no',bank_invests_under_islamic_contracts:'yes',reasonable_validity_probability:'yes',invested_amount:1000}).status,'review');
assert.equal(e.bankAgencyProfit677({sharia_agency_granted:'yes',profit_state:'realized_and_credited',profit_amount:200}).base,200);
assert.equal(e.bankAgencyProfit677({sharia_agency_granted:'yes',profit_state:'advance_no_profit',profit_amount:200}).status,'excluded');
assert.equal(e.bankAgencyProfit677({sharia_agency_granted:'yes',profit_state:'advance_profit_uncertain',investigation_easy:'no',profit_amount:200}).status,'excluded');
assert.equal(e.bankAgencyProfit677({sharia_agency_granted:'yes',profit_state:'advance_profit_uncertain',investigation_easy:'yes',profit_amount:200}).status,'review');
assert.equal(e.bankAgencyProfit677({sharia_agency_granted:'yes',profit_state:'unknown',profit_amount:200}).status,'review');
assert.equal(e.bankNonAgencyProfit678({sharia_agency_granted:'no',withdrawn_from_account:'no'}).status,'excluded');
assert.equal(e.bankNonAgencyProfit678({sharia_agency_granted:'no',withdrawn_from_account:'yes',bank_type:'private'}).status,'review');
assert.equal(e.bankNonAgencyProfit678({sharia_agency_granted:'no',withdrawn_from_account:'yes',bank_type:'state',bank_country_islamic:'yes',half_donation_paid_to_devout_shia:'no'}).status,'review');
assert.equal(e.bankNonAgencyProfit678({sharia_agency_granted:'no',withdrawn_from_account:'yes',bank_type:'state',bank_country_islamic:'yes',half_donation_paid_to_devout_shia:'yes',authorized_half_taken_into_ownership:'yes',authorized_half_amount:100,remaining_at_year_end:'yes'}).base,100);
assert.equal(e.bankNonAgencyProfit678({sharia_agency_granted:'no',withdrawn_from_account:'yes',bank_type:'state',bank_country_islamic:'yes',half_donation_paid_to_devout_shia:'yes',authorized_half_taken_into_ownership:'yes',authorized_half_amount:100,remaining_at_year_end:'no'}).status,'excluded');
console.log('Sistani selected issues 676-678: PASS (13 assertions)');


// Issues 679-683: shareholder authorization, share appreciation and corporate profits.
assert.equal(e.corporateShareholderAuthorization679({entity_type:'joint_stock_company',company_manager_authorized:'yes',authorization_scope:'shares_and_profit',shareholder_amount:500}).status,'review');
assert.equal(e.corporateShareholderAuthorization679({entity_type:'religious_center',company_manager_authorized:'yes',authorization_scope:'shares_and_profit',shareholder_amount:500}).status,'review');
assert.equal(e.corporateShareholderAuthorization679({entity_type:'joint_stock_company',company_manager_authorized:'no',authorization_scope:'shares_and_profit',shareholder_amount:500}).status,'review');
assert.equal(e.sharesBoughtWithTaxedFunds680_681({purchase_source:'taxed_or_exempt',purpose:'trade_shares',purchase_value:100,current_value:150,sale_possible:'yes',inflation_only:'no'}).base,50);
assert.equal(e.sharesBoughtWithTaxedFunds680_681({purchase_source:'taxed_or_exempt',purpose:'trade_shares',purchase_value:100,current_value:150,sale_possible:'no',inflation_only:'no'}).status,'review');
assert.equal(e.sharesBoughtWithTaxedFunds680_681({purchase_source:'taxed_or_exempt',purpose:'investment_not_trade',purchase_value:100,current_value:150,sold_this_year:'no'}).status,'excluded');
assert.equal(e.sharesBoughtWithTaxedFunds680_681({purchase_source:'taxed_or_exempt',purpose:'investment_not_trade',purchase_value:100,current_value:150,sold_this_year:'yes',sale_price:150,sale_proceeds_spent_on_livelihood:'no'}).base,50);
assert.equal(e.sharesBoughtWithTaxedFunds680_681({purchase_source:'taxed_or_exempt',purpose:'investment_not_trade',purchase_value:100,current_value:150,sold_this_year:'yes',sale_price:150,sale_proceeds_spent_on_livelihood:'yes'}).status,'excluded');
assert.equal(e.sharesBoughtWithCurrentIncome682({purchase_source:'current_income',capital_exception_applies:'no',year_end_value:250,is_household_use:'no'}).base,250);
assert.equal(e.sharesBoughtWithCurrentIncome682({purchase_source:'current_income',capital_exception_applies:'yes',year_end_value:250,is_household_use:'no'}).status,'review');
assert.equal(e.corporateShareProfit683({profit_state:'received_or_credited',profit_amount:80,profit_spent_on_livelihood:'no'}).base,80);
assert.equal(e.corporateShareProfit683({profit_state:'earned_unavailable',profit_current_value:100,pay_current_value_now:'yes'}).status,'review');
assert.equal(e.corporateShareProfit683({profit_state:'earned_unavailable',profit_current_value:100,wait_for_receipt:'yes'}).deferredPriorYearKhums,true);
assert.equal(e.corporateShareProfit683({profit_state:'retained_by_company',retained_purpose:'reinvestment_or_future_depreciation'}).status,'review');
assert.equal(e.corporateShareProfit683({profit_state:'advance_not_earned'}).status,'excluded');
assert.equal(e.corporateShareProfit683({profit_state:'advance_profit_uncertain',investigation_easy:'no'}).status,'excluded');
assert.equal(e.corporateShareProfit683({profit_state:'advance_profit_uncertain',investigation_easy:'yes'}).status,'review');
console.log('Sistani selected issues 679-683: PASS (16 assertions)');
