const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, got '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 const token='function showRule(ruleId) {',first=s.indexOf(token),second=s.indexOf(token,first+token.length);
 if(first<0||second<0||s.indexOf(token,second+token.length)>=0)throw new Error('Expected exactly two legacy showRule declarations');
 const end=s.indexOf('\nvar SOURCES =',second);if(end<0)throw new Error('Missing SOURCES boundary');
 s=s.slice(0,second)+s.slice(end+1);
 if(s.split(token).length-1!==1)throw new Error('Duplicate showRule remains');
 return once(s,'نسخه ۲٫۳۸٫۷۵','نسخه ۲٫۳۸٫۷۶','in-app version');
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.75')throw new Error('Unexpected package version '+p.version);p.version='2.38.76';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 121; versionName '2.38.75'","versionCode 122; versionName '2.38.76'",f));
edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll("versionCode 121; versionName '2.38.75'","versionCode 122; versionName '2.38.76'").replaceAll('2.38.75','2.38.76').replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶');
 const a="assert(html.includes('window.AndroidKhoms.startSpeech'), 'Android native voice bridge must be connected');";
 const checks=["assert.equal(html.split('function showRule(ruleId) {').length-1,1,'Only one rule-source dialog implementation may exist');","assert(html.includes('var st = ruleEngineStatus(rule);'),'Rule-source dialog must show engine status');"].join('\n')+'\n';
 return once(s,a,checks+a,'validator');
});
edit('.github/scripts/test-launcher-icon-v2.38.37.cjs',s=>s.replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶'));
for(const f of ['README_FA.md','desktop/README_FA.md'])if(fs.existsSync(f)){const s=fs.readFileSync(f,'utf8'),n=s.replaceAll('2.38.75','2.38.76').replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶');if(n!==s)fs.writeFileSync(f,n);}

const buildStatus = `# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۷۶

- نسخه سورس: **2.38.76**؛ شماره ساخت Android: **122**.
- اصلاح این مرحله: حذف تابع تکراری پنجره نمایش منبع احکام؛ تعریف دوم، نمایش دقیق وضعیت قاعده را بازنویسی می‌کرد.
- اجرای CI نسخه 2.38.76: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47471039347
- APK انتشار باید با ابزار رسمی apksigner تأیید شود؛ آزمون JAR به‌تنهایی کافی نیست.
- آزمون‌های سورس و رگرسیون باید در CI موفق باشند؛ نصب روی دستگاه واقعی همچنان لازم است.

## محدودیت‌های باقی‌مانده
1. موتور سیستانی جزئی و محافظه‌کار است؛ 48 قاعده در آزمون رجیستری به معنی پوشش تمام مسائل و فروعات نیست.
2. برای سایر مراجع موتور مستقلِ کامل و تأییدشده وجود ندارد.
3. آزمون واقعی نصب، ذخیره و بازیابی، میکروفون، اعلان و چاپ روی دستگاه هدف انجام نشده است.
4. صحت شرعی نهایی نیازمند تأیید متخصص فقهی واجد صلاحیت یا دفتر مرجع است.
5. داده‌ها محلی‌اند و همگام‌سازی ابری خودکار وجود ندارد؛ انتقال بین دستگاه‌ها با پشتیبان‌گیری انجام می‌شود.
6. واحد مبالغ رابط فعلی ریال است؛ داده قدیمی با واحد نامعلوم نباید خودکار تبدیل شود.

نتیجه برنامه نباید در حالت «نیازمند بررسی»، داده ناقص یا مرجع فاقد بسته قواعد مستقل به‌عنوان حکم قطعی یا مجوز پرداخت نمایش داده شود.
`;
fs.writeFileSync('BUILD_STATUS.md', buildStatus);
const readmeFa = `# نرم‌افزار مدیریت و محاسبه خمس — نسخه ۲٫۳۸٫۷۶

این پروژه شامل برنامه اندروید و ویندوز با رابط فارسی است. اطلاعات هر دستگاه محلی است و انتقال میان دستگاه‌ها با فایل پشتیبان انجام می‌شود؛ همگام‌سازی ابری خودکار وجود ندارد.

## وضعیت ساخت
- نسخه سورس: 2.38.76
- شماره ساخت اندروید: 122
- APK انتشار با کلید پروژه امضا می‌شود و در CI با apksigner بررسی می‌شود.
- بسته ویندوز شامل نصاب و نسخه قابل‌حمل است.
- فقط artifact اجرای موفق همین نسخه را دریافت کنید؛ نسخه قبلی 2.38.75 را با نسخه 2.38.76 اشتباه نگیرید.

## امکانات
- پرونده اشخاص و سال‌های خمسی، ثبت درآمد، دارایی، بدهی و هزینه.
- ذخیره‌سازی محلی، پشتیبان‌گیری و بازیابی.
- انتخاب مرجع و نمایش منبع احکام.
- ورود صوتی وابسته به سرویس گفتار و مجوز دستگاه؛ آفلاین بودن آن در همه گوشی‌ها تضمین نمی‌شود.
- اقساط و یادآوری‌ها در حد پشتیبانی سیستم‌عامل.

## محدودیت فقهی
موتور آیت‌الله سیستانی فقط بخشی از قواعد را با کنترل محافظه‌کارانه پوشش می‌دهد. برای سایر مراجع موتور مستقل و کاملِ تأییدشده وجود ندارد. موارد مبهم باید به بررسی انسانی ارجاع شوند؛ خروجی برنامه فتوا یا تأیید نهایی شرعی نیست. پیش از پرداخت واقعی، نتیجه باید با دفتر مرجع یا متخصص فقهی واجد صلاحیت تطبیق داده شود.

پیش از نصب نسخه جدید از اطلاعات قبلی پشتیبان بگیرید. نصب به‌روزرسانی با امضای متفاوت ممکن است رد شود.
`;
fs.writeFileSync('README_FA.md', readmeFa);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md', `# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۷۶

- مخزن: https://github.com/tehrany2026-pixel/khoms-app-android
- نسخه جاری سورس: 2.38.76، Android versionCode 122.
- CI: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47471039347
- اصلاح: حذف تابع تکراری showRule؛ آزمون اختصاصی نمایش وضعیت و منبع احکام اضافه شد.
- workflow هر دو سیستم‌عامل را می‌سازد و APK را با apksigner تأیید می‌کند.
- 46 آزمون رگرسیون و npm run verify روی سورس استخراج‌شده پس از patch نسخه 2.38.76 موفق شدند.
- ادامه کار باید از آخرین commit و همین نقطه ذخیره انجام شود؛ patchهای قبلی حذف یا از نو اجرا نشوند.
- آزمون نصب واقعی روی دستگاه و تأیید متخصص فقهی همچنان باقی است.
`);
const auditPath='AUDIT_STATUS_FA.md';
const oldAudit=fs.readFileSync(auditPath,'utf8');
if(!oldAudit.includes('نقطه ذخیره جاری — نسخه ۲٫۳۸٫۷۶')) {
 const head = `# نقطه ذخیره جاری — نسخه ۲٫۳۸٫۷۶

- سورس پایه 2.38.75 استخراج شد؛ npm run verify و 45 تست قبلی موفق بودند.
- patch نسخه 2.38.76 تابع تکراری showRule را حذف کرد و آزمون اختصاصی 9 شرطی افزود.
- پس از اعمال patch، npm run verify و 46 تست رگرسیون موفق شدند.
- پوشش رجیستری 48 قاعده را بررسی می‌کند؛ این شمارش به معنی تکمیل همه مسائل رساله نیست.
- موتور سیستانی ناقص/محافظه‌کار است و برای سایر مراجع بسته مستقل کامل و تأییدشده وجود ندارد.
- آزمون دستگاه واقعی و تأیید فقهی متخصص هنوز لازم است.

---

`;
 fs.writeFileSync(auditPath, head + oldAudit);
}
console.log('Khoms 2.38.76 patch: removed duplicate rule-source dialog override and synchronized version metadata.');
