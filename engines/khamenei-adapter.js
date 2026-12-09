'use strict';
(function(root,factory){
  const api=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.KhomsKhameneiAdapter=api;
})(typeof window!=='undefined'?window:null,function(){
  function review(code,message,details){return {status:'review',code,message,details:details||[]};}
  function isoValid(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const [y,m,d]=v.split('-').map(Number),dt=new Date(Date.UTC(y,m-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;}
  // Empty values must not be coerced to zero by Number().
  function validAmount(value){if(value===null||value===undefined||(typeof value==='string'&&value.trim()===''))return false;const n=typeof value==='number'?value:Number(value);return Number.isFinite(n)&&n>=0;}
  function buildKhameneiPeriods(year,items,helpers){
    if(!year||!Array.isArray(items)||!helpers||typeof helpers.anniversary!=='function'||typeof helpers.parseDate!=='function'||!isoValid(helpers.todayISO))return review('adapter_context','اطلاعات سال، تاریخ امروز یا ابزار تقویم برای بررسی این پرونده کامل نیست.');
    if(year.khameneiSourceAuditConfirmed!==true)return review('source_audit_confirmation','پیش از محاسبه باید تأیید شود که همه درآمدها و هزینه‌های این دوره ثبت شده و هیچ بدهی، سرمایه، طلب یا مال ویژه خارج از دفترهای پشتیبانی‌شده در پرونده وجود ندارد.');
    const incomes=items.filter(x=>x&&x.type==='income');
    const expenses=items.filter(x=>x&&(x.type==='expense'||x.type==='business_expense'));
    const unsupported=items.filter(x=>!x||!['income','expense','business_expense'].includes(x.type));
    if(unsupported.length)return review('unsupported_items','این نسخه هنوز همه انواع دارایی، بدهی، مطالبات و اقلام ویژه را به قواعد مستقل این مرجع متصل نکرده است؛ محاسبه قطعی متوقف شد.',unsupported.map(x=>({id:x&&x.id,type:x&&x.type})));
    if(!incomes.length)return review('no_income','برای این دوره درآمدی ثبت نشده است.');
    if(incomes.some(x=>!isoValid(x.incomeOwnedDateISO)||!validAmount(x.amount)))return review('income_data','مبلغ یا تاریخ مالکیت یکی از درآمدها معتبر نیست؛ مبلغ خالی را نمی‌توان صفر فرض کرد.');
    const patterns=[...new Set(incomes.map(x=>x.khameneiIncomePattern||''))];
    if(patterns.length!==1||!patterns[0])return review('income_pattern_missing','مبنای آغاز سال برای همه درآمدها باید مشخص و یکسان باشد؛ درآمدهای با مبنای متفاوت باید جداگانه بررسی شوند.');
    const pattern=patterns[0],calendar=year.calendar||'شمسی';
    if(incomes.some(x=>(pattern==='occasional_income')!==(x.incomeKind==='occasional')))return review('income_pattern_mismatch','نوع درآمد اتفاقی یا کسبی با مبنای انتخاب‌شده سازگار نیست.');
    if(year.fiscalProfile==='multiple_businesses')return review('multiple_businesses','محاسبه چند کسب یا چند دفتر درآمدی هنوز در این اتصال پشتیبانی نشده است.');
    if(year.fiscalProfile!=='employed')return review('fiscal_profile_mismatch','برای این مسیر محدود، پرونده باید با وضعیت درآمد منظم و یک شغل ثبت شده باشد.');
    if(!['daily_business','periodic_income'].includes(pattern))return review('income_pattern_unclassified','کشاورزی، چک و درآمد اتفاقی تا زمانی که نوع دقیق منبع و قواعد ویژه آن به‌طور مستقل نگاشت نشود، وارد محاسبه سالانه نمی‌شوند.');
    const dates=incomes.map(x=>x.incomeOwnedDateISO).sort();
    let fiscal;
    if(pattern==='daily_business')fiscal={pattern,workStartDate:year.startISO};
    else if(pattern==='periodic_income')fiscal={pattern,firstReceiptDate:dates[0]};
    else return review('income_pattern_unsupported','این مبنای درآمد هنوز در موتور مستقل این مرجع پشتیبانی نشده است.');
    const resolver=helpers.engine&&helpers.engine.khameneiFiscalPeriod;
    if(typeof resolver!=='function')return review('engine_missing','حل‌کننده مبدأ سال خمسی موتور مستقل در دسترس نیست.');
    const resolved=resolver(fiscal);
    if(resolved.status!=='resolved')return review(resolved.code||'fiscal_start',resolved.message||'مبدأ سال خمسی قابل تعیین نیست.');
    const start=resolved.startDate,ann=helpers.anniversary(start,calendar);
    if(!ann||ann.ok!==true||!isoValid(ann.iso))return review('anniversary_unresolved','پایان سال در تقویم انتخابی قابل تعیین نیست؛ بررسی تقویمی لازم است.',[{startDate:start}]);
    if(helpers.todayISO<=ann.iso)return review('period_not_matured','سال مربوط هنوز به پایان نرسیده است؛ محاسبه خمس تا پس از پایان دوره متوقف می‌ماند.',[{startDate:start,endDate:ann.iso}]);
    if(incomes.some(x=>x.incomeOwnedDateISO<start||x.incomeOwnedDateISO>=ann.iso||x.incomeOwnedDateISO>helpers.todayISO))return review('income_outside_period','یکی از درآمدها بیرون از سال خمسی مربوط قرار گرفته است.');
    const eligibleExpenses=[];
    for(const item of expenses){
      const m=item.meta||{},category=m.expense_category;
      if(!['business_cost','annual_consumable'].includes(category)||m.expense_funding_source!=='current_income'||m.expense_use_status!=='yes'||m.expense_lawful!=='yes'||m.expense_within_shan!=='yes')return review('expense_qualification','هزینه فقط وقتی وارد محاسبه می‌شود که مصرفی یا هزینه مستقیم کسب، از درآمد همین دوره، مصرف‌شده، مشروع و در حد شأن باشد.',[{id:item.id,category:category||''}]);
      const parsed=helpers.parseDate(m.expense_date,calendar);
      if(!parsed||parsed.ok!==true||!isoValid(parsed.iso))return review('expense_date','تاریخ هزینه در تقویم انتخابی معتبر نیست.',[{id:item.id}]);
      if(item.linkedIncomeId&&!incomes.some(i=>i.id===item.linkedIncomeId))return review('expense_income_link','درآمد متصل به هزینه در این پرونده پیدا نشد.',[{id:item.id}]);
      if(parsed.iso<start||parsed.iso>=ann.iso||parsed.iso>helpers.todayISO)return review('expense_outside_period','تاریخ هزینه بیرون از دوره درآمدی مربوط است.',[{id:item.id,date:parsed.iso}]);
      if(!validAmount(item.amount))return review('expense_amount','مبلغ هزینه خالی یا نامعتبر است؛ محاسبه متوقف شد.',[{id:item.id}]);
      eligibleExpenses.push({id:item.id,amount:Number(item.amount),eligible:true,periodValid:true});
    }
    const input={sourceAuditComplete:true,unsupportedItemCount:0,debts:[],capitalAssets:[],receivables:[],familyFunds:[],householdGoods:[],agriculturalProducts:[],specialItems:[],corporateEntities:[],incomes:incomes.map(x=>({amount:Number(x.amount),periodValid:true})),expenses:eligibleExpenses};
    return {status:'ready',pattern,periods:[{startDate:start,endDate:ann.iso,incomeIds:incomes.map(x=>x.id),expenseIds:expenses.map(x=>x.id),input}],audit:{sourceAuditComplete:true,unsupportedItemCount:0,reviewedItems:items.length,periodCount:1}};
  }
  return {buildKhameneiPeriods};
});
