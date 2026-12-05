'use strict';
const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 s=once(s,"calculationActive = /سیستانی/.test(y.marja)","calculationActive = marjaProfileFor(y.marja).id === 'sistani'",'use exact marja profile id for calculation button');
 s=once(s,"{ id: 'khamenei', name: 'آیت‌الله خامنه‌ای', status: 'not_verified', description: 'صفحه اختصاصی این مرجع محفوظ است؛ بسته مستقل احکام خمس هنوز در این نسخه استخراج، تطبیق و تأیید نشده است.' },","{ id: 'khamenei', name: 'آیت‌الله خامنه‌ای', status: 'not_verified', description: 'متن رسمی کتاب احکام خمس شناسایی و بخش‌های اصلی آن ممیزی شده است؛ موتور مستقل هنوز پیاده‌سازی و آزمون نشده و محاسبه خودکار مسدود است.', source: 'https://www.leader.ir/fa/book/215/احکام-خمس' },",'record official Khamenei source audit status');
 s=once(s,"(active?'<p>قواعد ثبت‌شده: '+rules.length+'؛ این تعداد به معنای پوشش کامل همه فروع نیست.</p><a href=\"'+esc(baseProfile.source||'#')+'\" target=\"_self\" rel=\"noopener noreferrer\">منبع رسمی احکام خمس این مرجع</a>':'<div class=\"warn\"><b>محاسبه خودکار این مرجع هنوز فعال نیست.</b><br>می‌توانید اطلاعات و سال‌های خمسی این مرجع را ثبت و ویرایش کنید؛ اما تا تکمیل پژوهش مستقل، نتیجه محاسبه صادر نمی‌شود و احکام مرجع دیگری به این پرونده منتقل نخواهد شد.</div>')","(active?'<p>قواعد ثبت‌شده: '+rules.length+'؛ این تعداد به معنای پوشش کامل همه فروع نیست.</p>':'<div class=\"warn\"><b>محاسبه خودکار این مرجع هنوز فعال نیست.</b><br>می‌توانید اطلاعات و سال‌های خمسی این مرجع را ثبت و ویرایش کنید؛ اما تا تکمیل پژوهش مستقل، نتیجه محاسبه صادر نمی‌شود و احکام مرجع دیگری به این پرونده منتقل نخواهد شد.</div>')+(baseProfile.source?'<p><a href=\"'+esc(baseProfile.source)+'\" target=\"_self\" rel=\"noopener noreferrer\">منبع رسمی احکام خمس این مرجع</a></p>':'')",'show official source link for audited non-active marja');
 s=once(s,'نسخه ۲٫۳۸٫۸۱','نسخه ۲٫۳۸٫۸۲','update displayed version');
 return s;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.81')throw new Error('Unexpected package version '+p.version);p.version='2.38.82';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 127; versionName '2.38.81'","versionCode 128; versionName '2.38.82'",f));
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 127; versionName '2.38.81'","versionCode 128; versionName '2.38.82'").replaceAll("'2.38.81'","'2.38.82'").replaceAll('2.38.81','2.38.82').replaceAll('۲٫۳۸٫۸۱','۲٫۳۸٫۸۲').replace("assert(html.includes('calculationActive = /سیستانی/.test(y.marja)'), 'Non-Sistani records must be enabled without enabling unverified calculation');","assert(html.includes(\"calculationActive = marjaProfileFor(y.marja).id === 'sistani'\"), 'Non-Sistani records must be enabled without enabling unverified calculation');\nassert(html.includes(\"source: 'https://www.leader.ir/fa/book/215/احکام-خمس'\"), 'Official Khamenei source must be linked to its own profile');"));
const marjaTest='.github/scripts/test-marja-rule-isolation-v2.38.81.cjs';if(fs.existsSync(marjaTest)){let t=fs.readFileSync(marjaTest,'utf8').replace('calculationActive = /سیستانی/.test(y.marja)',"calculationActive = marjaProfileFor(y.marja).id === 'sistani'");fs.writeFileSync(marjaTest,t);}
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۸۱','۲٫۳۸٫۸۲').replaceAll('2.38.81','2.38.82');if(after!==before)fs.writeFileSync(f,after);}
fs.writeFileSync('BUILD_STATUS.md',`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۲

- نسخه ۲٫۳۸٫۸۱: ساخت Android و Windows و نصب/اجرای APK روی شبیه‌ساز Android 35 موفق شد.
- ۵۱ آزمون محلی موفق؛ جداسازی قواعد و پوشه‌های ۱۵ مرجع آزموده شده است.
- اصلاح ۲٫۳۸٫۸۲: دکمه محاسبه فقط بر اساس شناسه دقیق پروفایل سیستانی نمایش داده می‌شود؛ صفحه خامنه‌ای پیوند منبع رسمی ممیزی‌شده را نشان می‌دهد.
- محاسبه خودکار سایر مراجع هنوز فعال نیست؛ ممیزی منبع به معنای تکمیل موتور نیست.
`);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۲

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۱؛ Android و Windows موفق.
- ۲٫۳۸٫۸۲: اصلاح تشخیص دقیق پروفایل برای نمایش دکمه محاسبه؛ افزودن پیوند منبع رسمی به صفحه خامنه‌ای.
- منبع رسمی خامنه‌ای ممیزی شده اما موتور مستقل هنوز فعال نشده است.
- محاسبه سیستانی همچنان جزئی و محافظه‌کارانه است؛ سایر مراجع محاسبه مستقل ندارند.
`);
console.log('Applied v2.38.82 exact profile detection and Khamenei source link.');
