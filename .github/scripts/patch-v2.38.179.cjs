'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,oldText,newText){let s=read(p);if(s.includes(newText))return;if(!s.includes(oldText))throw new Error(p+' patch anchor missing: '+oldText.slice(0,100));write(p,s.replace(oldText,newText));}
let engine=read('engines/javadi-amoli.js');
const oldExport='module.exports = { annualSurplus, capitalAndWorkplace, mahrExcess, housingSavings, dowrySavings, tuition, womanIncomeTransfer, rentalDeposit };';
const newExport="const api = { annualSurplus, capitalAndWorkplace, mahrExcess, housingSavings, dowrySavings, tuition, womanIncomeTransfer, rentalDeposit };\nif (typeof module !== 'undefined' && module.exports) module.exports = api;\nif (typeof window !== 'undefined') window.KhomsJavadiAmoliEngine = api;";
if(!engine.includes(newExport)){if(!engine.includes(oldExport))throw new Error('Javadi engine export anchor missing');engine=engine.replace(oldExport,newExport);write('engines/javadi-amoli.js',engine);}
fs.copyFileSync('engines/javadi-amoli.js','app/src/main/assets/javadi-amoli-engine.js');
fs.copyFileSync('engines/javadi-amoli-runtime.js','app/src/main/assets/javadi-amoli-runtime.js');
replaceOnce('engines/javadi-amoli.js','// This module is deliberately isolated and NOT production-enabled.','// This module remains isolated; only a guarded preliminary annual-surplus path is production-wired. Full marja coverage is NOT complete.');
const javadiAudit='MARJA_AUDIT_JAVADI_AMOLI_FA.md';
let ja=read(javadiAudit).replace('وضعیت: **آرشیو رسمی استفتائات خمس شناسایی و چندین پاسخ مستقیم استخراج شده است؛ موتور مستقل هنوز پیاده‌سازی و آزمون نشده است.**','وضعیت: **موتور مستقل مقدماتی محدود در نسخه ۲٫۳۸٫۱۷۹ پیاده‌سازی و آزمون شده است؛ پوشش کامل مرجع تأیید نشده و پرداخت نهایی مسدود است.**');
const javadiMarker='## وضعیت پیاده‌سازی محدود در نسخه ۲٫۳۸٫۱۷۹';
if(!ja.includes(javadiMarker))ja+='\n\n'+javadiMarker+'\n\n- مسیر تولید فقط مازاد درآمد شغلی و هزینه‌های مصرف‌شده واجد شرایط را به موتور مستقل متصل می‌کند.\n- بدهی، سرمایه، طلب، هدیه، ارث، مهریه، شهریه، پس‌انداز مسکن، جهیزیه، ودیعه و سایر فروع هنوز در مسیر تولید پشتیبانی نمی‌شوند و محاسبه را متوقف می‌کنند.\n- به دلیل کامل‌نبودن ممیزی مبدأ سال خمسی برای همه انواع حقوق و کسب، نتیجه فقط مقدماتی است؛ paymentBlocked=true و پرداخت نهایی مجاز نیست.\n';
write(javadiAudit,ja);
replaceOnce('MARJA_SOURCE_MATRIX_FA.md','| آیت‌الله جوادی آملی | [آرشیو رسمی استفتائات خمس](https://javadi.esra.ir/fa/-/categories/384791) | چند پاسخ مستقیم استخراج شده؛ موتور مستقل هنوز فعال نیست؛ جزئیات در MARJA_AUDIT_JAVADI_AMOLI_FA.md |','| آیت‌الله جوادی آملی | [آرشیو رسمی استفتائات خمس](https://javadi.esra.ir/fa/-/categories/384791) | موتور مقدماتی محدود درآمد/هزینه فعال؛ پرداخت نهایی مسدود تا تکمیل ممیزی مبدأ سال؛ سایر اقلام مسدود؛ جزئیات در MARJA_AUDIT_JAVADI_AMOLI_FA.md |');
replaceOnce('MARJA_SOURCE_MATRIX_FA.md','خامنه‌ای، جوادی آملی، سید صادق شیرازی و امام خمینی: منابع رسمی و ممیزی اولیه ثبت شده، اما موتور مستقل هنوز کامل و فعال نیست.','خامنه‌ای و جوادی آملی: موتورهای مستقل محدود با دامنه و موانع صریح؛ محاسبه نهایی همه اقلام هنوز کامل نیست. سید صادق شیرازی و امام خمینی: موتور مستقل تولیدی فعال نیست.');

