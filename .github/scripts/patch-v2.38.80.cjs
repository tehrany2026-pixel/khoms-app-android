'use strict';
const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>once(s,'نسخه ۲٫۳۸٫۷۹','نسخه ۲٫۳۸٫۸۰','update in-app version'));
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.79')throw new Error('Unexpected package version '+p.version);p.version='2.38.80';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 125; versionName '2.38.79'","versionCode 126; versionName '2.38.80'",f));
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 125; versionName '2.38.79'","versionCode 126; versionName '2.38.80'").replaceAll("'2.38.79'","'2.38.80'").replaceAll('2.38.79','2.38.80').replaceAll('۲٫۳۸٫۷۹','۲٫۳۸٫۸۰'));
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۷۹','۲٫۳۸٫۸۰').replaceAll('2.38.79','2.38.80');if(after!==before)fs.writeFileSync(f,after);}
const build=`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۰

- سورس: 2.38.80؛ Android versionCode: 126.
- آزمون زمان‌اجرای پوشه‌ها: ایجاد سال و ثبت قلم در هر یک از ۱۵ پرونده مرجع، بازخوانی داده ذخیره‌شده و بازگشت امن هنگام شکست ذخیره‌سازی.
- ۴۹ آزمون رگرسیون قبلی به‌علاوه آزمون زمان‌اجرای پوشه‌ها باید در CI اجرا شوند.
- محاسبه خودکار فقط برای آیت‌الله سیستانی با پوشش جزئی/محافظه‌کارانه فعال است؛ هیچ مرجع دیگر نباید از قواعد سیستانی استفاده کند.
- نصب واقعی روی گوشی کاربر و تأیید فقهی متخصص هنوز لازم است.
- داده‌ها محلی‌اند؛ پیش از به‌روزرسانی از اطلاعات نسخه نصب‌شده پشتیبان تهیه شود.
`;
fs.writeFileSync('BUILD_STATUS.md',build);
const checkpoint=`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۰

- نسخه سورس: 2.38.80؛ Android versionCode 126.
- وصله 2.38.79 از انتقال سال‌های دارای اطلاعات به مرجع دیگر جلوگیری می‌کند.
- آزمون زمان‌اجرای 2.38.80 ایجاد سال و ثبت قلم در تمام ۱۵ پرونده مرجع را با ذخیره واقعی و rollback آزمایش می‌کند.
- موتور سایر مراجع عمداً مسدود است تا بسته مستقل و مستند هر مرجع ساخته و آزموده شود.
- موتور سیستانی نیز جزئی و محافظه‌کارانه است و برای همه فروعات حکم قطعی صادر نمی‌کند.
- فایل نصب نسخه جدید فقط پس از موفقیت CI و تأیید امضا/ساخت قابل تحویل است.
`;
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',checkpoint);
const readme=`# نرم‌افزار مدیریت و محاسبه خمس — نسخه ۲٫۳۸٫۸۰

برنامه اندروید و ویندوز با رابط فارسی، پرونده اشخاص، پوشه جداگانه سال خمسی برای مراجع، ثبت اقلام، پشتیبان‌گیری و بازیابی.

## محدودیت محاسبه
محاسبه مستقل آیت‌الله سیستانی فقط به‌صورت جزئی و محافظه‌کارانه فعال است. پوشه و ثبت اقلام سایر مراجع فعال است، اما محاسبه خودکار آن‌ها تا استخراج و آزمون بسته قواعد مستقل مسدود می‌ماند. خروجی موارد ناقص یا مبهم مجوز پرداخت یا حکم قطعی نیست.

پیش از نصب به‌روزرسانی، از اطلاعات برنامه نسخه پشتیبان بگیرید. داده‌ها محلی هستند و همگام‌سازی ابری خودکار ندارند.
`;
fs.writeFileSync('README_FA.md',readme);
console.log('Applied v2.38.80 runtime verification for all marja folders.');
