'use strict';
const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 s=once(s,"{ id: 'javadi', name: 'آیت‌الله جوادی آملی', status: 'not_verified', description: 'صفحه اختصاصی این مرجع محفوظ است؛ بسته مستقل احکام خمس هنوز تأیید نشده است.' },","{ id: 'javadi', name: 'آیت‌الله جوادی آملی', status: 'not_verified', description: 'آرشیو رسمی دفتر مرجعیت و استفتائات خمس شناسایی و چندین پاسخ مستقل ممیزی شده است؛ موتور محاسبه هنوز استخراج، آزمون و تأیید نشده است.', source: 'https://javadi.esra.ir/fa/-/categories/384791' },",'link official Javadi Amoli khums archive');
 s=once(s,'نسخه ۲٫۳۸٫۸۴','نسخه ۲٫۳۸٫۸۵','update displayed version');
 return s;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.84')throw new Error('Unexpected package version '+p.version);p.version='2.38.85';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 130; versionName '2.38.84'","versionCode 131; versionName '2.38.85'",f));
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 130; versionName '2.38.84'","versionCode 131; versionName '2.38.85'").replaceAll("'2.38.84'","'2.38.85'").replaceAll('2.38.84','2.38.85').replaceAll('۲٫۳۸٫۸۴','۲٫۳۸٫۸۵').replace("assert(html.includes(\"source: 'https://alshirazi.org/library-item/180?langs=AR'\"), 'Official Sadeq Shirazi source must be linked to its own independent profile');","assert(html.includes(\"source: 'https://alshirazi.org/library-item/180?langs=AR'\"), 'Official Sadeq Shirazi source must be linked to its own independent profile');\nassert(html.includes(\"source: 'https://javadi.esra.ir/fa/-/categories/384791'\"), 'Official Javadi Amoli khums archive must be linked to its own profile');"));
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۸۴','۲٫۳۸٫۸۵').replaceAll('2.38.84','2.38.85');if(after!==before)fs.writeFileSync(f,after);}
fs.writeFileSync('BUILD_STATUS.md',`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۵

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۴؛ ثبت ۵۱ نوع قلم در ۱۵ پوشه مرجع و بازیابی جزئیات ویرایش آزموده شد.
- اصلاح ۲٫۳۸٫۸۵: پیوند آرشیو رسمی استفتائات خمس دفتر آیت‌الله جوادی آملی به پروفایل مستقل ایشان افزوده شد؛ محاسبه همچنان مسدود است.
- ممیزی رسمی اولیه: درآمد، سرمایه، مهریه، پس‌انداز، بدهی، وام، شهریه، درآمد زن، جهیزیه و ودیعه منزل.
- موتور سیستانی جزئی است؛ موتورهای دیگر مراجع هنوز کامل و تأییدشده نیستند.
`);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۵

- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۴؛ آزمون جامع ثبت و ویرایش اقلام موفق.
- ۲٫۳۸٫۸۵: منبع رسمی آرشیو استفتائات خمس جوادی آملی به پروفایل مستقل افزوده شد.
- پرونده ممیزی مستقل: MARJA_AUDIT_JAVADI_AMOLI_FA.md.
- قواعد سرمایه، مهریه، پس‌انداز، بدهی، وام و شهریه با منبع رسمی استخراج اولیه شده‌اند؛ موتور مستقل هنوز فعال نیست.
`);
console.log('Applied v2.38.85 official Javadi Amoli source link.');
