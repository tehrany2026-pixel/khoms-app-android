'use strict';
const fs=require('node:fs');
function once(s,a,b,n){const c=s.split(a).length-1;if(c!==1)throw new Error(n+' anchor count '+c);return s.replace(a,b);}
function edit(p,a,b,n){const s=fs.readFileSync(p,'utf8'),t=once(s,a,b,n);fs.writeFileSync(p,t);}
const f='app/src/main/assets/index.html';
let h=fs.readFileSync(f,'utf8');
h=once(h,"  ['early_payment','خمس درآمدی را پیش از پایان سال پرداخت کرده‌اید یا می‌خواهید پرداخت کنید؟'],\n  ['zakat_overlap'",
"  ['early_payment','آیا می‌خواهید خمس مانده همه درآمدهای ثبت‌شده را پیش از پایان سال بپردازید؟'],\n  ['income_known_to_remain','آیا یقین دارید مانده درآمدهای ثبت‌شده تا پایان سال باقی می‌ماند و در مؤونه به آن نیاز پیدا نمی‌کنید؟'],\n  ['zakat_overlap'",'issue 582 form');
h=once(h,"if(a[k]==='no')return;\n  // These cases are already resolved","if(a[k]==='no')return;\n  if(k==='early_payment'&&a[k]==='yes')return;\n  // These cases are already resolved",'issue 582 review');
h=once(h,"deceased_before_year_end','early_payment','zakat_overlap'],a={};",
"deceased_before_year_end','early_payment','income_known_to_remain','zakat_overlap'],a={};",'issue 582 saved answer');
h=once(h,"var profile=(y&&y.fiscalProfile)||'unknown', calendar=(y&&y.calendar)||'شمسی', all=Array.isArray(items)?items:[];",
"var profile=(y&&y.fiscalProfile)||'unknown', calendar=(y&&y.calendar)||'شمسی', all=Array.isArray(items)?items:[], earlyPaymentRequested=!!(y&&y.fiscalFoundationAudit&&(y.fiscalFoundationAudit.early_payment==='yes'||y.fiscalFoundationAudit.income_known_to_remain==='yes'));",
'issue 582 ledger trigger');
h=once(h,"    if(pr.matured){taxableBase+=pr.remaining;deductionTotal+=pr.deductionTotal;}\n    var group={key:pr.key,label:pr.label,incomeCount:",
"    pr.earlyPaymentIncluded=!pr.matured&&earlyPaymentRequested&&pr.remaining>0;pr.earlyPaymentRequiredByPrecaution=!pr.matured&&pr.remaining>0&&!!(y&&y.fiscalFoundationAudit&&y.fiscalFoundationAudit.income_known_to_remain==='yes');\n    if(pr.matured||earlyPaymentRequested){taxableBase+=pr.remaining;deductionTotal+=pr.deductionTotal;}\n    var group={key:pr.key,label:pr.label,incomeCount:",
'issue 582 taxable base');
h=once(h,"matured:pr.matured,reviewRequired:!pr.matured};groups.push(group);",
"matured:pr.matured,earlyPaymentIncluded:!!pr.earlyPaymentIncluded,earlyPaymentRequiredByPrecaution:!!pr.earlyPaymentRequiredByPrecaution,reviewRequired:!pr.matured&&!earlyPaymentRequested};groups.push(group);",
'issue 582 group status');
h=once(h,"return {profile:profile,calendarCaveat:calendarCaveat,groups:groups,periods:periods,expenseAudits:",
"return {profile:profile,earlyPaymentRequested:earlyPaymentRequested,calendarCaveat:calendarCaveat,groups:groups,periods:periods,expenseAudits:",'issue 582 ledger result');
h=once(h,"source:'https://www.sistani.org/persian/book/26576/6001/; https://www.sistani.org/persian/book/26576/6002/;",
"source:'https://www.sistani.org/persian/book/26576/6149/; https://www.sistani.org/persian/book/26576/6001/; https://www.sistani.org/persian/book/26576/6002/;",'issue 582 source');
h=once(h,"lines.push({text:pr.label+' — درآمد: '+money(pr.incomeTotal)+'، هزینه تأییدشده: '+money(pr.deductionTotal)+(pr.nonOffsetLoss?'، زیان ثبت‌شده و غیرقابل انتقال: '+money(pr.nonOffsetLoss):'')+'، مانده دوره: '+money(pr.remaining)+(pr.matured?' (سررسیدشده)':' (هنوز سررسید نشده)'),value:pr.matured?pr.remaining:0,rule:ruleFor(y.marja,'income')});",
"lines.push({text:pr.label+' — درآمد: '+money(pr.incomeTotal)+'، هزینه تأییدشده: '+money(pr.deductionTotal)+(pr.nonOffsetLoss?'، زیان ثبت‌شده و غیرقابل انتقال: '+money(pr.nonOffsetLoss):'')+'، مانده دوره: '+money(pr.remaining)+(pr.matured?' (سررسیدشده)':pr.earlyPaymentRequiredByPrecaution?' (احتیاط واجب: پرداخت فوری، مسئله ۵۸۲)':pr.earlyPaymentIncluded?' (پرداخت زودهنگام اختیاری، مسئله ۵۸۲)':' (هنوز سررسید نشده)'),value:(pr.matured||pr.earlyPaymentIncluded)?pr.remaining:0,rule:ruleFor(y.marja,'income')});",'issue 582 result line');
h=once(h,"پاسخ‌ها به‌تنهایی حکم شرعی صادر نمی‌کنند؛ موارد ویژه یا نامعلوم به بررسی انسانی ارجاع می‌شوند.</p>'",
"پاسخ‌ها به‌تنهایی حکم شرعی صادر نمی‌کنند؛ موارد ویژه یا نامعلوم به بررسی انسانی ارجاع می‌شوند.</p><p class=\"muted\">طبق مسئله ۵۸۲، پرداخت خمس درآمد در میانه سال جایز است. اگر یقین دارید مانده درآمد تا پایان سال باقی می‌ماند و به آن نیاز پیدا نمی‌کنید، بنابر احتیاط واجب خمس آن باید فوراً پرداخت شود. با انتخاب پرداخت زودهنگام یا تأیید این یقین، مانده درآمدهای ثبت‌شده و قابل محاسبه در پایه خمس همین محاسبه منظور می‌شود.</p>'",'issue 582 explanation');
fs.writeFileSync(f,h);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));if(pkg.version!=='2.38.103')throw Error('unexpected package version '+pkg.version);pkg.version='2.38.104';fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const p of ['android/app/build.gradle','app/build.gradle'])edit(p,"versionCode 149; versionName '2.38.103'","versionCode 150; versionName '2.38.104'",'android version '+p);
let v=fs.readFileSync('scripts/validate-source.cjs','utf8').replaceAll("versionCode 149; versionName '2.38.103'","versionCode 150; versionName '2.38.104'").replaceAll("'2.38.103'","'2.38.104'").replaceAll('2.38.103','2.38.104');fs.writeFileSync('scripts/validate-source.cjs',v);
edit('.github/scripts/smoke-test-android.sh','versionName=2.38.103','versionName=2.38.104','smoke test version');
function te(p,fn){const s=fs.readFileSync(p,'utf8'),t=fn(s);if(t===s)throw Error('test patch did not apply '+p);fs.writeFileSync(p,t);}
const r='.github/scripts/';
te(r+'test-fiscal-foundation-560-583-v2.38.77.cjs',s=>once(s,"'deceased_before_year_end','early_payment','zakat_overlap'","'deceased_before_year_end','early_payment','income_known_to_remain','zakat_overlap'",'560 test fields').replace('16 fields, persistence','17 fields, persistence'));
te(r+'test-fiscal-foundation-key-integrity-v2.38.102.cjs',s=>s.replace("assert.equal(keys.length,16,'all 16 fiscal foundation questions must be persisted');","assert.equal(keys.length,17,'all 17 fiscal foundation questions must be persisted');").replace("for(const key of ['job_return_intent','lunar_calendar_verified','guardian_authority','owner_follows_selected_marja'])","for(const key of ['job_return_intent','lunar_calendar_verified','guardian_authority','owner_follows_selected_marja','income_known_to_remain'])").replace('16 unique string keys','17 unique string keys'));
for(const [file,label] of [['test-fiscal-foundation-review-v2.38.91.cjs','review'],['test-foundation-audit-revalidation-v2.38.103.cjs','revalidation'],['test-lunar-calendar-confirmation-v2.38.102.cjs','lunar'],['test-midyear-retirement-v2.38.101.cjs','retirement'],['test-multiple-business-employment-v2.38.92.cjs','multi-business'],['test-seasonal-income-classification-v2.38.94.cjs','seasonal']])te(r+file,s=>once(s,"early_payment:'no',zakat_overlap:'no'","early_payment:'no',income_known_to_remain:'no',zakat_overlap:'no'",label+' test data'));
te(r+'test-guardian-responsibility-560-562-v2.38.103.cjs',s=>once(s,"'deceased_before_year_end','early_payment','zakat_overlap'","'deceased_before_year_end','early_payment','income_known_to_remain','zakat_overlap'",'guardian test fields'));
te(r+'test-release-version-v2.38.104.cjs',s=>s.replaceAll('2.38.103','2.38.104').replaceAll('versionCode 149','versionCode 150'));
let wf=fs.readFileSync('.github/workflows/build-current-source.yml','utf8');if(!wf.includes('2.38.103'))throw Error('workflow version missing');fs.writeFileSync('.github/workflows/build-current-source.yml',wf.replaceAll('2.38.103','2.38.104'));
for(const p of ['BUILD_STATUS.md','PROJECT_CHECKPOINT_FA.md','AUDIT_GAPS_FA.md'])if(fs.existsSync(p)){let s=fs.readFileSync(p,'utf8').replaceAll('2.38.103','2.38.104');if(p==='AUDIT_GAPS_FA.md')s=s.replace('| 582 | پرداخت خمس پیش از پایان سال | شروط و احتیاط لازم هنوز نیازمند بررسی انسانی است |','| 582 | پرداخت خمس پیش از پایان سال | پرداخت زودهنگام و احتیاط واجب برای درآمد معلوم‌البقاء در دفتر درآمد پیاده‌سازی شده؛ سایر نقص‌های محاسباتی همچنان مسدودند |');fs.writeFileSync(p,s);}
console.log('Sistani issue 582 early-payment implementation and 2.38.104 release patch applied.');