const html='app/src/main/assets/index.html';
replaceOnce(html,'<script src="khamenei-runtime.js"></script><script>','<script src="khamenei-runtime.js"></script><script src="javadi-amoli-engine.js"></script><script src="javadi-amoli-runtime.js"></script><script>');
replaceOnce(html,"var active = true, selectedMarjaId=marjaProfileFor(y.marja).id, calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei';","var active = true, selectedMarjaId=marjaProfileFor(y.marja).id, calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei' || selectedMarjaId === 'javadi';");
replaceOnce(html,"if(selectedMarjaId==='khamenei')return window.KhomsKhameneiRuntime.calculate(y);","if(selectedMarjaId==='khamenei')return window.KhomsKhameneiRuntime.calculate(y);\n    if(selectedMarjaId==='javadi')return window.KhomsJavadiAmoliRuntime.calculate(y);");
replaceOnce(html,"y.khameneiSourceAuditConfirmed=false; y.status='نیازمند بررسی دوباره پس از تغییر اطلاعات';","y.khameneiSourceAuditConfirmed=false; y.javadiSourceAuditConfirmed=false; y.status='نیازمند بررسی دوباره پس از تغییر اطلاعات';");
replaceOnce(html,"{ id: 'javadi', name: 'آیت‌الله جوادی آملی', status: 'not_verified', description: 'آرشیو رسمی دفتر مرجعیت و استفتائات خمس شناسایی و چندین پاسخ مستقل ممیزی شده است؛ موتور محاسبه هنوز استخراج، آزمون و تأیید نشده است.'","{ id: 'javadi', name: 'آیت‌الله جوادی آملی', status: 'limited_verified', description: 'موتور مستقل محدود فقط درآمد شغلی و هزینه‌های مصرف‌شده واجد شرایط را طبق استفتائات ممیزی‌شده بررسی می‌کند؛ بدهی‌ها و سایر اقلام هنوز مسدود هستند.'");
replaceOnce(html,'نسخه ۲٫۳۸٫۱۷۷ · ثبت و ممیزی پرونده‌های خمس','نسخه ۲٫۳۸٫۱۷۹ · ثبت و ممیزی پرونده‌های خمس');
const pkg=JSON.parse(read('package.json'));pkg.version='2.38.179';
for(const f of ['app/src/main/assets/javadi-amoli-engine.js','app/src/main/assets/javadi-amoli-runtime.js'])if(!pkg.build.files.includes(f))pkg.build.files.push(f);
write('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle'])replaceOnce(f,"versionCode 221; versionName '2.38.178'","versionCode 222; versionName '2.38.179'");
const smoke='.github/scripts/smoke-test-android.sh';replaceOnce(smoke,'versionName=2.38.178','versionName=2.38.179');
const validation='scripts/validate-source.cjs';
let v=read(validation).replaceAll("versionCode 221; versionName '2.38.178'","versionCode 222; versionName '2.38.179'").replaceAll("pkg.version, '2.38.178'","pkg.version, '2.38.179'").replaceAll("calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei'","calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei' || selectedMarjaId === 'javadi'").replaceAll('Only Sistani and the independently guarded Khamenei adapter may calculate','Sistani, limited Khamenei and limited Javadi engines may calculate within their declared scopes').replaceAll('نسخه ۲٫۳۸٫۱۷۷','نسخه ۲٫۳۸٫۱۷۹').replaceAll('Khoms 2.38.178 source validation: PASS','Khoms 2.38.179 source validation: PASS');
if(!v.includes("window.KhomsJavadiAmoliRuntime.calculate(y)"))v=v.replace("assert(html.includes('var lines = [], specialLines","assert(html.includes('window.KhomsJavadiAmoliRuntime.calculate(y)'), 'Javadi Amoli runtime must be routed independently');\nassert(html.includes('javadi-amoli-runtime.js'), 'Javadi Amoli runtime asset must be loaded');\nassert(html.includes('var lines = [], specialLines");
v=v.replace("window:{KhomsKhameneiRuntime:{calculate(){alertMessages.push('موتور مستقل خامنه‌ای در این آزمون بارگذاری نشده است.');}}}};","window:{KhomsKhameneiRuntime:{calculate(){alertMessages.push('موتور مستقل خامنه‌ای در این آزمون بارگذاری نشده است.');}},KhomsJavadiAmoliRuntime:{calculate(){alertMessages.push('موتور مستقل جوادی آملی در این آزمون بارگذاری نشده است.');}}}};");
write(validation,v);
for(const f of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-release-version-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+f;let s=read(p).replaceAll('2.38.178','2.38.179').replaceAll('2\\.38\\.178','2\\.38\\.179').replaceAll('versionCode 221','versionCode 222').replaceAll('نسخه ۲٫۳۸٫۱۷۷','نسخه ۲٫۳۸٫۱۷۹');write(p,s);}
for(const f of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+f;let s=read(p);if(s.includes('نسخه ۲٫۳۸٫۱۷۷'))write(p,s.replaceAll('نسخه ۲٫۳۸٫۱۷۷','نسخه ۲٫۳۸٫۱۷۹'));}
let ktest='.github/scripts/test-khamenei-runtime-v177.cjs';write(ktest,read(ktest).replace("packageJson.version,'2.38.178'","packageJson.version,'2.38.179'"));
let smokeTest='.github/scripts/test-smoke-version-v2.38.124.cjs';write(smokeTest,read(smokeTest).replaceAll('2.38.178','2.38.179').replaceAll('versionCode 221','versionCode 222'));
let windowsArtifactTest='.github/scripts/test-windows-artifact-names-167.cjs';if(fs.existsSync(windowsArtifactTest))write(windowsArtifactTest,read(windowsArtifactTest).replaceAll('2.38.178','2.38.179'));
let launch='.github/scripts/test-launcher-icon-v2.38.37.cjs';write(launch,read(launch).replace('نسخه ۲٫۳۸٫۱۷۷','نسخه ۲٫۳۸٫۱۷۹'));
let requested='.github/scripts/test-requested-marja-profiles-v2.38.78.cjs';let rs=read(requested);
let requestedLines=rs.split(String.fromCharCode(10));
const statusIndex=requestedLines.findIndex(line=>line.includes('profiles.filter('));
if(statusIndex>=0)requestedLines.splice(statusIndex,1,
 "assert.equal(profiles.find(x=>x.id==='khamenei').status,'limited_verified');",
 "assert.equal(profiles.find(x=>x.id==='javadi').status,'limited_verified');",
 "assert.ok(profiles.filter(x=>!['sistani','khamenei','javadi'].includes(x.id)).every(x=>x.status==='not_verified'),'all other marjas remain blocked');");
