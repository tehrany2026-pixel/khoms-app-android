const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const debtAmountOld=String.raw`<input id=\"m_debt_amount\" type=\"number\" step=\"any\"></div>`;
 const debtAmountNew=debtAmountOld+String.raw`<div class=\"field\"><label>تاریخ تحقق مؤونه‌ای که بدهی برای آن ایجاد شده (سال/ماه/روز)</label><input id=\"m_debt_expense_date\" type=\"text\" inputmode=\"numeric\" placeholder=\"سال/ماه/روز\"></div>`;
 html=replaceOnce(html,debtAmountOld,debtAmountNew,'add the debt expense realization date');
 const mapOld="'debt_amount':'m_debt_amount','debt_expense_answer':'m_debt_expense'";
 const mapNew="'debt_amount':'m_debt_amount','debt_expense_date':'m_debt_expense_date','debt_expense_answer':'m_debt_expense'";
 html=replaceOnce(html,mapOld,mapNew,'persist debt expense realization date');
 const expensesOld="var incomes=all.filter(function(x){return x&&x.type==='income';}), allExpenses=all.filter(function(x){return x&&(x.type==='expense'||x.type==='business_expense');}), expenses=allExpenses.filter(function(x){var m=x.meta||{};return !(m.expense_funding_source==='taxed_money'&&m.expense_category!=='business_depreciation');});";
 const expensesNew="var incomes=all.filter(function(x){return x&&x.type==='income';}), allExpenses=all.filter(function(x){return x&&(x.type==='expense'||x.type==='business_expense'||(x.type==='debt'&&x.linkedIncomeId));}), expenses=allExpenses.filter(function(x){var m=x.meta||{};return x.type==='debt'||!(m.expense_funding_source==='taxed_money'&&m.expense_category!=='business_depreciation');});";
 html=replaceOnce(html,expensesOld,expensesNew,'include linked debt items in the income-period ledger');
 const auditOld="var audit=khomsAuditExpenseRule(ex);expenseAudits.push(audit);var expenseMeta=ex.meta||{};var useRepaymentDate=audit.deductionApplied&&audit.status==='deductible'&&expenseMeta.expense_debt_repayment_source==='new_income';var rawDate=useRepaymentDate?(expenseMeta.expense_debt_repayment_date||''):(expenseMeta.expense_date||''),parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;";
 const auditNew=String.raw`var audit,expenseMeta=ex.meta||{};
    if(ex.type==='debt'){var debtDecision=decisionFor('debt',expenseMeta);audit={status:debtDecision.status,reason:debtDecision.reason||'شرایط بدهی نیازمند بررسی است.',deductionApplied:debtDecision.status==='deductible',deductionAmount:debtDecision.status==='deductible'?Math.max(0,Number(debtDecision.base)||0):0};}
    else audit=khomsAuditExpenseRule(ex);
    expenseAudits.push(audit);
    var useRepaymentDate=ex.type!=='debt'&&audit.deductionApplied&&audit.status==='deductible'&&expenseMeta.expense_debt_repayment_source==='new_income';
    var rawDate=ex.type==='debt'?(expenseMeta.debt_expense_date||''):(useRepaymentDate?(expenseMeta.expense_debt_repayment_date||''):(expenseMeta.expense_date||'')),parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;
    var allowPriorContinuousDebt=ex.type==='debt'&&expenseMeta.continuous_expense===true&&expenseMeta.debt_continuous_exception_confirmed===true;`;
 html=replaceOnce(html,auditOld,auditNew,'audit linked debts and use their actual muuna date');
 const beforeStartOld="if(expenseDay<period.startDay||expenseDay>=period.dueDay){addUnresolved(ex,'تاریخ هزینه خارج از دوره خمسی درآمد متصل است؛ هزینه از این دوره کسر نمی‌شود.');return;}";
 const beforeStartNew="if((expenseDay<period.startDay&&!allowPriorContinuousDebt)||expenseDay>=period.dueDay){addUnresolved(ex,'تاریخ تحقق مؤونه خارج از دوره قابل کسر است؛ برای مؤونه مستمرِ دارای شرایط استثنا، استمرار استفاده باید احراز شود.');return;}";
 html=replaceOnce(html,beforeStartOld,beforeStartNew,'allow qualified continuous debt expenses from prior years');
 const nonEmployedOld="if(profile==='non_employed'&&expenseDay<day(target.incomeOwnedDateISO)){addUnresolved(ex,'برای درآمد مستقل غیرشاغل، هزینه پیش از مالکیت درآمد متصل ثبت شده؛ ارتباط آن نیازمند بررسی است.');return;}";
 const nonEmployedNew="if(profile==='non_employed'&&expenseDay<day(target.incomeOwnedDateISO)&&!allowPriorContinuousDebt){addUnresolved(ex,'برای درآمد مستقل غیرشاغل، هزینه غیرمستمر پیش از مالکیت درآمد متصل ثبت شده؛ ارتباط آن نیازمند بررسی است.');return;}";
 html=replaceOnce(html,nonEmployedOld,nonEmployedNew,'allow prior-year continuous debt for non-employed income');
 const skipOld="if (x.type === 'income' || x.type === 'expense' || x.type === 'business_expense') {";
 const skipNew="if (x.type === 'income' || x.type === 'expense' || x.type === 'business_expense' || (x.type==='debt'&&x.linkedIncomeId&&hasIncomeItems)) {";
 html=replaceOnce(html,skipOld,skipNew,'avoid double counting debt items already handled by the income ledger');
 const editOld=" Object.keys(ITEM_META_INPUTS).forEach(function(k){var el=document.getElementById(ITEM_META_INPUTS[k]);if(!el)return;var v=(item.meta||{})[k];if(el.type==='checkbox')el.checked=!!v;else el.value=v===undefined||v===null?'':v;});";
 const editNew=editOld+"var debtWorkerSelect=document.getElementById('m_debt_worker_status');if(debtWorkerSelect&&!debtWorkerSelect.value&&typeof (item.meta||{}).debt_worker==='boolean')debtWorkerSelect.value=item.meta.debt_worker?'employed':'not_employed';";
 html=replaceOnce(html,editOld,editNew,'restore legacy employment status when editing saved debt items');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 75; versionName '2.38.29'","versionCode 76; versionName '2.38.30'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.29')throw new Error('Unexpected package version '+p.version);p.version='2.38.30';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.29','2.38.30').replaceAll('versionCode 75','versionCode 76');s += String.fromCharCode(10)+"assert(html.includes('debt_expense_date') && html.includes(\"x.type==='debt'&&x.linkedIncomeId\") && html.includes('allowPriorContinuousDebt'), 'Linked debt items must enter the income ledger with a validated realization date');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.30 linked debt and income-ledger integration applied');
