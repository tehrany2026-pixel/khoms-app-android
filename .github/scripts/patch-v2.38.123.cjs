'use strict';
const fs=require('node:fs');
function read(p){if(!fs.existsSync(p))throw new Error('Missing '+p);return fs.readFileSync(p,'utf8');}
function write(p,s){fs.writeFileSync(p,s);}
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected one match, got '+n);write(p,s.replace(a,b));}
const html='app/src/main/assets/index.html';
once(html,"if(typeof m.socially_dishonoring_without_it!=='boolean')return {status:'review',reason:'باید مشخص شود تهیه نکردن کفن عرفاً موجب کسر شأن است یا خیر.'};if(m.socially_dishonoring_without_it)return {status:'excluded',reason:'تهیه کفن در حد شأن عرفی مؤونه محسوب می‌شود و خمس ندارد (مسئله 611).'};","var socialStatus=typeof m.socially_dishonoring_without_it==='boolean'?m.socially_dishonoring_without_it:(m.kafan_social_status==='yes'?true:m.kafan_social_status==='no'?false:null);if(socialStatus===null)return {status:'review',reason:'باید مشخص شود تهیه نکردن کفن عرفاً موجب کسر شأن است یا خیر.'};if(socialStatus)return {status:'excluded',reason:'تهیه کفن در حد شأن عرفی مؤونه محسوب می‌شود و خمس ندارد (مسئله 611).'};");
once(html,
"else if(!pDate||!iDate||pDate<iDate||!period.startISO||!period.dueISO||pDate<period.startISO||pDate>=period.dueISO)reason='تاریخ خرید باید معتبر، پس از درآمد متصل و داخل همان دوره خمسی باشد.';",
"else if(!pDate||!iDate||day(pDate)===null||day(iDate)===null||day(pDate)<=day(iDate)||day(pDate)>current().day||!period.startISO||!period.dueISO||pDate<period.startISO||pDate>=period.dueISO)reason='تاریخ خرید باید معتبر، پس از روز مالکیت درآمد متصل، غیرآینده و داخل همان دوره خمسی باشد؛ خرید در همان روزِ درآمد به‌علت نامشخص بودن ترتیب زمانی نیازمند بررسی است.';");
for(const p of ['app/build.gradle','android/app/build.gradle'])once(p,"versionCode 168; versionName '2.38.122'","versionCode 169; versionName '2.38.123'");
once('package.json','"version": "2.38.122"','"version": "2.38.123"');
let v=read('scripts/validate-source.cjs').replaceAll("versionCode 168; versionName '2.38.122'","versionCode 169; versionName '2.38.123'").replaceAll("'2.38.122'","'2.38.123'").replaceAll('Khoms 2.38.122 source validation','Khoms 2.38.123 source validation');write('scripts/validate-source.cjs',v);
once('.github/scripts/smoke-test-android.sh','versionName=2.38.122','versionName=2.38.123');
for(const p of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-release-version-')&&x.endsWith('.cjs'))){const f='.github/scripts/'+p;write(f,read(f).replaceAll('2.38.122','2.38.123').replaceAll('versionCode 168','versionCode 169'));}
write('AUDIT_GAPS_FA.md',read('AUDIT_GAPS_FA.md')+'\n\n## اصلاح نسخه ۲٫۳۸٫۱۲۳ — کنترل تاریخ خرید مال متصل به درآمد\n- تاریخ خرید دارایی با تقویم واقعی اعتبارسنجی می‌شود؛ تاریخ نامعتبر، تاریخ آینده و تاریخ خارج از دوره خمسی از محاسبه قطعی کنار گذاشته می‌شوند.\n- خرید باید در روزی پس از تاریخ مالکیت درآمد متصل باشد؛ اگر هر دو در یک روز ثبت شده باشند، چون ساعت خرید ثبت نمی‌شود و ترتیب زمانی معلوم نیست، پرونده به بررسی ارجاع می‌شود.\n- این محافظه‌کاری مانع آن است که خریدِ پیش از تحقق درآمد به اشتباه از درآمد بعدی کسر شود.\n');
console.log('Applied v2.38.123 strict asset purchase date validation.');