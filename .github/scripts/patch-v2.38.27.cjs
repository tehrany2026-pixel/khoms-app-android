const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const uiOld='<div class="field"><label>مبلغ اصل بدهی بازپرداخت‌شده (ریال)</label><input id="m_expense_debt_repaid_amount" type="number" min="0" step="1"></div><div class="field"><label>تاریخ آخرین بازپرداخت</label><input id="m_expense_debt_repayment_date" type="text" placeholder="سال/ماه/روز"></div>';
 const uiNew='<div class="field"><label>مجموع اصل بدهی بازپرداخت‌شده تا امروز (ریال)</label><input id="m_expense_debt_repaid_amount" type="number" min="0" step="1"></div><div class="field"><label>مبلغ اصل بدهی که در همین سال از درآمد جدید پرداخت شده (ریال)</label><input id="m_expense_debt_repaid_current_year_amount" type="number" min="0" step="1"></div><small class="muted">فقط پرداخت‌های انجام‌شده از درآمد همین سال را وارد کنید؛ اگر چند قسط در همین سال پرداخت شده، مجموع آن‌ها را بنویسید.</small><div class="field"><label>تاریخ آخرین بازپرداخت از درآمد همین سال</label><input id="m_expense_debt_repayment_date" type="text" placeholder="سال/ماه/روز"></div>';
 html=replaceOnce(html,uiOld,uiNew,'add current-year debt repayment amount field');
 const mapOld="'expense_debt_repaid_amount':'m_expense_debt_repaid_amount','expense_debt_repayment_date':'m_expense_debt_repayment_date'";
 const mapNew="'expense_debt_repaid_amount':'m_expense_debt_repaid_amount','expense_debt_repaid_current_year_amount':'m_expense_debt_repaid_current_year_amount','expense_debt_repayment_date':'m_expense_debt_repayment_date'";
 html=replaceOnce(html,mapOld,mapNew,'persist current-year debt repayment amount');
 const varsOld="var debtSource=m.expense_debt_source_detail||'', debtContract=m.expense_debt_contract_date||'', debtAmount=Number(m.expense_debt_amount), paidAmount=Number(m.expense_debt_paid_amount), repaidAmount=Number(m.expense_debt_repaid_amount), repaymentDate=m.expense_debt_repayment_date||'', debtDue=";
 const varsNew="var debtSource=m.expense_debt_source_detail||'', debtContract=m.expense_debt_contract_date||'', debtAmount=Number(m.expense_debt_amount), paidAmount=Number(m.expense_debt_paid_amount), repaidAmount=Number(m.expense_debt_repaid_amount), currentYearRepaid=Number(m.expense_debt_repaid_current_year_amount), repaymentDate=m.expense_debt_repayment_date||'', debtDue=";
 html=replaceOnce(html,varsOld,varsNew,'read current-year repayment amount');
 const ruleOld="if(!ruleMissing && repaymentSource==='new_income') ruleMissing=!exemptedAsset||!exemptedSpent;";
 const ruleNew="if(!ruleMissing && repaymentSource==='new_income' && delayedBusiness!=='yes') ruleMissing=!exemptedAsset||!exemptedSpent||!Number.isFinite(currentYearRepaid)||currentYearRepaid<=0||currentYearRepaid>repaidAmount||!repaymentDate;";
 html=replaceOnce(html,ruleOld,ruleNew,'require the amount repaid from current-year income');
 const auditMarker="  return {itemId:item&&item.id||'',status:status,reason:reason,missing:missing,checks:checks,source:";
 const debtDeduction="  if(status==='debt_repaid_new_income_asset_consumed'&&Number.isFinite(currentYearRepaid)&&currentYearRepaid>0&&currentYearRepaid<=repaidAmount&&repaymentSource==='new_income'&&exemptedAsset==='yes'&&exemptedSpent==='yes'&&lawful==='yes'&&shan==='yes'&&(used==='yes'||used==='durable')&&repaymentDate&&m.expense_date){deductionApplied=true;deductionAmount=currentYearRepaid;status='deductible';reason='اصل بدهی بابت مؤونه از درآمد همین سال بازپرداخت شده و مال معاف‌شده یا بدل آن نیز در مؤونه مصرف/تلف شده است؛ فقط مبلغ پرداخت‌شده در همین سال طبق مسائل ۷۰۳ و ۷۱۱ از درآمد این دوره کسر شد.';issues='۷۰۳ و ۷۱۱';}\n";
 html=replaceOnce(html,auditMarker,debtDeduction+auditMarker,'deduct qualified same-year debt repayments');
 html=replaceOnce(html,"https://www.sistani.org/persian/book/26576/6166/'","https://www.sistani.org/persian/book/26576/6166/; https://www.sistani.org/persian/book/26576/6386/'",'cite official debt repayment rules');
 const dateOld="    var rawDate=ex.meta&&ex.meta.expense_date||'',parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;";
 const dateNew="    var audit=khomsAuditExpenseRule(ex);expenseAudits.push(audit);var expenseMeta=ex.meta||{};var useRepaymentDate=audit.deductionApplied&&audit.status==='deductible'&&expenseMeta.expense_debt_repayment_source==='new_income';var rawDate=useRepaymentDate?(expenseMeta.expense_debt_repayment_date||''):(expenseMeta.expense_date||''),parsed=khomsParseCalendarDate(rawDate,calendar),expenseDay=parsed&&parsed.ok?parsed.epochDay:null;";
 html=replaceOnce(html,dateOld,dateNew,'use repayment date for qualified debt deduction');
 const auditOld="    var audit=khomsAuditExpenseRule(ex);expenseAudits.push(audit);\n    if(!audit.deductionApplied";
 const auditNew="    if(!audit.deductionApplied";
 html=replaceOnce(html,auditOld,auditNew,'avoid auditing the same expense twice');
 html=replaceOnce(html,"period.expenseTotal+=Math.max(0,Number(ex.amount)||0);period.deductionTotal+=Number(audit.deductionAmount)||0;","period.expenseTotal+=Number(audit.deductionAmount)||0;period.deductionTotal+=Number(audit.deductionAmount)||0;",'sum actual eligible deduction amounts');
 return html;
});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll('2.38.26','2.38.27').replaceAll('versionCode 72','versionCode 73');
 s=s.split(/\r?\n/).map(line=>{if(line.includes('m_expense_debt_repaid_amount')&&line.includes('m_expense_debt_repayment_date'))return line.replace("'m_expense_debt_repaid_amount','m_expense_debt_repayment_date'","'m_expense_debt_repaid_amount','m_expense_debt_repaid_current_year_amount','m_expense_debt_repayment_date'");if(line.includes('employed worker noncontinuous debt with same-year income and post-employment expense'))return line.replace("expected:'debt_repaid_new_income_asset_retained'","expected:'debt_rule_details_incomplete'");if(line.includes('new income repayment with exempted asset retained is separately flagged')){const retained=line.replace("expense_debt_repaid_amount:'500000',","expense_debt_repaid_amount:'500000',expense_debt_repaid_current_year_amount:'300000',");const consumed=retained.replace('new income repayment with exempted asset retained is separately flagged','same-year new-income repayment with consumed exempted asset is deductible').replace("expense_debt_exempted_asset_spent:'no'","expense_debt_exempted_asset_spent:'yes'").replace("expected:'debt_repaid_new_income_asset_retained'","expected:'deductible'");return retained+'\n  '+consumed;}return line;}).join('\n');
 s += String.fromCharCode(10)+"assert(html.includes(\"expense_debt_repaid_current_year_amount':'m_expense_debt_repaid_current_year_amount\"), 'Current-year debt repayment amount must be saved and restored');"+String.fromCharCode(10);
 return s;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 72; versionName '2.38.26'","versionCode 73; versionName '2.38.27'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.26')throw new Error('Unexpected package version '+p.version);p.version='2.38.27';return JSON.stringify(p,null,2)+'\n';});
console.log('Khoms 2.38.27 qualified debt repayment patch applied');
