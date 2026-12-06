'use strict';
const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 s=once(s,"{ id: 'sadeq_shirazi', name: 'آیت‌الله سید صادق حسینی شیرازی', status: 'not_verified', description: 'این پرونده مربوط به آیت‌الله سید صادق شیرازی است و با آیت‌الله مکارم شیرازی یکی نیست؛ قواعد مستقل هنوز بررسی و تأیید نشده‌اند.' },","{ id: 'sadeq_shirazi', name: 'آیت‌الله سید صادق حسینی شیرازی', status: 'not_verified', description: 'منابع رسمی جامع المسائل الشرعية و بیان الفقه؛ الخمس شناسایی و ممیزی اولیه شده‌اند؛ موتور مستقل هنوز استخراج، آزمون و تأیید نشده و محاسبه خودکار مسدود است.', source: 'https://alshirazi.org/library-item/180?langs=AR' },",'link official Sadeq Shirazi source without merging with Makarem');
 s=once(s,'نسخه ۲٫۳۸٫۸۲','نسخه ۲٫۳۸٫۸۳','update displayed version');
 return s;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.82')throw new Error('Unexpected package version '+p.version);p.version='2.38.83';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 128; versionName '2.38.82'","versionCode 129; versionName '2.38.83'",f));
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 128; versionName '2.38.82'","versionCode 129; versionName '2.38.83'").replaceAll("'2.38.82'","'2.38.83'").replaceAll('2.38.82','2.38.83').replaceAll('۲٫۳۸٫۸۲','۲٫۳۸٫۸۳').replace("assert(html.includes(\"source: 'https://www.leader.ir/fa/book/215/احکام-خمس'\"), 'Official Khamenei source must be linked to its own profile');","assert(html.includes(\"source: 'https://www.leader.ir/fa/book/215/احکام-خمس'\"), 'Official Khamenei source must be linked to its own profile');\nassert(html.includes(\"source: 'https://alshirazi.org/library-item/180?langs=AR'\"), 'Official Sadeq Shirazi source must be linked to its own independent profile');"));
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۸۲','۲٫۳۸٫۸۳').replaceAll('2.38.82','2.38.83');if(after!==before)fs.writeFileSync(f,after);}
fs.writeFileSync('BUILD_STATUS.md',`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۳

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۲؛ Android و Windows CI موفق و APK روی شبیه‌ساز نصب و اجرا شد.
- ۵۲ آزمون محلی موفق؛ جداسازی پوشه‌ها و توضیح قواعد مراجع غیرسیستانی آزموده شده است.
- اصلاح ۲٫۳۸٫۸۳: منبع رسمی «جامع المسائل الشرعية» برای پروفایل مستقل سید صادق شیرازی پیوند داده شد؛ پروفایل او با مکارم ادغام نشده و محاسبه همچنان مسدود است.
- موتور سیستانی جزئی است؛ موتورهای دیگر مراجع هنوز کامل و تأییدشده نیستند.
`);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۳

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۲؛ Android و Windows موفق.
- ۲٫۳۸٫۸۳: پیوند رسمی جامع المسائل الشرعية به پروفایل مستقل سید صادق شیرازی افزوده شد؛ از مکارم جدا باقی می‌ماند.
- پرونده ممیزی مستقل سید صادق شیرازی: MARJA_AUDIT_SADEQ_SHIRAZI_FA.md.
- محاسبه خودکار او هنوز فعال نیست؛ اختلاف دیدگاه هدیه، ارث، مهریه، مبدأ سال و مؤونه باید مسئله‌به‌مسئله استخراج شود.
- سایر مراجع نیز تا تکمیل بسته مستقل و آزمون‌های مرزی مسدود می‌مانند.
`);
console.log('Applied v2.38.83 official Sadeq Shirazi source link.');
