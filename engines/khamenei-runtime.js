'use strict';
(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.KhomsKhameneiRuntime=api;
})(typeof window!=='undefined'?window:null,function(){
  function calculate(y,env){
    const g=env||(typeof window!=='undefined'?window:{}),engine=g.KhomsKhameneiEngine,adapter=g.KhomsKhameneiAdapter;
    const alertFn=typeof g.alert==='function'?g.alert:function(){};
    if(!engine||!adapter)return alertFn('موتور مستقل این مرجع در فایل برنامه بارگذاری نشده است؛ محاسبه متوقف شد.');
    if(y.khameneiSourceAuditConfirmed!==true){
      const confirmFn=typeof g.confirm==='function'?g.confirm:function(){return false;};
      const accepted=confirmFn('تأیید می‌کنید همه درآمدها و هزینه‌های این سال را ثبت کرده‌اید و هیچ بدهی، سرمایه، طلب، صندوق، لوازم یا مال ویژه‌ای که هنوز در موتور مستقل پشتیبانی نمی‌شود در این پرونده وجود ندارد؟ موارد ثبت‌شده خارج از دامنه محاسبه را متوقف می‌کنند.');
      if(!accepted)return false;
      y.khameneiSourceAuditConfirmed=true;
      if(typeof g.save!=='function'||!g.save()){y.khameneiSourceAuditConfirmed=false;return alertFn('ثبت تأیید بررسی اطلاعات انجام نشد؛ محاسبه متوقف شد.');}
    }
    const now=typeof g.now==='function'?g.now():new (g.Date||Date)();
    const todayISO=g.todayISO||now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    const built=adapter.buildKhameneiPeriods(y,Array.isArray(y.items)?y.items:[],{
      engine,todayISO,
      anniversary:(iso,calendar)=>g.khomsCalendarAnniversary(iso,calendar),
      parseDate:(value,calendar)=>g.khomsParseCalendarDate(value,calendar)
    });
    if(built.status!=='ready')return alertFn(built.message||'اطلاعات پرونده برای محاسبه مستقل این مرجع کامل نیست؛ نتیجه قطعی صادر نشد.');
    let annualIncome=0,eligibleExpenses=0,debtDeductions=0,annualBase=0,totalKhums=0;
    const money=typeof g.money==='function'?g.money:n=>String(n),lines=[];
    for(const period of built.periods){
      const result=engine.calculateKhamenei(period.input);
      if(result.status!=='calculated')return alertFn(result.message||result.note||'یکی از دوره‌های درآمدی نیازمند بررسی است؛ محاسبه قطعی متوقف شد.');
      annualIncome+=result.annualIncome||0;eligibleExpenses+=result.eligibleExpenses||0;debtDeductions+=result.debtDeductions||0;annualBase+=result.annualBase||0;totalKhums+=result.khums||0;
      lines.push({text:'دوره درآمدی '+period.startDate+' تا '+period.endDate+'؛ جمع درآمد '+money(result.annualIncome||0)+'، هزینه پذیرفته‌شده '+money(result.eligibleExpenses||0)+'، پایه محاسبه '+money(result.annualBase||0),rule:{id:'khamenei-income-period',engine:'khamenei',title:'محاسبه مستقل درآمد سالانه طبق احکام خمس آیت‌الله خامنه‌ای',issue:'۲۲۸ تا ۲۳۰',source:'https://www.leader.ir/fa/book/215/احکام-خمس'}});
    }
    const previousResult=y.result,previousStatus=y.status;
    y.result={status:'calculated',marja:y.marja,marjaId:'khamenei',base:annualBase,annualBase,annualIncome,eligibleExpenses,debtDeductions,annualKhoms:totalKhums,khums:totalKhums,specialBase:0,specialKhoms:0,khoms:totalKhums,rate:0.2,lines,specialLines:[],excluded:[],warnings:[],ruleVersion:'Khamenei-independent-2.38.178',sourceBook:'پایگاه رسمی دفتر رهبری، کتاب احکام خمس، پرسش‌های ۲۲۸ تا ۲۳۰',calculatedAt:now.toISOString(),inputSnapshot:{items:JSON.parse(JSON.stringify(y.items||[]))},audit:{items:(y.items||[]).length,activeLines:lines.length,specialLines:0,excludedItems:0,unresolvedReviewCount:0,unresolvedReviews:[],paymentBlocked:false,preliminaryIncomePeriod:false,calculationMode:'khamenei_independent_income_periods',sourceAuditComplete:true,unsupportedItemCount:0,periods:built.periods.map(p=>({startDate:p.startDate,endDate:p.endDate,incomeIds:p.incomeIds,expenseIds:p.expenseIds}))}};
    y.status='محاسبه مستقل درآمد سالانه انجام شد؛ اقلام خارج از دامنه این نسخه در این نتیجه وجود ندارند.';
    if(typeof g.save!=='function'||!g.save()){y.result=previousResult;y.status=previousStatus;return alertFn('ذخیره نتیجه انجام نشد؛ اطلاعات قبلی حفظ شد.');}
    if(typeof g.app==='function')g.app();
    return true;
  }
  return {calculate};
});