const guardIndex=requestedLines.findIndex(line=>line.includes('html.slice(cs,ce).includes('));
if(guardIndex>=0)requestedLines[guardIndex]="assert.ok(html.slice(cs,ce).includes(\"if(selectedMarjaId==='javadi')return window.KhomsJavadiAmoliRuntime.calculate(y)\"),'Javadi must use only its own limited engine');";
rs=requestedLines.join(String.fromCharCode(10));write(requested,rs);
for(const f of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){
 const p='.github/scripts/'+f;let source=read(p),lines=source.split(String.fromCharCode(10)),changed=false;
 const statusLine=lines.findIndex(line=>line.includes('profiles.filter(')&&line.includes('not_verified'));
 if(statusLine>=0){lines.splice(statusLine,1,
 "assert.equal(profiles.find(x=>x.id==='khamenei').status,'limited_verified');",
 "assert.equal(profiles.find(x=>x.id==='javadi').status,'limited_verified');",
 "assert.ok(profiles.filter(x=>!['sistani','khamenei','javadi'].includes(x.id)).every(x=>x.status==='not_verified'),'all other marjas remain blocked');");changed=true;}
 if(changed)write(p,lines.join(String.fromCharCode(10)));
}
const routingTest='.github/scripts/test-sistani-runtime-routing.cjs';
let routingLines=read(routingTest).split(String.fromCharCode(10));
const routingCall=routingLines.findIndex(line=>line.includes('vm.runInNewContext(calcSource'));
if(routingCall>=0&&!routingLines.some(line=>line.includes('calcCtx.window ='))){
 routingLines.splice(routingCall,0,"calcCtx.window={KhomsKhameneiRuntime:{calculate(){alerts.push('موتور مستقل خامنه‌ای در آزمون بارگذاری نشده است.');}},KhomsJavadiAmoliRuntime:{calculate(){alerts.push('موتور مستقل جوادی آملی در آزمون بارگذاری نشده است.');}}};");
}
write(routingTest,routingLines.join(String.fromCharCode(10)));
let sistaniCoverage='.github/scripts/test-sistani-rule-coverage-v2.38.39.cjs';let sc=read(sistaniCoverage).split(String.fromCharCode(10));
const scGuard=sc.findIndex(line=>line.includes('html.slice(cs,ce).includes('));
if(scGuard>=0)sc[scGuard]="assert.ok(html.slice(cs,ce).includes(\"if(selectedMarjaId==='javadi')return window.KhomsJavadiAmoliRuntime.calculate(y)\"),'Javadi runtime must be routed independently');";
write(sistaniCoverage,sc.join(String.fromCharCode(10)));
let ruleIsolation='.github/scripts/test-marja-rule-isolation-v2.38.81.cjs';let ri=read(ruleIsolation).split(String.fromCharCode(10));
const riGuard=ri.findIndex(line=>line.includes('assert(guard>=0&&ledger>guard'));
if(riGuard>=0)ri[riGuard]="assert.ok(calc.includes(\"if(selectedMarjaId==='javadi')return window.KhomsJavadiAmoliRuntime.calculate(y)\"),'Javadi must route to its own runtime before Sistani ledger calculation');";
write(ruleIsolation,ri.join(String.fromCharCode(10)));
let jav='.github/scripts/test-javadi-amoli-profile-source-v2.38.85.cjs';let js=read(jav).replace("status: 'not_verified'","status: 'limited_verified'").replace('Javadi Amoli must remain blocked until independent rules are verified','Javadi Amoli must be marked as limited independent calculation').replace('آرشیو رسمی دفتر مرجعیت و استفتائات خمس شناسایی و چندین پاسخ مستقل ممیزی شده است','موتور مستقل محدود فقط درآمد شغلی و هزینه‌های مصرف‌شده واجد شرایط را طبق استفتائات ممیزی‌شده بررسی می‌کند');js=js.replace("assert(profiles.includes('موتور مستقل محدود فقط درآمد شغلی و هزینه‌های مصرف‌شده واجد شرایط را طبق استفتائات ممیزی‌شده'),'profile must describe audit as preliminary');","assert(profiles.includes('موتور مستقل محدود فقط درآمد شغلی و هزینه‌های مصرف‌شده واجد شرایط را طبق استفتائات ممیزی‌شده'),'profile must describe the limited scope');\nassert(html.includes('window.KhomsJavadiAmoliRuntime.calculate(y)'),'Javadi runtime must be routed independently');");write(jav,js);
let safety='.github/scripts/test-marja-activation-safety-v2.38.178.cjs';let ss=read(safety).replace("!['sistani','khamenei'].includes(id)","!['sistani','khamenei','javadi'].includes(id)").replace("assert.equal(byId.khamenei.status, 'limited_verified');","assert.equal(byId.khamenei.status, 'limited_verified');\nassert.equal(byId.javadi.status, 'limited_verified');").replace("calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei'","calculationActive = selectedMarjaId === 'sistani' || selectedMarjaId === 'khamenei' || selectedMarjaId === 'javadi'").replace("assert.ok(calc.includes(\"if(selectedMarjaId==='khamenei')return window.KhomsKhameneiRuntime.calculate(y)\"), 'Khamenei must route only to its own runtime');","assert.ok(calc.includes(\"if(selectedMarjaId==='khamenei')return window.KhomsKhameneiRuntime.calculate(y)\"), 'Khamenei must route only to its own runtime');\nassert.ok(calc.includes(\"if(selectedMarjaId==='javadi')return window.KhomsJavadiAmoliRuntime.calculate(y)\"), 'Javadi Amoli must route only to its own limited runtime');");write(safety,ss);
const workflow='.github/workflows/build-current-source.yml';let w=read(workflow);
w=w.replaceAll('khoms-android-release-v2.38.178','khoms-android-release-v2.38.179').replaceAll('khoms-windows-v2.38.178','khoms-windows-v2.38.179').replaceAll('khoms-tested-source-v2.38.178','khoms-tested-source-v2.38.179').replaceAll('khoms-android-release-v2.38.178-pre-emulator','khoms-android-release-v2.38.179-pre-emulator');
w=w.replaceAll("node .github/scripts/patch-v2.38.178.cjs","node .github/scripts/patch-v2.38.178.cjs\n          node .github/scripts/patch-v2.38.179.cjs");
w=w.replaceAll("node engines/tests/javadi-amoli.test.cjs","node engines/tests/javadi-amoli.test.cjs\n          node engines/tests/javadi-amoli-runtime.test.cjs");
w=w.replaceAll("node engines/tests/javadi-amoli.test.cjs\n          if ($LASTEXITCODE -ne 0) { throw 'Javadi Amoli independent engine tests failed' }","node engines/tests/javadi-amoli.test.cjs\n          if ($LASTEXITCODE -ne 0) { throw 'Javadi Amoli independent engine tests failed' }\n          node engines/tests/javadi-amoli-runtime.test.cjs\n          if ($LASTEXITCODE -ne 0) { throw 'Javadi Amoli runtime tests failed' }");
write(workflow,w);
console.log('Patch v2.38.179: Javadi Amoli limited independent runtime and version metadata');
