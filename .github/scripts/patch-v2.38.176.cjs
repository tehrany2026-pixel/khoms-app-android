'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+' anchor count '+n+': '+a.slice(0,120));write(p,s.replace(a,b));}
const hp='app/src/main/assets/index.html';
const incomeAnchor='<select id=\\\"incomeKind\\\"><option value=\\\"business\\\">درآمد کسبی / شغلی</option><option value=\\\"occasional\\\">درآمد اتفاقی (هدیه، جایزه، فروش مال غیرشغلی و مانند آن)</option></select></div>';
const incomeField='<div class=\\\"field\\\" data-decision-group=\\\"khamenei-income-pattern\\\" style=\\\"display:none\\\"><label>مبنای آغاز سال خمسی طبق احکام این مرجع</label><select id=\\\"khameneiIncomePattern\\\"><option value=\\\"\\\">انتخاب کنید</option><option value=\\\"daily_business\\\">کسب با درآمد تدریجی؛ از آغاز کار</option><option value=\\\"periodic_income\\\">حقوق یا درآمد دوره‌ای؛ از نخستین دریافت</option><option value=\\\"agriculture\\\">کشاورزی؛ از زمان تحقق سود دارای ارزش مالی</option><option value=\\\"cheque_income\\\">درآمد چکی؛ از تاریخ نقدشدن چک</option><option value=\\\"occasional_income\\\">درآمد اتفاقی؛ دوره جداگانه برای هر درآمد</option></select><small class=\\\"muted\\\">برای چک، تاریخ ثبت‌شده در بالا باید تاریخ نقدشدن باشد؛ برای کشاورزی، تاریخ تحقق سودِ دارای ارزش مالی ثبت شود. این انتخاب به‌تنهایی محاسبه را فعال نمی‌کند.</small></div>';
let h=read(hp);
if(!h.includes('khameneiIncomePattern')){once(hp,incomeAnchor,incomeAnchor+incomeField);h=read(hp);}
once(hp,"        khums_distribution: ['khums-distribution'], mixed_funds:","        income: ['khamenei-income-pattern'], khums_distribution: ['khums-distribution'], mixed_funds:");
once(hp,"});if(selector.value==='insurance')","});var kp=document.querySelector('[data-decision-group=\\\"khamenei-income-pattern\\\"]');var person=db.people.find(function(p){return p.id===state.personId;}),yr=person&&person.years.find(function(y){return y.id===state.yearId;}),marjaKey=String(yr&&yr.marja||'').toLowerCase(),showK=selector.value==='income'&&!!yr&&(marjaKey==='khamenei'||marjaKey.includes('خامنه'));if(kp){kp.hidden=!showK;kp.style.display=showK?'':'none';}if(selector.value==='insurance')");
once(hp,'incomeKind:incomeKind, incomeBusinessLine:incomeBusinessLine,',"incomeKind:incomeKind, khameneiIncomePattern:(document.getElementById('khameneiIncomePattern')&&document.getElementById('khameneiIncomePattern').value)||'', incomeBusinessLine:incomeBusinessLine,");
once(hp,"if(ik)ik.value=item.incomeKind||'business';if(ibl)","if(ik)ik.value=item.incomeKind||'business';var kip=document.getElementById('khameneiIncomePattern');if(kip)kip.value=item.khameneiIncomePattern||'';if(ibl)");
once(hp,"version: '2026-12-07-sistani-fiscal-ledger-2.38.172'","version: '2026-12-08-sistani-fiscal-ledger-2.38.176'");
once('package.json','"version": "2.38.172"','"version": "2.38.176"');
once('app/build.gradle',"versionCode 218; versionName '2.38.172'","versionCode 219; versionName '2.38.176'");
once('android/app/build.gradle',"versionCode 218; versionName '2.38.172'","versionCode 219; versionName '2.38.176'");
let v=read('scripts/validate-source.cjs');v=v.replaceAll("versionCode 218; versionName '2.38.172'","versionCode 219; versionName '2.38.176'").replaceAll("'2.38.172'","'2.38.176'").replaceAll('Khoms 2.38.172 source validation: PASS','Khoms 2.38.176 source validation: PASS');write('scripts/validate-source.cjs',v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+name;let t=read(p);t=t.replaceAll('2\\.38\\.172','2\\.38\\.176').replaceAll('2.38.172','2.38.176').replaceAll('versionCode 218','versionCode 219').replaceAll('2026-12-07-sistani-fiscal-ledger-2.38.172','2026-12-08-sistani-fiscal-ledger-2.38.176');write(p,t);}
once('.github/scripts/test-sistani-rule-version-v2.38.96.cjs',\"2026-12-07-sistani-fiscal-ledger-2.38.103\",\"2026-12-08-sistani-fiscal-ledger-2.38.176\");\nonce('.github/scripts/smoke-test-android.sh','versionName=2.38.172','versionName=2.38.176');
console.log('Khamenei income-pattern UI and release metadata v2.38.176 applied');
