'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+' anchor count '+n+': '+a.slice(0,100));write(p,s.replace(a,b));}
const hp='app/src/main/assets/index.html';let h=read(hp);
const fieldAnchor='<div class=\\\"field\\\"><label>نام رشته یا شغل (در صورت درآمد کسبی)</label>';
const fieldHtml='<div class="field" data-decision-group="khamenei-income-pattern"><label>مبنای آغاز سال خمسی طبق احکام این مرجع</label><select id="khameneiIncomePattern"><option value="">انتخاب کنید</option><option value="daily_business">کسب با درآمد تدریجی؛ از آغاز کار</option><option value="periodic_income">حقوق یا درآمد دوره‌ای؛ از نخستین دریافت</option><option value="agriculture">کشاورزی؛ از زمان تحقق سود دارای ارزش مالی</option><option value="cheque_income">درآمد چکی؛ از تاریخ نقدشدن چک</option><option value="occasional_income">درآمد اتفاقی؛ دوره جداگانه برای هر درآمد</option></select><small class="muted">برای چک، تاریخ ثبت‌شده در بالا باید تاریخ نقدشدن باشد؛ برای کشاورزی، تاریخ تحقق سودِ دارای ارزش مالی ثبت شود. این انتخاب به‌تنهایی محاسبه را فعال نمی‌کند.</small></div>';
const nextField='<div class="field"><label>نام رشته یا شغل (در صورت درآمد کسبی)</label>';
const fieldInsert="' + (marjaProfileFor(y.marja).id==='khamenei' ? "+JSON.stringify("dummy") .replace('"dummy"','JSON.stringify(fieldHtml)')+" : '') + '"+nextField;
if(!h.includes('khameneiIncomePattern')){if(!h.includes(fieldAnchor))throw Error('income pattern UI anchor missing');h=h.replace(fieldAnchor,fieldInsert);}
write(hp,h);
once(hp,"version: '2026-12-07-sistani-fiscal-ledger-2.38.172'","version: '2026-12-08-khamenei-income-pattern-2.38.176'");
once(hp,"        khums_distribution: ['khums-distribution'], mixed_funds:","        income: ['khamenei-income-pattern'], khums_distribution: ['khums-distribution'], mixed_funds:");
once(hp,'incomeKind:incomeKind, incomeBusinessLine:incomeBusinessLine,',"incomeKind:incomeKind, khameneiIncomePattern:(document.getElementById('khameneiIncomePattern')&&document.getElementById('khameneiIncomePattern').value)||'', incomeBusinessLine:incomeBusinessLine,");
once(hp,"if(ik)ik.value=item.incomeKind||'business';if(ibl)","if(ik)ik.value=item.incomeKind||'business';var kip=document.getElementById('khameneiIncomePattern');if(kip)kip.value=item.khameneiIncomePattern||'';if(ibl)");
once(hp,"var kind=document.getElementById('incomeKind'),line=document.getElementById('incomeBusinessLine');","var kind=document.getElementById('incomeKind'),line=document.getElementById('incomeBusinessLine');if(yr&&marjaProfileFor(yr.marja).id==='khamenei'){var pattern=document.getElementById('khameneiIncomePattern');if(!pattern||!pattern.value)return invalid(pattern,'مبنای آغاز سال خمسی','برای این درآمد، مبنای آغاز سال را طبق احکام این مرجع انتخاب کنید.');if(kind&&kind.value==='occasional'&&pattern.value!=='occasional_income')return invalid(pattern,'نوع درآمد اتفاقی','برای درآمد اتفاقی، دوره مستقل همان درآمد را انتخاب کنید.');if(kind&&kind.value==='business'&&pattern.value==='occasional_income')return invalid(pattern,'نوع درآمد کسبی','درآمد کسبی نمی‌تواند با الگوی درآمد اتفاقی ثبت شود.');}");
once('package.json','"version": "2.38.172"','"version": "2.38.176"');
once('app/build.gradle',"versionCode 218; versionName '2.38.172'","versionCode 219; versionName '2.38.176'");
once('android/app/build.gradle',"versionCode 218; versionName '2.38.172'","versionCode 219; versionName '2.38.176'");
let v=read('scripts/validate-source.cjs');v=v.replaceAll("versionCode 218; versionName '2.38.172'","versionCode 219; versionName '2.38.176'").replaceAll("'2.38.172'","'2.38.176'").replaceAll('Khoms 2.38.172 source validation: PASS','Khoms 2.38.176 source validation: PASS');write('scripts/validate-source.cjs',v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+name;let t=read(p);t=t.replaceAll('2\\\\.38\\\\.172','2\\\\.38\\\\.176').replaceAll('2.38.172','2.38.176').replaceAll('versionCode 218','versionCode 219').replaceAll('2026-12-07-sistani-fiscal-ledger-2.38.172','2026-12-07-sistani-fiscal-ledger-2.38.176');write(p,t);}
once('.github/scripts/smoke-test-android.sh','versionName=2.38.172','versionName=2.38.176');
console.log('Khamenei income-pattern UI and release metadata v2.38.176 applied');
