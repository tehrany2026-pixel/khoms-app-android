const fs=require('node:fs');
const path=require('node:path');
const root=process.cwd();
function edit(file,fn){const p=path.join(root,file);const before=fs.readFileSync(p,'utf8');const after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
  const ledgerStart=html.indexOf('function khomsBuildIncomeLedger(y, items) {');
  const ledgerEnd=html.indexOf('\nfunction khomsAuditPriorYearLinks',ledgerStart);
  if(ledgerStart<0||ledgerEnd<0)throw new Error('Income ledger boundaries not found');
  const ledger=String.raw`function khomsBuildIncomeLedger(y, items) {
  var profile=(y&&y.fiscalProfile)||'unknown', calendar=(y&&y.calendar)||'شمسی', all=Array.isArray(items)?items:[];
  var incomes=all.filter(function(x){return x&&x.type==='income';}), allExpenses=all.filter(function(x){return x&&(x.type==='expense'||x.type==='business_expense');}), expenses=allExpenses.filter(function(x){var m=x.meta||{};return !(m.expense_funding_source==='taxed_money'&&m.expense_category!=='business_depreciation');});
  var groups=[], periods=[], unresolved=[], expenseAudits=[], taxableBase=0, deductionTotal=0, linkedIds={};
  function day(iso){var m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;var t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return Number.isFinite(t)?Math.floor(t/86400000):null;}
  function current(){var d=new Date();return {day:Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)/86400000),minutes:d.getHours()*60+d.getMinutes()};}
  function isMatured(dueISO,time,exactTimeRequired){var now=current(),dd=day(dueISO);if(dd===null)return false;if(now.day>dd)return true;if(now.day<dd)return false;var tm=String(time||'').match(/^(\d{2}):(\d{2})$/);if(tm)return now.minutes>=Number(tm[1])*60+Number(tm[2]);return !exactTimeRequired;}
  function addUnresolved(item,reason){unresolved.push({itemId:item&&item.id||'',reason:reason});}
  function periodForIncome(it,startISO,dueISO,key,label,exactTimeRequired){
    var start=day(startISO),due=day(dueISO),owned=day(it.incomeOwnedDateISO);
    if(start===null||due===null||owned===null){addUnresolved(it,'تاریخ شروع، تاریخ مالکیت یا پایان دوره معتبر نیست؛ درآمد وارد محاسبه قطعی نمی‌شود.');return null;}
    if(owned<start||owned>=due){addUnresolved(it,'تاریخ مالکیت این درآمد خارج از دوره خمسی انتخاب‌شده است؛ سال مربوط را اصلاح یا برای دوره دیگر ثبت کنید.');return null;}
    if(owned>current().day){addUnresolved(it,'تاریخ مالکیت درآمد در آینده ثبت شده است.');return null;}
    return {key:key,label:label,startISO:startISO,dueISO:dueISO,startDay:start,dueDay:due,incomeItems:[it],incomeTotal:Math.max(0,Number(it.amount)||0),expenseItems:[],expenseTotal:0,deductionTotal:0,remaining:0,matured:isMatured(dueISO,exactTimeRequired?timeForYear():it.incomeOwnedTime,exactTimeRequired),exactTimeRequired:!!exactTimeRequired};
  }
  function timeForYear(){return y&&y.workStartTime||'';}
  if(profile==='multiple_businesses'&&incomes.length){
    addUnresolved(null,'پرونده چند شغل است؛ استقلال یا ادغام سال‌های کسب باید مطابق مسئله ۵۶۵ و اطلاعات حسابداری هر رشته تعیین شود. تا تکمیل آن محاسبه درآمد قطعی نمی‌شود.');
  } else if(profile==='employed'&&incomes.length){
    if(!y.startISO||!y.workStartTime){addUnresolved(null,'برای فرد شاغل، تاریخ و ساعت واقعی شروع کسب‌وکار لازم است (مسائل ۵۶۳ و ۵۷۱).');}
    else {
      var anniversary=khomsCalendarAnniversary(y.startISO,calendar);
      if(!anniversary.ok)addUnresolved(null,'پایان سال شغلی قابل تعیین نیست: '+anniversary.reason);
      else {
        var startDay=day(y.startISO),dueDay=day(anniversary.iso),period={key:'work_year',label:'سال شغلی پرونده',startISO:y.startISO,dueISO:anniversary.iso,startDay:startDay,dueDay:dueDay,incomeItems:[],incomeTotal:0,expenseItems:[],expenseTotal:0,deductionTotal:0,remaining:0,matured:isMatured(anniversary.iso,y.workStartTime,true),exactTimeRequired:true};
        incomes.forEach(function(it){var owned=day(it.incomeOwnedDateISO);if(owned===null){addUnresolved(it,'تاریخ مالکیت درآمد معتبر نیست؛ تاریخ را با تقویم همین سال تکمیل کنید.');return;}if(owned<startDay||owned>=dueDay){addUnresolved(it,'درآمد در بازه سال شغلی ثبت‌شده نیست؛ آن را به سال خمسی درست منتقل کنید.');return;}if(owned>current().day){addUnresolved(it,'تاریخ مالکیت درآمد در آینده ثبت شده است.');return;}period.incomeItems.push(it);period.incomeTotal+=Math.max(0,Number(it.amount)||0);});
        periods.push(period);
      }
    }
  } else if(profile==='non_employed'&&incomes.length){
    incomes.forEach(function(it){
      if(it.incomeKind==='business'){addUnresolved(it,'درآمد کسبی در پرونده غیرشاغل ثبت شده؛ وضعیت شغلی باید اصلاح شود (مسئله ۵۷۳).');return;}
      if(!it.incomeOwnedDateISO){addUnresolved(it,'تاریخ مالکیت این درآمد ثبت نشده است.');return;}
      var ann=khomsCalendarAnniversary(it.incomeOwnedDateISO,calendar);if(!ann.ok){addUnresolved(it,'پایان دوره این درآمد قابل تعیین نیست: '+ann.reason);return;}
      var p0=periodForIncome(it,it.incomeOwnedDateISO,ann.iso,'income:'+it.id,'دوره مستقل درآمد: '+(it.note||it.id),false);if(p0)periods.push(p0);
    });
  } else if(incomes.length){addUnresolved(null,'وضعیت شاغل یا غیرشاغل تعیین نشده است؛ بدون آن دوره خمس درآمد قابل محاسبه نیست.');}
  expenses.forEach(function(ex){
    var target=incomes.find(function(inc){return inc.id===ex.linkedIncomeId;});
    if(!target){addUnresolved(ex,'هزینه باید به درآمد مشخصی متصل شود؛ بدون ارتباط درآمد/هزینه هیچ کسر خودکاری انجام نمی‌شود.');return;}
    var period=periods.find(function(pr){return pr.incomeItems.some(function(inc){return inc.id===target.id;});});
    if(!period){addUnresolved(ex,'درآمد متصل به این هزینه هنوز به دوره خمسی معتبر تخصیص نیافته است.');return;}
    var rawDate=ex.meta&&ex.meta.expense_date||'',parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;
    if(expenseDay===null){addUnresolved(ex,'تاریخ هزینه معتبر نیست یا ثبت نشده؛ تاریخ را با تقویم سال وارد کنید.');return;}
    if(expenseDay<period.startDay||expenseDay>=period.dueDay){addUnresolved(ex,'تاریخ هزینه خارج از دوره خمسی درآمد متصل است؛ هزینه از این دوره کسر نمی‌شود.');return;}
    if(profile==='non_employed'&&expenseDay<day(target.incomeOwnedDateISO)){addUnresolved(ex,'برای درآمد مستقل غیرشاغل، هزینه پیش از مالکیت درآمد متصل ثبت شده؛ ارتباط آن نیازمند بررسی است.');return;}
    if(expenseDay>current().day){addUnresolved(ex,'تاریخ هزینه در آینده ثبت شده است.');return;}
    var audit=khomsAuditExpenseRule(ex);expenseAudits.push(audit);
    if(!audit.deductionApplied||!(Number(audit.deductionAmount)>0)){addUnresolved(ex,audit.reason+' هزینه از پایه درآمد کسر نشد.');return;}
    period.expenseItems.push(ex);period.expenseTotal+=Math.max(0,Number(ex.amount)||0);period.deductionTotal+=Number(audit.deductionAmount)||0;linkedIds[ex.id]=true;
  });
  expenses.forEach(function(ex){if(!linkedIds[ex.id]&&!unresolved.some(function(u){return u.itemId===ex.id;}))addUnresolved(ex,'این هزینه در دفتر هیچ دوره درآمدی ثبت نشده است.');});
  if(incomes.length){all.forEach(function(it){if(!it||it.type==='income'||it.type==='expense'||it.type==='business_expense')return;var d=decisionFor(it.type,it.meta||{});if(d&&d.status==='taxable')addUnresolved(it,'هم‌زمان با ثبت درآمد، مال یا دارایی مشمول خمس نیز ثبت شده است؛ منشأ تأمین و ارتباط آن با درآمد باید تطبیق داده شود تا از شمارش دوباره یا حذف مال جلوگیری شود.');});}
  periods.forEach(function(pr){
    pr.remaining=Math.max(0,pr.incomeTotal-pr.deductionTotal);
    if(pr.deductionTotal>pr.incomeTotal){addUnresolved(null,'مجموع هزینه‌های تأییدشده از درآمد همان دوره بیشتر است؛ مازاد هزینه به دوره دیگر منتقل نمی‌شود.');pr.remaining=0;}
    if(pr.matured){taxableBase+=pr.remaining;deductionTotal+=pr.deductionTotal;}
    var group={key:pr.key,label:pr.label,incomeCount:pr.incomeItems.length,incomeTotal:pr.incomeTotal,itemIds:pr.incomeItems.map(function(x){return x.id;}),expenseCount:pr.expenseItems.length,expenseTotal:pr.expenseTotal,expenseItemIds:pr.expenseItems.map(function(x){return x.id;}),deductionApplied:pr.deductionTotal,remaining:pr.remaining,matured:pr.matured,reviewRequired:!pr.matured};groups.push(group);
  });
  var calendarCaveat=calendar==='قمری'&&incomes.length?'تاریخ‌های قمری بر اساس تقویم انتخاب‌شده محاسبه شده‌اند؛ در صورت اختلاف رؤیت هلال با تقویم محلی، تاریخ‌های ثبت‌شده را با تقویم مورد عمل خود تطبیق دهید.':'';
  return {profile:profile,calendarCaveat:calendarCaveat,groups:groups,periods:periods,expenseAudits:expenseAudits,incomeCount:incomes.length,expenseCount:expenses.length,linkedExpenseCount:Object.keys(linkedIds).length,unresolved:unresolved,taxableBase:taxableBase,deductionTotal:deductionTotal,informationalOnly:false,calculationApplied:true,complete:unresolved.length===0,source:'https://www.sistani.org/persian/book/26576/6001/; https://www.sistani.org/persian/book/26576/6006/; https://www.sistani.org/persian/book/26576/6007/; https://www.sistani.org/persian/book/26576/6008/; https://www.sistani.org/persian/book/26576/6159/; https://www.sistani.org/persian/book/26576/6160/'};
}`;
  html=html.slice(0,ledgerStart)+ledger+html.slice(ledgerEnd);
  const returnMarker="  return {itemId:item&&item.id||'',status:status,reason:reason,missing:missing,checks:checks,source:'https://www.sistani.org/persian/book/26576/6159/; https://www.sistani.org/persian/book/26576/6160/; https://www.sistani.org/persian/book/26576/6161/; https://www.sistani.org/persian/book/26576/6162/; https://www.sistani.org/persian/book/26576/6164/; https://www.sistani.org/persian/book/26576/6166/',issues:issues,deductionApplied:false};";
  const returnReplacement=String.raw`  var deductionApplied=false,deductionAmount=0;
  if(funding==='current_income'&&lawful==='yes'&&shan==='yes'&&m.expense_date){
    if(category==='business_cost'&&used==='yes'&&m.expense_residual_asset==='no'&&!m.expense_capital_nature){deductionApplied=true;deductionAmount=Math.max(0,Number(item&&item.amount)||0);status='deductible';reason='هزینه مستقیم کسب، مصرف‌شده و بدون مال/منفعت باقی‌مانده ثبت شده است؛ طبق مسئله ۵۹۷ در همان دوره قابل کسر است.';issues='۵۹۷';}
    else if(category==='business_cost'&&used==='yes'&&m.expense_capital_nature==='routine_repair'&&m.expense_existing_asset_name&&m.expense_existing_asset_continues==='yes'&&m.expense_capacity_added==='no'&&m.expense_useful_life_extended==='no'){deductionApplied=true;deductionAmount=Math.max(0,Number(item&&item.amount)||0);status='deductible';reason='تعمیر عادی ابزار موجود، بدون افزایش ظرفیت یا عمر مفید و با ادامه استفاده ثبت شده است؛ طبق مسئله ۵۹۷ در حد هزینه مصرف‌شده قابل کسر است.';issues='۵۹۷';}
    else if(category==='annual_consumable'&&used==='yes'&&(m.expense_remaining_value==='no'||(m.expense_remaining_value==='yes'&&m.expense_minimum_pack==='yes'))){deductionApplied=true;deductionAmount=Math.max(0,Number(item&&item.amount)||0);status='deductible';reason='هزینه مصرفی از درآمد همین دوره پرداخت و تا پایان سال مصرف شده یا باقیمانده آن طبق مسئله ۶۰۳ خمس ندارد؛ مبلغ در همان دوره قابل کسر است.';issues='۵۹۸ و ۶۰۳';}
    else if(category==='annual_durable'&&(used==='yes'||used==='durable')){deductionApplied=true;deductionAmount=Math.max(0,Number(item&&item.amount)||0);status='deductible';reason='وسیله بادوام مورد نیاز و در حد شأن، از درآمد همین دوره تهیه و تا پایان سال مورد استفاده قرار گرفته است؛ مطابق مسئله ۵۹۸ مؤونه محسوب می‌شود.';issues='۵۹۸ تا ۶۰۱';}
    else if(category==='annual_durable'&&used==='no'&&!!m.expense_pre_need_customary&&!!m.expense_future_haraj&&(m.expense_pre_need_customary==='yes'||m.expense_future_haraj==='yes')){deductionApplied=true;deductionAmount=Math.max(0,Number(item&&item.amount)||0);status='deductible';reason='یکی از دو استثنای مسئله ۶۰۵ درباره تهیه زودهنگام متعارف یا حرج/عدم امکان تهیه در وقت نیاز اعلام شده است؛ با فرض صحت اطلاعات، در مؤونه منظور شد.';issues='۵۹۸ و ۶۰۵';}
  }
  return {itemId:item&&item.id||'',status:status,reason:reason,missing:missing,checks:checks,source:'https://www.sistani.org/persian/book/26576/6159/; https://www.sistani.org/persian/book/26576/6160/; https://www.sistani.org/persian/book/26576/6161/; https://www.sistani.org/persian/book/26576/6162/; https://www.sistani.org/persian/book/26576/6164/; https://www.sistani.org/persian/book/26576/6166/',issues:issues,deductionApplied:deductionApplied,deductionAmount:deductionAmount};`;
  html=replaceOnce(html,returnMarker,returnReplacement,'enable strictly qualified expense deductions');
  const occasionalOld="    if(incomeItems.some(function(it){return it.incomeKind==='occasional';})) errors.push('درآمد اتفاقی شاغل باید به سال خمسی معتبر شغلی ملحق شود؛ انتخاب سالِ مربوط نیازمند تکمیل اطلاعات است.');";
  const occasionalNew="    if(profile==='multiple_businesses'&&incomeItems.some(function(it){return it.incomeKind==='occasional';})) errors.push('درآمد اتفاقی باید به یکی از سال‌های مستقل کسب ملحق شود؛ انتخاب آن مطابق مسئله ۵۷۰ لازم است.');";
  html=replaceOnce(html,occasionalOld,occasionalNew,'attach employed occasional income to the single business year');
  const old="    var incomeLedger=khomsBuildIncomeLedger(y,y.items||[]);\n    if(incomeLedger.calendarCaveat)warnings.push(incomeLedger.calendarCaveat);\n        var priorYearAudit=khomsAuditPriorYearLinks(p,y);";
  const nw="    var incomeLedger=khomsBuildIncomeLedger(y,y.items||[]);\n    (incomeLedger.unresolved||[]).forEach(function(entry){unresolvedReviews.push({itemId:entry.itemId,type:'income_period_or_expense',reason:entry.reason});});\n    var priorYearAudit=khomsAuditPriorYearLinks(p,y);";
  html=replaceOnce(html,old,nw,'include ledger unresolved items in payment guard');
  html=replaceOnce(html,"    if (hasIncomeItems) warnings.push('هشدار مهم: این نسخه دوره‌های خمس را هنوز به‌صورت قطعی از روی تقویم و زمان مالکیت محاسبه نمی‌کند؛ درآمدها در جمع مقدماتی باقی می‌مانند. این نتیجه برای پرداخت یا تسویه قطعی قابل اتکا نیست.');","    if (hasIncomeItems && !incomeLedger.complete) warnings.push('دفتر درآمد/هزینه دارای مورد ناقص است؛ محاسبه نمایش‌داده‌شده مقدماتی است و تا رفع همه موارد، پرداخت و اقساط مسدود می‌ماند.');",'update income calculation warning');
  const loopMarker="            if (x.type === 'income') {\n                // درآمدها تا زمان تخصیص قطعی به دوره و تعیین مانده همان دوره وارد پایه عددی نمی‌شوند.\n                lines.push({ text: 'درآمد ثبت‌شده (خارج از جمع قطعی تا تعیین دوره): ' + money(amount), value: 0, rule: rule });\n                excluded.push({ x: x, reason: 'درآمد ثبت شده، اما تخصیص آن به دوره خمسی و مانده همان دوره هنوز تأیید نشده است؛ در مبلغ قطعی وارد نشد.' });\n                continue;\n            }\n            if (x.type === 'expense' || x.type === 'business_expense') {\n                // هزینه بدون پیوند با درآمد/دوره مشخص نباید از یک پایه نامرتبط کسر شود.\n                lines.push({ text: typeName(x.type) + ' (ثبت اطلاعاتی؛ کسر نشده): ' + money(amount), value: 0, rule: rule });\n                excluded.push({ x: x, reason: 'هزینه به درآمد و دوره خمسی مشخص متصل نشده است؛ برای جلوگیری از کسر نامرتبط، در محاسبه عددی اعمال نشد.' });\n                continue;\n            }";
  const loopReplacement="            if (x.type === 'income' || x.type === 'expense' || x.type === 'business_expense') {\n                // درآمد و هزینه در دفتر دوره‌ای محاسبه شده‌اند؛ از شمارش دوباره در اقلام دارایی جلوگیری می‌شود.\n                continue;\n            }";
  html=replaceOnce(html,loopMarker,loopReplacement,'use period ledger instead of excluding income');
  const debtGuardOld="                    excluded.push({ x: x, reason: 'بدهی/هزینه قابل بررسی است، اما چون مانده درآمد هر دوره هنوز محاسبه نشده، کسر عددی آن فعلاً مجاز نیست.' });\n                    warnings.push('یک بدهی یا هزینه قابل بررسی تا زمان تکمیل دفتر درآمد و هزینه هر دوره از مبلغ عددی کسر نشد.');";
  const debtGuardNew="                    excluded.push({ x: x, reason: 'بدهی/هزینه قابل بررسی است، اما تا تطبیق آن با دوره و درآمد مربوط، کسر عددی مجاز نیست.' });\n                    unresolvedReviews.push({itemId:x.id,type:x.type,reason:'کسر بدهی در پرونده دارای درآمد هنوز با دفتر دوره‌ای تطبیق داده نشده است؛ پرداخت قطعی مسدود می‌ماند.'});\n                    warnings.push('یک بدهی یا هزینه قابل بررسی تا زمان تکمیل دفتر درآمد و هزینه هر دوره از مبلغ عددی کسر نشد.');";
  html=replaceOnce(html,debtGuardOld,debtGuardNew,'block payment when debt deduction is not reconciled');
  const afterLoop="    if (deductionTotal > 0) {";
  const insert="    if(incomeLedger.calculationApplied){\n      base += Number(incomeLedger.taxableBase)||0;\n      (incomeLedger.periods||[]).forEach(function(pr){lines.push({text:pr.label+' — درآمد: '+money(pr.incomeTotal)+'، هزینه تأییدشده: '+money(pr.deductionTotal)+'، مانده دوره: '+money(pr.remaining)+(pr.matured?' (سررسیدشده)':' (هنوز سررسید نشده)'),value:pr.matured?pr.remaining:0,rule:ruleFor(y.marja,'income')});});\n      (incomeLedger.expenseAudits||[]).forEach(function(a){if(a.deductionApplied)lines.push({text:'هزینه قابل قبول همان دوره: '+money(a.deductionAmount),value:0,rule:ruleFor(y.marja,'expense')});});\n    }\n";
  html=replaceOnce(html,afterLoop,insert+afterLoop,'apply matured income-period net base');
  html=replaceOnce(html,"paymentBlocked: hasIncomeItems || unresolvedReviews.length > 0 || incomeLedger.unresolved.length > 0, calculationMode: hasIncomeItems ? 'preliminary_income_period_not_applied' : 'decision_engine_conservative_separated_special_khums', preliminaryIncomePeriod: hasIncomeItems,","paymentBlocked: unresolvedReviews.length > 0 || incomeLedger.unresolved.length > 0, calculationMode: hasIncomeItems ? 'calendar_period_income_ledger_v2_38_24' : 'decision_engine_conservative_separated_special_khums', preliminaryIncomePeriod: hasIncomeItems && !incomeLedger.complete,");
  html=replaceOnce(html,"    y.status = hasIncomeItems ? 'برآورد محدود دارایی‌های قابل بررسی؛ دفتر درآمد و هزینه هنوز تکمیل نیست' : 'محاسبه اقلام قابل بررسی و موارد خاص';","    y.status = hasIncomeItems ? (incomeLedger.complete ? 'محاسبه دوره‌های درآمدی و اقلام قابل بررسی' : 'محاسبه مقدماتی؛ دفتر درآمد و هزینه نیازمند تکمیل') : 'محاسبه اقلام قابل بررسی و موارد خاص';");
  return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 69; versionName '2.38.23'","versionCode 70; versionName '2.38.24'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.23')throw new Error('Unexpected package version '+p.version);p.version='2.38.24';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{
  s=s.replaceAll('2.38.23','2.38.24').replaceAll('versionCode 69','versionCode 70');
  s=s.split(/\r?\n/).map(function(line){
    if(line.includes('Income must remain outside the unallocated annual base')) return "assert(html.includes('incomeLedger.taxableBase'), 'Income must be included only through the calendar-based income ledger');";
    if(line.includes('Unallocated expenses must not be deducted')) return "assert(html.includes('if(!target){addUnresolved(ex') && html.includes('!audit.deductionApplied'), 'Unallocated expenses must not be deducted');";
    if(line.includes('Calculation audit must block payment when unresolved items remain')) return "assert(html.includes('paymentBlocked: unresolvedReviews.length > 0 || incomeLedger.unresolved.length > 0'), 'Calculation audit must block payment when unresolved items remain');";
    if(line.includes('Linked expenses must be grouped and audited without being deducted')) return "assert(html.includes('period.expenseTotal+=') && html.includes('period.deductionTotal+=Number(audit.deductionAmount)'), 'Linked expenses must be grouped and only fully qualified expenses deducted');";
    if(line.includes('Multiple-business grouping must require independent review')) return "assert.equal(ledgerContext.out.complete, false, 'Multiple-business periods must remain blocked pending rule 565');";
    if(line.includes('ordinary repair restores existing tool without adding capacity or useful life')) return line.replace("expected:'routine_repair_review'","expected:'deductible'");
    if(line.includes('business wages/current income consumed')) return line.replace("expected:'candidate_direct_cost'","expected:'deductible'");
    if(line.includes('durable item')) return line.replace("expected:'durable_review'","expected:'deductible'");
    if(line.includes('603 remainder has no financial value')) return line.replace("expected:'remainder_without_value'","expected:'deductible'");
    if(line.includes('603 minimum market unit')) return line.replace("expected:'minimum_market_unit_remainder'","expected:'deductible'");
    if(line.includes('605 customary early preparation exception')) return line.replace("expected:'unused_durable_exception_candidate'","expected:'deductible'");
    if(line.includes('605 future hardship exception')) return line.replace("expected:'unused_durable_exception_candidate'","expected:'deductible'");
    if(line.includes('No expense case may be auto-deducted')) return "  assert.equal(auditCtx.out.deductionApplied,c.expected==='deductible','Expense deduction eligibility failed: '+c.name);";
    return line;
  }).join('\n');

  s=s.replace("assert(html.includes('function khomsBuildIncomeLedger(y, items)') && html.includes('calculationApplied:false'), 'Income ledger must remain informational and separate from tax calculation');","assert(html.includes('function khomsBuildIncomeLedger(y, items)') && html.includes('incomeLedger.taxableBase') && html.includes('calculationApplied:true'), 'Income ledger must calculate only verified fiscal periods');");
  const ledgerTestStart="const ledgerContext = { Number, String, Math };";
  const ledgerTestEnd="assert(html.includes('بررسی هزینه‌ها با پرسش‌های ثبت‌شده')";
  const ledgerTestA=s.indexOf(ledgerTestStart), ledgerTestB=s.indexOf(ledgerTestEnd,ledgerTestA);
  if(ledgerTestA>=0&&ledgerTestB>ledgerTestA){
    const replacement=String.raw`const ledgerContext = {
  Number, String, Math, Date, Array, Object, Set,
  khomsParseCalendarDate(value){const m=String(value||'').match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);if(!m)return {ok:false};const t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return {ok:true,iso:m[1]+'-'+String(+m[2]).padStart(2,'0')+'-'+String(+m[3]).padStart(2,'0'),epochDay:Math.floor(t/86400000)};},
  khomsCalendarAnniversary(iso){const a=String(iso).split('-').map(Number),d=new Date(Date.UTC(a[0]+1,a[1]-1,a[2],12));return {ok:true,iso:d.toISOString().slice(0,10)};},
  decisionFor(type){return type==='trade_asset'?{status:'taxable'}:{status:'excluded'};}
};
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"non_employed",calendar:"میلادی"},[{id:"a",type:"income",amount:120,incomeOwnedDateISO:"2024-01-01",incomeKind:"occasional"},{id:"b",type:"income",amount:80,incomeOwnedDateISO:"2024-03-01",incomeKind:"occasional"},{id:"e",type:"expense",amount:20}]);', ledgerContext);
assert.equal(ledgerContext.out.groups.length, 2, 'Non-employed income entries must remain separate periods');
assert.equal(ledgerContext.out.groups[0].incomeTotal, 120, 'Ledger must preserve income totals');
assert.equal(ledgerContext.out.unresolved.length, 1, 'Unlinked expense must remain unresolved');
assert.equal(ledgerContext.out.calculationApplied, true, 'Ledger must calculate known fiscal periods');
assert.equal(ledgerContext.out.taxableBase, 200, 'Unlinked expense must not reduce the base');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"employed",calendar:"میلادی",startISO:"2024-01-01",workStartTime:"09:00"},[{id:"salary",type:"income",amount:1000,incomeKind:"business",incomeOwnedDateISO:"2024-02-01",incomeOwnedTime:"09:00"},{id:"rent",type:"expense",amount:120,linkedIncomeId:"salary",meta:{expense_category:"annual_consumable",expense_funding_source:"current_income",expense_use_status:"yes",expense_lawful:"yes",expense_within_shan:"yes",expense_date:"2024/06/01",expense_remaining_value:"no"}}]);', ledgerContext);
assert.equal(ledgerContext.out.linkedExpenseCount, 1, 'A valid linked expense must be counted in the ledger');
assert.equal(ledgerContext.out.groups[0].expenseTotal, 120, 'Linked expense total must appear in its fiscal group');
assert.equal(ledgerContext.out.unresolved.length, 0, 'Fully qualified linked expense must be resolved');
assert.equal(ledgerContext.out.taxableBase, 880, 'Qualified expense must reduce the same-period income base');
assert.equal(ledgerContext.out.expenseAudits[0].deductionApplied, true, 'Only a fully qualified expense may be deducted');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"employed",calendar:"میلادی",startISO:"2024-01-01",workStartTime:"09:00"},[{id:"salary",type:"income",amount:1000,incomeKind:"business",incomeOwnedDateISO:"2024-02-01",incomeOwnedTime:"09:00"},{id:"e",type:"business_expense",amount:100,linkedIncomeId:"salary",meta:{expense_category:"business_cost",expense_funding_source:"current_income",expense_use_status:"yes",expense_lawful:"yes",expense_within_shan:"yes",expense_date:"2024/05/01",expense_residual_asset:"no"}}]);', ledgerContext);
assert.equal(ledgerContext.out.taxableBase, 900, 'A documented direct business expense must be deducted in its own fiscal year');
assert.equal(ledgerContext.out.expenseAudits[0].status, 'deductible', 'Direct business cost must pass the narrow qualification rules');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"non_employed",calendar:"میلادی"},[{id:"future",type:"income",amount:500,incomeOwnedDateISO:"2026-08-01",incomeKind:"occasional"}]);', ledgerContext);
assert.equal(ledgerContext.out.taxableBase, 0, 'A non-employed income must not be taxed before its one-year period');
assert.equal(ledgerContext.out.periods[0].matured, false, 'Future income period must be marked not matured');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"multiple_businesses",calendar:"میلادی"},[{id:"a",type:"income",amount:10,incomeKind:"business",incomeBusinessLine:"الف"}]);', ledgerContext);
assert.equal(ledgerContext.out.complete, false, 'Multiple-business periods must remain blocked until rule 565 is resolved');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"employed",calendar:"میلادی",startISO:"2024-01-01",workStartTime:"09:00"},[{id:"salary",type:"income",amount:1000,incomeKind:"business",incomeOwnedDateISO:"2024-02-01"},{id:"asset",type:"trade_asset",amount:200}]);', ledgerContext);
assert.equal(ledgerContext.out.complete, false, 'Asset/income overlap must block settlement to prevent double counting');
`;
    s=s.slice(0,ledgerTestA)+replacement+'\n'+s.slice(ledgerTestB);
  }
  return s;
});
console.log('Khoms 2.38.24 income-period calculation patch applied');
