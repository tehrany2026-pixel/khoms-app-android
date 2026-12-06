const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const oldRule=String.raw`    business_cross_jabr: { title: 'جبران زیان بین رشته‌های کسب', issue: '701-702', source: 'https://www.sistani.org/persian/book/26576/6385/', decide: function (m) {
            var loss = Math.max(0, Number(m.cross_business_loss) || 0), profit = Math.max(0, Number(m.cross_business_profit) || 0);
            if (!loss || !profit)
                return { status: 'review', reason: 'مبلغ زیان و سود رشته دیگر باید جداگانه ثبت شود.' };
            if (m.cross_same_accounting_unit && !m.cross_different_books && !m.cross_different_business_types) {
                return { status: 'deductible', base: Math.min(loss, profit), reason: 'طبق مسأله 701، در صورتی که رشته‌های تجاری در دخل‌وخرج، حساب صندوق و سودوزیان واقعاً یک واحد باشند، زیان یک رشته تا سقف سود رشته دیگر قابل جبران است.' };
            }
            if (m.cross_salary_used_for_business_expense)
                return { status: 'review', reason: 'اگر حقوق کارمندی برای هزینه معمول زندگی یا کار تحصیل درآمد تجارت مصرف شده باشد، مورد خاص مسأله 702 است؛ باید سال خمسی هر شغل و مبلغ هزینه و درآمد تجارت جداگانه تطبیق شود.' };
            if (m.cross_different_business_types || m.cross_different_books)
                return { status: 'review', reason: 'برای دو کسب با نوع متفاوت یا حساب‌های جدا، جبران زیان بین آنها بنابر احتیاط واجب مجاز نیست (مسأله 701)؛ نتیجه قطعی خودکار صادر نمی‌شود.' };
            return { status: 'review', reason: 'وحدت واقعی حسابداری و صندوق و سودوزیان دو رشته احراز نشده است؛ تا روشن‌شدن این شرط، جبران زیان خودکار اعمال نمی‌شود.' };
        } },`;
 const newRule=String.raw`    business_cross_jabr: { title: 'جبران زیان بین رشته‌های کسب', issue: '701-702', source: 'https://www.sistani.org/persian/book/26576/6385/', decide: function (m) {
            var loss = Math.max(0, Number(m.cross_business_loss) || 0), profit = Math.max(0, Number(m.cross_business_profit) || 0);
            if (m.cross_salary_used_for_business_expense) {
                var salarySpent=Math.max(0,Number(m.cross_salary_business_expense_amount)||0);
                if(m.cross_salary_year_taxed!==true) return {status:'review',reason:'برای اجرای مسأله 702 باید احراز شود مبلغ حقوق مصرف‌شده در سرسال همان شغل محاسبه و خمس آن پرداخت شده است.'};
                if(!salarySpent||!profit) return {status:'review',reason:'مبلغ حقوق مصرف‌شده برای هزینه کسب و سود تحقق‌یافته تجارت باید مشخص باشد.'};
                return {status:'deductible',base:Math.min(salarySpent,profit),reason:'طبق مسأله 702، مبلغی از حقوق که در سال خمسی حقوق خمس آن پرداخت شده و برای هزینه تحصیل درآمد تجارت مصرف شده، تا سقف درآمد تجارت از پایه خمس سال تجاری کسر می‌شود.'};
            }
            if (!loss || !profit)
                return { status: 'review', reason: 'مبلغ زیان و سود رشته دیگر باید جداگانه ثبت شود.' };
            if (m.cross_same_accounting_unit && !m.cross_different_books && !m.cross_different_business_types) {
                return { status: 'deductible', base: Math.min(loss, profit), reason: 'طبق مسأله 701، در صورتی که رشته‌های تجاری در دخل‌وخرج، حساب صندوق و سودوزیان واقعاً یک واحد باشند، زیان یک رشته تا سقف سود رشته دیگر قابل جبران است.' };
            }
            if (m.cross_different_business_types || m.cross_different_books)
                return { status: 'review', reason: 'برای دو کسب با نوع متفاوت یا حساب‌های جدا، جبران زیان بین آنها بنابر احتیاط واجب مجاز نیست (مسأله 701)؛ نتیجه قطعی خودکار صادر نمی‌شود.' };
            return { status: 'review', reason: 'وحدت واقعی حسابداری و صندوق و سودوزیان دو رشته احراز نشده است؛ تا روشن‌شدن این شرط، جبران زیان خودکار اعمال نمی‌شود.' };
        } },`;
 html=replaceOnce(html,oldRule,newRule,'implement the separately taxed salary-to-business deduction under issue 702');
 const salaryOld=String.raw`<label><input id=\"m_cross_salary_used_for_business_expense\" type=\"checkbox\"> \u062D\u0642\u0648\u0642 \u06A9\u0627\u0631\u0645\u0646\u062F\u06CC \u0628\u0631\u0627\u06CC \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u06A9\u0633\u0628/\u062A\u062C\u0627\u0631\u062A \u062E\u0631\u062C \u0634\u062F\u0647</label>`;
 const salaryNew=salaryOld+String.raw`<label><input id=\"m_cross_salary_year_taxed\" type=\"checkbox\"> خمس مبلغ حقوق مصرف‌شده در سرسال شغل کارمندی محاسبه و پرداخت شده است</label><div class=\"field\"><label>مبلغ حقوق مصرف‌شده برای هزینه تحصیل درآمد تجارت</label><input id=\"m_cross_salary_business_expense_amount\" type=\"number\" step=\"any\"></div><div class=\"field\"><label>تاریخ پرداخت این هزینه با حقوق</label><input id=\"m_cross_salary_business_expense_date\" type=\"text\" inputmode=\"numeric\" placeholder=\"سال/ماه/روز\"></div>`;
 html=replaceOnce(html,salaryOld,salaryNew,'collect the salary tax, amount and date required by issue 702');
 const mapOld="'cross_salary_used_for_business_expense':'m_cross_salary_used_for_business_expense'";
 const mapNew="'cross_salary_used_for_business_expense':'m_cross_salary_used_for_business_expense','cross_salary_year_taxed':'m_cross_salary_year_taxed','cross_salary_business_expense_amount':'m_cross_salary_business_expense_amount','cross_salary_business_expense_date':'m_cross_salary_business_expense_date'";
 html=replaceOnce(html,mapOld,mapNew,'persist issue 702 evidence fields');
 const expOld="var incomes=all.filter(function(x){return x&&x.type==='income';}), allExpenses=all.filter(function(x){return x&&(x.type==='expense'||x.type==='business_expense'||(x.type==='debt'&&x.linkedIncomeId));}), expenses=allExpenses.filter(function(x){var m=x.meta||{};return x.type==='debt'||!(m.expense_funding_source==='taxed_money'&&m.expense_category!=='business_depreciation');});";
 const expNew="var incomes=all.filter(function(x){return x&&x.type==='income';}), allExpenses=all.filter(function(x){var m=x&&x.meta||{};return x&&(x.type==='expense'||x.type==='business_expense'||(x.type==='debt'&&x.linkedIncomeId)||(x.type==='business_cross_jabr'&&x.linkedIncomeId&&m.cross_salary_used_for_business_expense===true));}), expenses=allExpenses.filter(function(x){var m=x.meta||{};return x.type==='debt'||x.type==='business_cross_jabr'||!(m.expense_funding_source==='taxed_money'&&m.expense_category!=='business_depreciation');});";
 html=replaceOnce(html,expOld,expNew,'include linked issue 702 salary deductions in the income ledger');
 const auditOld="    if(ex.type==='debt'){var debtDecision=decisionFor('debt',expenseMeta);audit={status:debtDecision.status,reason:debtDecision.reason||'شرایط بدهی نیازمند بررسی است.',deductionApplied:debtDecision.status==='deductible',deductionAmount:debtDecision.status==='deductible'?Math.max(0,Number(debtDecision.base)||0):0};}\n    else audit=khomsAuditExpenseRule(ex);";
 const auditNew="    if(ex.type==='debt'){var debtDecision=decisionFor('debt',expenseMeta);audit={status:debtDecision.status,reason:debtDecision.reason||'شرایط بدهی نیازمند بررسی است.',deductionApplied:debtDecision.status==='deductible',deductionAmount:debtDecision.status==='deductible'?Math.max(0,Number(debtDecision.base)||0):0};}\n    else if(ex.type==='business_cross_jabr'){var crossMeta=Object.assign({},expenseMeta,{cross_business_profit:period.incomeTotal});var crossDecision=decisionFor('business_cross_jabr',crossMeta);audit={status:crossDecision.status,reason:crossDecision.reason||'شرایط مسأله 702 نیازمند بررسی است.',deductionApplied:crossDecision.status==='deductible',deductionAmount:crossDecision.status==='deductible'?Math.max(0,Number(crossDecision.base)||0):0};}\n    else audit=khomsAuditExpenseRule(ex);";
 html=replaceOnce(html,auditOld,auditNew,'apply issue 702 against the linked business income period');
 const dateOld="var rawDate=ex.type==='debt'?(expenseMeta.debt_expense_date||''):(useRepaymentDate?(expenseMeta.expense_debt_repayment_date||''):(expenseMeta.expense_date||'')),parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;\n    var allowPriorContinuousDebt=ex.type==='debt'&&expenseMeta.continuous_expense===true&&expenseMeta.debt_continuous_exception_confirmed===true;";
 const dateNew="var rawDate=ex.type==='debt'?(expenseMeta.debt_expense_date||''):(ex.type==='business_cross_jabr'?(expenseMeta.cross_salary_business_expense_date||''):(useRepaymentDate?(expenseMeta.expense_debt_repayment_date||''):(expenseMeta.expense_date||''))),parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;\n    var allowPriorContinuousDebt=(ex.type==='debt'&&expenseMeta.continuous_expense===true&&expenseMeta.debt_continuous_exception_confirmed===true)||(ex.type==='business_cross_jabr'&&expenseMeta.cross_salary_used_for_business_expense===true&&expenseMeta.cross_salary_year_taxed===true);";
 html=replaceOnce(html,dateOld,dateNew,'allow previously taxed salary expenses to be applied to later trade income');
 const debtTotalOld="if(ex.type==='debt')period.debtDeductionTotal=(Number(period.debtDeductionTotal)||0)+(Number(audit.deductionAmount)||0);";
 const debtTotalNew="if(ex.type==='debt'||ex.type==='business_cross_jabr')period.debtDeductionTotal=(Number(period.debtDeductionTotal)||0)+(Number(audit.deductionAmount)||0);";
 html=replaceOnce(html,debtTotalOld,debtTotalNew,'cap issue 702 deductions at available business income');
 const skipOld="(x.type==='debt'&&x.linkedIncomeId&&hasIncomeItems)";
 const skipNew="(x.type==='debt'&&x.linkedIncomeId&&hasIncomeItems)||(x.type==='business_cross_jabr'&&x.linkedIncomeId&&hasIncomeItems&&x.meta&&x.meta.cross_salary_used_for_business_expense===true)";
 html=replaceOnce(html,skipOld,skipNew,'avoid double counting linked issue 702 deductions');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 77; versionName '2.38.31'","versionCode 78; versionName '2.38.32'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.31')throw new Error('Unexpected package version '+p.version);p.version='2.38.32';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.31','2.38.32').replaceAll('versionCode 77','versionCode 78');s += String.fromCharCode(10)+"assert(html.includes('cross_salary_year_taxed') && html.includes('cross_salary_business_expense_date') && html.includes(\"x.type==='business_cross_jabr'\"), 'Issue 702 salary-to-business deduction must be linked, dated, and confirmed as taxed');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.32 issue 702 salary-to-business deduction applied');
