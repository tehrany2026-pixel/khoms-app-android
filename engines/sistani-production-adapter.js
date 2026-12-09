'use strict';
(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.KhomsSistaniSelectedRuntime=api;
})(typeof window!=='undefined'?window:null,function(){
  function review(reason,details){return Object.assign({status:'review',reason},details||{});}
  function excluded(reason){return {status:'excluded',base:0,reason};}
  function taxable(base,reason,details){return Object.assign({status:'taxable',base,reason},details||{});}
  function n(v){if(v===null||v===undefined||String(v).trim()==='')return NaN;return Number(v);}
  function valid(v){return Number.isFinite(n(v))&&n(v)>=0;}
  function rules(){return typeof window!=='undefined'?window.KhomsSistaniSelectedRules:null;}
  function decide(mode,m){
    const e=rules(); if(!e)return review('موتور مستقل قواعد منتخب سیستانی بارگذاری نشده است؛ محاسبه متوقف شد.');
    if(mode==='rental_house_construction_659'){
      if(m.house_659_other_current_costs==='yes')return review('هزینه دیگری از درآمد بین سال برای زمین یا مصالح پرداخت شده است؛ سهم هزینه‌های استهلاکی باید از سایر هزینه‌ها جدا شود.');
      return e.rentalHomeConstruction659({
        household_use:m.house_659_not_annual_need==='yes'?'no':m.house_659_not_annual_need==='no'?'yes':'',
        rental_intent:m.house_659_rental_intent,
        land_and_materials_source:m.house_659_land_taxed==='yes'&&m.house_659_materials_taxed==='yes'?'taxed_or_exempt':'',
        depreciation_cost_from_income:m.house_659_income_expenses,
        total_project_cost:m.house_659_total_cost,
        current_property_value:m.house_659_current_value
      });
    }
    if(mode==='shroud_appreciation_660'){
      if(m.shroud_660_sacred_writing_gain!=='yes')return review('انجام نوشتن قرآن و ادعیه روی کفن و افزایش قیمت ناشی از آن باید احراز شود.');
      return e.shroudInscriptionAppreciation660({
      shroud_source:m.shroud_660_taxed_source==='yes'?'taxed_or_exempt':'',
      held_for_sale:m.shroud_660_not_for_sale==='yes'?'no':'',
      household_use:m.shroud_660_not_annual_need==='yes'?'no':'',
      appreciation_amount:m.shroud_660_value_increase,
      materials_source:m.shroud_660_materials_source==='taxed'?'taxed_or_exempt':m.shroud_660_materials_source==='current_income'?'current_income':''
      });
    }
    if(mode==='taxed_asset_growth_661_662')return e.taxedAssetYields661_662({
      asset_status:m.growth_661_principal_taxed==='yes'?'taxed_or_exempt':'',
      asset_is_household_use:m.growth_661_principal_not_need==='yes'?'no':'',
      growth_type:m.growth_661_kind==='connected'?'attached_substantial':(['detached','semi_detached'].includes(m.growth_661_kind)?'separate':''),
      connected_wealth:m.growth_661_connected_wealth,
      growth_value:m.growth_661_total_value,
      yearly_expenses:m.growth_661_used_for_need,
      growth_sold:m.growth_661_sold,
      year_end_remaining_value:m.growth_661_year_end_remaining,
      issue:662
    });
    if(mode==='commercial_timber_trees_663'){
      if(m.tree_663_period==='later'&&m.tree_663_initial_khums_paid!=='yes')return review('برای سال‌های بعد، پرداخت خمس اصل نهال و رشد سال اول باید احراز شود.');
      return e.timberTrees663({
        purpose:m.tree_663_wood_trade_purpose==='yes'?'commercial_timber':'',
        purchase_source:m.tree_663_purchase_source,
        year_stage:m.tree_663_period,
        seedling_value:m.tree_663_sapling_purchase_cost,
        annual_growth_value:m.tree_663_annual_growth_value
      });
    }
    if(mode==='mixed_maturity_crops_664'){
      if(m.crop_664_unripe_exists!=='yes'&&m.crop_664_unripe_exists!=='no')return review('وجود یا نبود محصول نارس در پایان سال مشخص نیست.');
      const unripe=m.crop_664_unripe_exists==='yes'?m.crop_664_unripe_year_end_value:0;
      const ripeUsed=n(m.crop_664_ripe_used_for_need),unripeUsed=n(m.crop_664_unripe_need_deduction);
      if(!valid(ripeUsed)||!valid(unripeUsed))return review('مقدار محصول رسیده و نارس مصرف‌شده در مؤونه باید مشخص شود.');
      return e.staggeredHarvest664({
        harvest_state:m.crop_664_unripe_exists==='yes'?'mixed':'ripe',
        ripe_value:m.crop_664_ripe_value,
        unripe_current_value:unripe,
        year_end_allowance:ripeUsed+unripeUsed
      });
    }
    if(mode==='orchard_for_fruit_665'){
      if(m.orchard_665_period==='later')return review('در سال‌های بعد از احداث باغ، فقط افزوده‌های همان سال و نماء سالانه با سابقه پرداخت خمس سال اول تطبیق می‌شود؛ این شاخه تا ثبت کامل افزوده‌ها نتیجه قطعی نمی‌دهد.');
      if(m.orchard_665_period!=='first')return review('مشخص کنید این نخستین سال پس از احداث باغ است یا سال‌های بعد.');
      const source=m.orchard_665_source==='taxed'?'taxed_or_exempt':m.orchard_665_source==='debt_due'?'aged_unpaid':m.orchard_665_source==='current_income'?'current_income':'';
      const orchardValue=n(m.orchard_665_land_value)+n(m.orchard_665_plants_value)+n(m.orchard_665_other_assets_value);
      const base=e.orchardForProduce665({
        purpose:m.orchard_665_purpose==='fruit'?'produce_not_orchard_sale':'',
        orchard_source:source,
        transaction_type:m.orchard_665_price_in_dhimmah==='yes'?'debt_in_dhimma':'',
        purchase_price:m.orchard_665_purchase_price,
        current_orchard_value:orchardValue,
        establishment_costs:m.orchard_665_establishment_expenses,
        sold_above_taxed_value:m.orchard_665_orchard_sold==='yes'?'yes':m.orchard_665_orchard_sold==='no'?'no':'',
        taxed_value_basis:m.orchard_665_taxed_basis,
        sale_price:m.orchard_665_sale_value
      });
      if(base.status==='taxable'&&valid(m.orchard_665_annual_growth_surplus)){
        const growth=n(m.orchard_665_annual_growth_surplus);
        return taxable(base.base+growth,'اصل باغ طبق مسئله 665 و نماء سالانه جداگانه محاسبه شد. '+base.reason,{issue:665});
      }
      if(base.status==='excluded'&&valid(m.orchard_665_annual_growth_surplus)&&n(m.orchard_665_annual_growth_surplus)>0)
        return taxable(n(m.orchard_665_annual_growth_surplus),'اصل باغ مشمول خمس نیست؛ اما نماء و محصول سالانه مازاد طبق مسائل 661 و 662 جداگانه خمس دارد.',{issue:665});
      return base;
    }
    if(mode==='orchard_as_trade_asset_666'){
      if(m.orchard_666_remaining!=='yes')return review('باقی بودن باغ در پایان سال خمسی باید احراز شود.');
      if(m.orchard_666_sale_possible!=='yes')return review('امکان معامله و دریافت قیمت باغ در پایان سال باید احراز شود.');
      if(m.orchard_666_inflation!=='no')return review('سهم تورمی باید طبق مسئله 647 جدا شود؛ تا زمانی که غیرتورمی بودن افزایش قیمت احراز نشود، نتیجه قطعی صادر نمی‌شود.');
      if(m.orchard_666_real_profit_confirmed!=='yes')return review('سود واقعی و غیرتورمی افزایش قیمت باید عرفاً احراز شود.');
      if(m.orchard_666_source==='current_income'&&m.orchard_665_initial_khums_paid!=='yes')return review('خمس اصل باغ خریداری‌شده با درآمد بین سال و مبنای آن باید احراز شود؛ بدون آن افزایش قیمت جداگانه محاسبه نمی‌شود.');
      return e.orchardHeldForSale666({
        purpose:'sell_orchard_itself',
        original_taxable_base:m.orchard_666_purchase_cost,
        current_value:m.orchard_666_current_value,
        annual_growth_value:m.orchard_666_annual_growth_surplus,
        sale_possible:m.orchard_666_sale_possible,
        khums_paid_on_original:m.orchard_666_source==='taxed'?'yes':m.orchard_665_initial_khums_paid==='yes'?'yes':''
      });
    }
    if(mode==='barren_land_tahjir_667'){
      if(m.land_667_work_type==='none'){
        if(m.land_667_acquired==='paid'&&m.land_667_payment_source==='current_income'&&m.land_667_paid_this_year==='yes'&&m.land_667_annual_need_same_year==='no')
          return taxable(n(m.land_667_payment_amount),'طبق مسئله 667، پیش از تحجیر یا احیاء خود زمین خمس ندارد؛ اما مبلغ پرداخت‌شده از درآمد بین سال که در همان سال مؤونه نشده خمس دارد.',{issue:667});
        if(m.land_667_acquired==='free'||m.land_667_acquired==='paid')return excluded('پیش از تحجیر یا احیاء، حق مالکیت ایجاد نشده و خود زمین موات اصلی خمس ندارد؛ مبلغ پرداختی از درآمد سال باید جداگانه طبق شرایط بررسی شود.');
        return review('نحوه واگذاری زمین موات مشخص نیست.');
      }
      return e.deadLandRights667({
        land_type:'originally_dead',
        action:m.land_667_work_type==='tahjir'?'tahjir':m.land_667_work_type==='ihya'?'revival':'',
        becomes_household_use_same_year:m.land_667_annual_need_same_year,
        current_right_value:m.land_667_right_current_value,
        taxed_or_exempt_cost:m.land_667_payment_source==='taxed'||m.land_667_payment_khums_paid==='yes'?m.land_667_payment_amount:0,
        consideration_paid_from_current_income:m.land_667_payment_source==='current_income'?'yes':'no',
        consideration_amount:m.land_667_payment_amount
      });
    }
    if(mode==='deferred_service_wages_671'){
      if(m.wage_671_work_performed==='no')return excluded('طبق مسئله 671، اگر در سال قرارداد هیچ بخشی از کار انجام نشده باشد، اجرت مربوط به سال‌های بعد درآمد سال جاری نیست.');
      if(m.wage_671_work_performed!=='yes')return review('انجام یا عدم انجام بخشی از کار در سال قرارداد مشخص نیست.');
      if(!valid(m.wage_671_total_contract_wage)||!valid(m.wage_671_current_year_work_wage)||!valid(m.wage_671_current_year_unspent))return review('کل اجرت، سهم کار انجام‌شده در سال جاری و مبلغ مصرف‌نشده باید ثبت شود.');
      const total=n(m.wage_671_total_contract_wage),earned=n(m.wage_671_current_year_work_wage),unspent=n(m.wage_671_current_year_unspent);
      if(earned>total||unspent>earned)return review('سهم اجرت کار سال جاری یا مبلغ باقی‌مانده از کل اجرت بیشتر است.');
      return unspent>0?taxable(unspent,'طبق مسئله 671، فقط اجرت مربوط به کار انجام‌شده در سال جاری درآمد همین سال است؛ مبلغ باقی‌مانده پس از مؤونه خمس دارد.',{issue:671}):excluded('اجرت مربوط به کار انجام‌شده در سال جاری تا پایان سال در مؤونه مصرف شده است.');
    }
    if(mode==='multi_year_sale_rent_672_674'){
      if(m.multi_672_property_taxed!=='yes')return review('این حکم منتخب درباره محصول باغ یا ملکی است که اصل آن مخمّس یا در حکم مخمّس باشد.');
      if(m.multi_672_period==='contract_year'){
        if(!valid(m.multi_672_contract_amount)||!valid(m.multi_672_contract_year_spent)||!valid(m.multi_672_total_value_decrease))return review('کل مبلغ قرارداد، مصرف در مؤونه و افت قیمت/استهلاک کل دوره را ثبت کنید.');
        const base=n(m.multi_672_contract_amount)-n(m.multi_672_contract_year_spent)-n(m.multi_672_total_value_decrease);
        if(base<=0)return excluded('پس از کسر مؤونه و افت قیمت/استهلاک، مازاد مثبت باقی نمانده است.');
        return review('طبق مسائل 672 و 673، تمام ثمن قرارداد در سال انعقاد درآمد است؛ افت قیمت و استهلاک باید فقط یک‌بار کسر شود و دفتر قرارداد برای جلوگیری از دوباره‌شماری نیازمند تطبیق است.',{issue:m.multi_672_type==='orchard'?672:673,candidateBase:base});
      }
      if(m.multi_672_period==='later_year'){
        if(!valid(m.multi_672_yearly_decrease_release)||!valid(m.multi_672_actual_depreciation)||!valid(m.multi_672_release_spent))return review('سهم آزادشده ذخیره افت قیمت، استهلاک واقعی و مبلغ مصرف‌شده در مؤونه را ثبت کنید.');
        const income=Math.max(0,Math.min(n(m.multi_672_yearly_decrease_release),n(m.multi_672_actual_depreciation))-n(m.multi_672_release_spent));
        if(income===0)return excluded('مبلغ مربوط به استهلاک سال جاری در مؤونه مصرف شده یا با استهلاک واقعی برابر است؛ طبق مسئله 674 خمس ندارد.');
        return review('طبق مسئله 674، فقط سهم افت قیمت مربوط به همین سال که در مؤونه همان سال مصرف نشده، درآمد سال جاری است؛ تطبیق ذخیره و استهلاک واقعی لازم است.',{issue:674,candidateIncome:income});
      }
      return review('مشخص کنید محاسبه مربوط به سال انعقاد قرارداد است یا سال بعد و آزاد شدن ذخیره افت قیمت.');
    }
    if(mode==='tenant_prepaid_rent_675'){
      if(m.tenant_675_prepaid==='no')return review('این حکم ویژه پیش‌پرداخت تمام اجاره‌بهاست؛ اقساط عادی در مسیر درآمد/هزینه سالانه ثبت می‌شوند.');
      if(m.tenant_675_payment_source==='taxed')return excluded('اجاره از مال مخمّس یا در حکم مخمّس پرداخت شده و منفعت باقیمانده از درآمد سال جاری ایجاد نشده است.');
      return e.prepaidTenantRent675({
        paid_full_rent_from_current_income:m.tenant_675_payment_source==='current_income'?'yes':'',
        remaining_lease_benefit_value:m.tenant_675_remaining_benefit_value,
        prepayment_necessary_for_dignity:m.tenant_675_hardship_exception,
        remaining_lease_benefit_consumed:'no'
      });
    }
    if(['gold_currency_dealer_668','other_trade_capital_benchmark_669','inventory_valuation_670','bank_investment_676_678','stock_tax_679_683'].includes(mode))
      return review('این مورد در نوع قلم مستقل خودش ثبت شود: طلافروش/ارزفروش، سرمایه کسب با معیار طلا/ارز، یا مال‌التجاره و قیمت‌گذاری؛ از مسیر ملک استفاده نشود.');
    return review('این حالت در موتور مستقل منتخب سیستانی نگاشت نشده است؛ محاسبه قطعی متوقف شد.');
  }
  function supports(mode){return [
    'rental_house_construction_659','shroud_appreciation_660','taxed_asset_growth_661_662',
    'commercial_timber_trees_663','mixed_maturity_crops_664','orchard_for_fruit_665',
    'orchard_as_trade_asset_666','barren_land_tahjir_667','deferred_service_wages_671',
    'multi_year_sale_rent_672_674','tenant_prepaid_rent_675','gold_currency_dealer_668',
    'other_trade_capital_benchmark_669','inventory_valuation_670','bank_investment_676_678','stock_tax_679_683'
  ].includes(mode);}
  return {supports,decide};
});
