'use strict';

// Independent, selected Imam Khomeini rules from official Imam Khomeini Institute sources.
// This is an isolated tranche, not a complete or production-enabled marja engine.
const review=(code,message)=>({status:'review',code,message,base:null,khums:null});
const excluded=(code,message)=>({status:'excluded',code,base:0,khums:0,message});
const taxable=(code,base,message)=>Number.isFinite(base)&&base>=0
 ? (base===0?excluded(code,message):{status:'taxable',code,base,khums:base*0.2,message})
 : review('invalid_amount','مبلغ معتبر نیست.');
const money=v=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
const year=v=>Number.isInteger(v)&&v>=1300&&v<=2500;

function durableAssetLeavesHouseholdUse(m={}){
 if(m.fundedByCurrentIncome!==true)return review('asset_funding','منشأ خرید دارایی باید درآمد همان سال باشد تا این قاعده اعمال شود.');
 if(!year(m.acquisitionYear)||!year(m.exitYear))return review('asset_years','سال خرید و سال خروج از مؤونه باید معتبر باشد.');
 if(m.exitYear<m.acquisitionYear)return review('asset_year_order','سال خروج نمی‌تواند پیش از سال خرید باشد.');
 if(m.replacedByAnotherMouna===true)return excluded('mouna_replacement','تبدیل یک مؤونه به مؤونه دیگر، به‌خودی‌خود موجب خمس نیست.');
 if(m.replacedByAnotherMouna!==false)return review('replacement_status','مشخص کنید دارایی با مؤونه دیگری جایگزین شده است یا خیر.');
 if(m.exitYear===m.acquisitionYear)return excluded('same_year_exit','اگر وسیله در همان سال درآمد از مؤونه خارج شود، طبق پاسخ رسمی خمس ندارد.');
 if(m.exitYear>m.acquisitionYear){
  const spent=money(m.amountSpentFromIncome);
  if(spent===null)return review('spent_amount','مقدار هزینه‌شده از درآمد برای تهیه وسیله ثبت نشده است.');
  return taxable('later_year_exit',spent,'پس از خروج وسیله از مؤونه در سالی غیر از سال تحصیل درآمد، خمس مقدار هزینه‌شده طبق پاسخ رسمی بررسی می‌شود.');
 }
 return review('asset_exit_unknown','وضعیت خروج دارایی از مؤونه روشن نیست.');
}

function legitimateGoodwill(m={}){
 if(m.legitimate!==true)return review('goodwill_legitimacy','مشروعیت اصل حق سرقفلی باید احراز شود.');
 if(m.owned===true&&m.khumsAlreadyPaid===true)return excluded('goodwill_paid','خمس این حق قبلاً پرداخت شده است.');
 if(m.owned!==true||typeof m.khumsAlreadyPaid!=='boolean')return review('goodwill_ownership','مالکیت حق و سابقه پرداخت خمس مشخص نیست.');
 return review('goodwill_valuation_basis','اصل تعلق خمس به سرقفلی مشروع در پاسخ رسمی ذکر شده، اما مبنای دقیق ارزش‌گذاری این پرونده باید با متن کامل منبع و زمان تحصیل تطبیق داده شود.');
}

module.exports={durableAssetLeavesHouseholdUse,legitimateGoodwill};
