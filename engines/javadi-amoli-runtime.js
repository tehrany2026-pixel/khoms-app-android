'use strict';
(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.KhomsJavadiAmoliRuntime=api;
})(typeof window!=='undefined'?window:null,function(){
  function review(message,env){(env.alert||function(){ })(message);return false;}
  function validISO(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const [y,m,d]=v.split('-').map(Number),dt=new Date(Date.UTC(y,m-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;}
  function calculate(year,env){
    const g=env||(typeof window!=='undefined'?window:{}),engine=g.KhomsJavadiAmoliEngine;
    if(!year||!engine||typeof engine.annualSurplus!=='function')return review('موتور مستقل جوادی آملی بارگذاری نشده است؛ محاسبه متوقف شد.',g);
    if(!Array.isArray(year.items))return review('فهرست اقلام مالی این سال معتبر نیست.',g);
    if(year.fiscalProfile!=='employed')return review('این نسخه محدود فقط سال شغلی با یک مبدأ مشخص را پشتیبانی می‌کند؛ وضعیت غیرشاغل یا چند کسب نیازمند تکمیل موتور است.',g);
    const calendar=year.calendar||'شمسی';let start=year.startISO;
    if(!validISO(start)&&year.start&&typeof g.khomsParseCalendarDate==='function'){const parsed=g.khomsParseCalendarDate(year.start,calendar);if(parsed&&parsed.ok)start=parsed.iso;}
    if(!validISO(start)||typeof g.khomsCalendarAnniversary!=='function')return review('تاریخ شروع و ابزار محاسبه سالگرد سال خمسی معتبر نیست.',g);
    const end=g.khomsCalendarAnniversary(start,calendar);
    if(!end||end.ok!==true||!validISO(end.iso))return review('پایان سال در تقویم انتخابی قابل تعیین نیست؛ بررسی تقویمی لازم است.',g);
    const now=typeof g.now==='function'?g.now():new Date();
    const todayISO=g.todayISO||[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    if(!validISO(todayISO)||todayISO<=end.iso)return review('سال خمسی انتخاب‌شده هنوز به پایان نرسیده است؛ نتیجه قطعی صادر نمی‌شود.',g);
    const unsupported=year.items.filter(x=>!x||!['income','expense','business_expense'].includes(x.type));
    if(unsupported.length)return review('این موتور محدود هنوز بدهی، سرمایه، طلب، دارایی، هدیه، ارث و اقلام ویژه را پوشش نمی‌دهد؛ هیچ مبلغی از آن‌ها حذف یا صفر فرض نشد.',g);
    const incomes=[],expenses=[];
    for(const item of year.items){
      const m=item.meta||{};
      if(item.type==='income'){
        if(item.incomeKind!=='business')return review('درآمد اتفاقی یا درآمد با نوع نامشخص هنوز در این اتصال محدود پوشش داده نشده است.',g);
        if(!validISO(item.incomeOwnedDateISO)||item.incomeOwnedDateISO<start||item.incomeOwnedDateISO>=end.iso||item.incomeOwnedDateISO>todayISO)return review('تاریخ مالکیت یکی از درآمدها خارج از سال شغلی یا نامعتبر است.',g);
        if(item.amount===null||item.amount===undefined||item.amount===''||!Number.isFinite(Number(item.amount))||Number(item.amount)<0)return review('مبلغ یکی از درآمدها خالی یا نامعتبر است.',g);
        incomes.push({kind:'business',amount:Number(item.amount),date:item.incomeOwnedDateISO});
      }else{
        const kind=m.expense_category==='business_cost'?'business':m.expense_category==='annual_consumable'?'living':'';
        if(!kind)return review('فقط هزینه مستقیم کسب و هزینه مصرفی زندگی در این نسخه پشتیبانی می‌شود؛ دارایی بادوام و سایر هزینه‌ها نیازمند بررسی‌اند.',g);
        if(m.expense_funding_source!=='current_income'||m.expense_use_status!=='yes'||m.expense_lawful!=='yes'||m.expense_within_shan!=='yes')return review('هزینه فقط با احراز پرداخت از درآمد همین سال، مصرف‌شدن، مشروع‌بودن و تناسب با شأن قابل کسر است.',g);
        if(typeof g.khomsParseCalendarDate!=='function')return review('ابزار تبدیل تاریخ هزینه در دسترس نیست.',g);
        const parsed=g.khomsParseCalendarDate(m.expense_date,calendar);
        if(!parsed||parsed.ok!==true||!validISO(parsed.iso)||parsed.iso<start||parsed.iso>=end.iso||parsed.iso>todayISO)return review('تاریخ یکی از هزینه‌ها نامعتبر یا خارج از سال خمسی است.',g);
        if(item.amount===null||item.amount===undefined||item.amount===''||!Number.isFinite(Number(item.amount))||Number(item.amount)<0)return review('مبلغ یکی از هزینه‌ها خالی یا نامعتبر است.',g);
        expenses.push({kind,amount:Number(item.amount),date:parsed.iso,necessary:true,withinShan:true,paidFromCurrentYearIncome:true,consumed:true});
      }
    }
    if(!incomes.length)return review('برای محاسبه این سال، درآمد شغلیِ ثبت‌شده و قابل احراز وجود ندارد.',g);
    if(year.javadiSourceAuditConfirmed!==true){
      const confirmFn=typeof g.confirm==='function'?g.confirm:function(){return false;};
      if(!confirmFn('این موتور فعلاً فقط درآمد شغلی و هزینه مصرف‌شده زندگی/کسب را طبق استفتائات رسمیِ ممیزی‌شده بررسی می‌کند. تأیید می‌کنید همه درآمدها ثبت شده و هیچ بدهی، دارایی، طلب، هدیه، ارث یا قلم ویژه دیگری در این پرونده وجود ندارد؟ توجه: قاعده دقیق تعیین مبدأ سال برای همه انواع حقوق و کسب هنوز به‌طور کامل ممیزی نشده است؛ نتیجه فعلاً مقدماتی است و برای پرداخت نهایی قابل استفاده نیست.'))return false;
      year.javadiSourceAuditConfirmed=true;
      if(typeof g.save!=='function'||!g.save()){year.javadiSourceAuditConfirmed=false;return review('ذخیره تأیید بررسی اطلاعات انجام نشد؛ محاسبه متوقف شد.',g);}
    }
    const result=engine.annualSurplus({yearStart:start,yearEnd:end.iso,incomes,expenses,debts:[]});
    if(!result||result.status==='review')return review(result&&result.message||'اطلاعات برای محاسبه مستقل کافی نیست.',g);
    const previousResult=year.result,previousStatus=year.status,money=typeof g.money==='function'?g.money:n=>String(n);
    const lines=[
      {text:'جمع درآمد شغلی ثبت‌شده: '+money(result.incomeTotal),value:result.incomeTotal,rule:{title:'درآمد سالانه',issue:'استفتاء ۴۲۷۰۲۲',source:'https://javadi.esra.ir/fa/-/categories/384791'}},
      {text:'هزینه‌های واجد شرایط و مصرف‌شده: '+money(result.expenseTotal),value:-result.expenseTotal,rule:{title:'هزینه‌های زندگی و کسب',issue:'استفتاء ۴۲۷۰۲۲',source:'https://javadi.esra.ir/fa/-/categories/384791'}}
    ];
    year.result={status:'calculated',marja:year.marja,marjaId:'javadi',base:result.base,annualBase:result.base,annualIncome:result.incomeTotal,eligibleExpenses:result.expenseTotal,debtDeductions:0,annualKhoms:result.khums,khums:result.khums,rate:0.2,lines,specialLines:[],excluded:[],warnings:['این نتیجه مقدماتی است: فقط درآمد شغلی و هزینه‌های واجد شرایط را پوشش می‌دهد. قاعده دقیق تعیین مبدأ سال برای همه انواع حقوق و کسب هنوز کامل ممیزی نشده و تا تکمیل آن پرداخت نهایی مجاز نیست.','بدهی‌ها، سرمایه، طلب، هدیه، ارث و اقلام ویژه در این موتور پوشش داده نشده‌اند.'],ruleVersion:'Javadi-Amoli-limited-2.38.179',sourceBook:'آرشیو رسمی استفتائات خمس دفتر آیت‌الله جوادی آملی؛ پرسش‌های ۴۲۷۰۲۲ و ۴۲۶۹۷۴',calculatedAt:now.toISOString(),inputSnapshot:{items:JSON.parse(JSON.stringify(year.items))},audit:{items:year.items.length,activeLines:lines.length,specialLines:0,excludedItems:0,unresolvedReviewCount:1,unresolvedReviews:[{code:'javadi_fiscal_start_audit',message:'قاعده آغاز سال خمسی برای همه انواع درآمد و کسب هنوز از منبع رسمی به‌طور کامل ممیزی نشده است.'}],paymentBlocked:true,preliminaryIncomePeriod:true,sourceAuditComplete:false,scopeComplete:true,fullMarjaCoverage:false,calculationMode:'javadi_amoli_limited_annual_surplus',supportedItemTypes:['income','expense','business_expense']}};
    year.status='محاسبه مقدماتی محدود جوادی آملی؛ تا تکمیل ممیزی مبدأ سال، پرداخت نهایی مسدود است.';
    if(typeof g.save!=='function'||!g.save()){year.result=previousResult;year.status=previousStatus;return review('ذخیره نتیجه انجام نشد؛ نتیجه قبلی حفظ شد.',g);}
    if(typeof g.app==='function')g.app();return true;
  }
  return {calculate};
});