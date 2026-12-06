'use strict';
const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 s=once(s,"{ id: 'imam_khomeini', name: 'امام خمینی', status: 'not_verified', description: 'پرونده مستقل این مرجع افزوده شده است؛ قواعد خمس باید بر اساس متن رسمی و نسخه مشخص رساله ایشان جداگانه استخراج و آزمون شوند. محاسبه خودکار فعلاً غیرفعال است.' },","{ id: 'imam_khomeini', name: 'امام خمینی', status: 'not_verified', description: 'منابع اولیه رسمی مؤسسه تنظیم و نشر آثار امام خمینی و پاسخ‌های مستقیم درباره خمس شناسایی شده‌اند؛ استخراج کامل تحریر الوسیله و موتور مستقل هنوز تکمیل و آزمون نشده است.', source: 'https://qom.icpikw.ir/fa/c3_4287/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%D8%A7-%D8%A7%D9%85%D8%A7%D9%85/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%DB%8C%D8%B3%D8%AA-%D9%88%D8%AF%D9%88%D9%85-%D8%AF%DB%8C' },",'link official Imam Khomeini source');
 s=once(s,'نسخه ۲٫۳۸٫۸۵','نسخه ۲٫۳۸٫۸۶','update displayed version');
 return s;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.85')throw new Error('Unexpected package version '+p.version);p.version='2.38.86';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 131; versionName '2.38.85'","versionCode 132; versionName '2.38.86'",f));
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 131; versionName '2.38.85'","versionCode 132; versionName '2.38.86'").replaceAll("'2.38.85'","'2.38.86'").replaceAll('2.38.85','2.38.86').replaceAll('۲٫۳۸٫۸۵','۲٫۳۸٫۸۶').replace("assert(html.includes(\"source: 'https://javadi.esra.ir/fa/-/categories/384791'\"), 'Official Javadi Amoli khums archive must be linked to its own profile');","assert(html.includes(\"source: 'https://javadi.esra.ir/fa/-/categories/384791'\"), 'Official Javadi Amoli khums archive must be linked to its own profile');\nassert(html.includes(\"source: 'https://qom.icpikw.ir/fa/c3_4287/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%D8%A7-%D8%A7%D9%85%D8%A7%D9%85/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%DB%8C%D8%B3%D8%AA-%D9%88%D8%AF%D9%88%D9%85-%D8%AF%DB%8C'\"), 'Official Imam Khomeini source must be linked to its own profile');"));
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۸۵','۲٫۳۸٫۸۶').replaceAll('2.38.85','2.38.86');if(after!==before)fs.writeFileSync(f,after);}
fs.writeFileSync('BUILD_STATUS.md',`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۶

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۵؛ آزمون ثبت و ویرایش اقلام در همه پوشه‌ها موفق.
- اصلاح ۲٫۳۸٫۸۶: پیوند سند اولیه رسمی مؤسسه تنظیم و نشر آثار امام خمینی درباره خمس به پروفایل مستقل ایشان افزوده شد؛ محاسبه همچنان مسدود است.
- پرونده ممیزی مستقل: MARJA_AUDIT_IMAM_KHOMEINI_FA.md.
- موتور سیستانی جزئی است؛ موتورهای دیگر مراجع هنوز کامل و تأییدشده نیستند.
`);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۶

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۵.
- ۲٫۳۸٫۸۶: منبع اولیه رسمی مؤسسه تنظیم و نشر آثار امام خمینی به پروفایل مستقل امام خمینی افزوده شد.
- پرونده ممیزی مستقل: MARJA_AUDIT_IMAM_KHOMEINI_FA.md.
- حکم خروج وسیله از مؤونه، سرقفلی و قرض بانکی از منابع اولیه رسمی استخراج شده؛ استخراج کامل تحریر الوسیله و موتور مستقل هنوز باقی است.
`);
console.log('Applied v2.38.86 official Imam Khomeini source link.');
