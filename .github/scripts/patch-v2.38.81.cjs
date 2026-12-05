'use strict';
const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>once(s,'نسخه ۲٫۳۸٫۸۰','نسخه ۲٫۳۸٫۸۱','update displayed version'));
edit('app/src/main/assets/index.html',s=>{
  s=once(s,"var rr=ruleFor(y.marja,x.type);return `<div class=\"item\"><b>${i+1}. ${esc(typeName(x.type))}</b>","var rr=ruleFor(y.marja,x.type),profile=marjaProfileFor(y.marja);return `<div class=\"item\"><b>${i+1}. ${esc(typeName(x.type))}</b>",'bind displayed item explanation to selected marja');
  s=once(s,"${rr?ruleSourceHtml(rr):'<span class=\"muted\">پرسش‌های لازم برای روشن شدن شرایط: '+(x.type==='business_expense'?", "${rr?ruleSourceHtml(rr):profile.id!=='sistani'?'<span class=\"muted\">این قلم در پرونده ثبت شده است؛ قواعد مستقل این مرجع هنوز استخراج و تأیید نشده‌اند و هیچ نتیجه‌ای از قواعد مرجع دیگر برای آن نمایش داده نمی‌شود.</span>':'<span class=\"muted\">پرسش‌های لازم برای روشن شدن شرایط: '+(x.type==='business_expense'?",'prevent cross-marja rule explanations');
  const old="function calcYear() {\n    var e_5, _a;\n    var p = db.people.find(function (x) { return x.id === state.personId; }), y = p.years.find(function (x) { return x.id === state.yearId; }), r = RULES.sistani;";
  const next="function calcYear() {\n    var e_5, _a;\n    var p = db.people.find(function (x) { return x.id === state.personId; });\n    if (!p) return alert('پرونده شخص پیدا نشد.');\n    var y = p.years.find(function (x) { return x.id === state.yearId; });\n    if (!y) return alert('سال خمسی پیدا نشد.');\n    if (marjaProfileFor(y.marja).id !== 'sistani') return alert('برای این مرجع هنوز موتور مستقل و تأییدشده فعال نیست؛ هیچ قاعده‌ای از مرجع دیگر اعمال نمی‌شود.');\n    var r = RULES.sistani;";
  s=once(s,old,next,'move marja calculation guard to function entry');
  s=once(s,"    if (!y || marjaProfileFor(y.marja).id !== 'sistani')\n        return alert('برای مرجع انتخاب‌شده در این سال، موتور محاسبه مستقل و تأییدشده‌ای فعال نیست. هیچ قاعده‌ای از مرجع دیگر اعمال نشد.');\n",'','remove late calculation guard');
  return s;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.80')throw new Error('Unexpected package version '+p.version);p.version='2.38.81';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 126; versionName '2.38.80'","versionCode 127; versionName '2.38.81'",f));
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 126; versionName '2.38.80'","versionCode 127; versionName '2.38.81'").replaceAll("'2.38.80'","'2.38.81'").replaceAll('2.38.80','2.38.81').replaceAll('۲٫۳۸٫۸۰','۲٫۳۸٫۸۱'));
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۸۰','۲٫۳۸٫۸۱').replaceAll('2.38.80','2.38.81');if(after!==before)fs.writeFileSync(f,after);}
fs.writeFileSync('BUILD_STATUS.md',`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۱

- نسخه ۲٫۳۸٫۸۰: ساخت اندروید و ویندوز، تأیید امضای APK، نصب و اجرای APK روی شبیه‌ساز Android 35 موفق شد.
- آزمون زمان‌اجرای ثبت سال و قلم در هر ۱۵ پرونده مرجع و بازگشت امن هنگام شکست ذخیره‌سازی موفق شد.
- اصلاح ۲٫۳۸٫۸۱: توضیح هر قلم در پرونده مرجع غیرسیستانی دیگر از موتور تصمیم سیستانی خوانده نمی‌شود؛ کنترل مرجع در ابتدای تابع محاسبه انجام می‌شود.
- موتور محاسبه مستقل مراجع غیر از سیستانی هنوز فعال نشده است. موتور سیستانی نیز پوشش جزئی و محافظه‌کارانه دارد.
- داده‌ها محلی‌اند؛ پیش از نصب به‌روزرسانی، نسخه پشتیبان تهیه شود.
`);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۱

- آخرین نسخه ساخت تأییدشده: ۲٫۳۸٫۸۰؛ Android versionCode 126.
- CI نسخه ۲٫۳۸٫۸۰: Android و Windows موفق؛ APK با apksigner تأیید و روی شبیه‌ساز Android 35 نصب و اجرا شد.
- آزمون زمان‌اجرای پوشه‌ها: ایجاد سال و ثبت قلم در ۱۵ مرجع و بازگشت امن در شکست ذخیره‌سازی موفق.
- اصلاح ۲٫۳۸٫۸۱: جلوگیری از نمایش توضیح/نتیجه قواعد سیستانی در پرونده سایر مراجع؛ کنترل مرجع پیش از اجرای هر بخش از محاسبه.
- هیچ مرجع دیگری هنوز موتور محاسبه مستقل تأییدشده ندارد؛ فعال‌سازی بدون قواعد و آزمون‌های مستقل ممنوع است.
`);
console.log('Applied v2.38.81: no cross-marja decision text; early calculation guard.');
