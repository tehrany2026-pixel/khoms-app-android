'use strict';
const fs=require('node:fs');
function read(p){if(!fs.existsSync(p))throw new Error('Missing '+p);return fs.readFileSync(p,'utf8');}
function write(p,s){fs.writeFileSync(p,s);}
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected one match, got '+n);write(p,s.replace(a,b));}
const html='app/src/main/assets/index.html';
const legacyTest='.github/scripts/test-issue604-611-year-end-value-v2.38.34.cjs';
let legacySource=read(legacyTest);
const oldKafanMarker="r=decide('کفن',{kafan_social_status:'yes',remaining_at_year_end:true,kafan_year_end_value:1000});";
const newKafanMarker="const kafanBase={kafan_purchase_source:'current_income',bought_with_current_year_income:true,kafan_used_for_deceased:'no',kafan_used_as_ihram_or_prayer:'no',remaining_at_year_end:true,kafan_year_end_value:1000};";
if(legacySource.includes(oldKafanMarker)){
 const begin=legacySource.indexOf(oldKafanMarker),end=legacySource.indexOf("assert.ok(html.includes('expense_asset_year_end_value')",begin);
 if(end<0)throw new Error('Legacy kafan test block end not found');
 const revised=newKafanMarker+"\nr=decide('کفن',{...kafanBase,kafan_social_status:'yes'});assert.equal(r.status,'excluded');\nr=decide('کفن',{...kafanBase,kafan_social_status:'no'});assert.equal(r.status,'taxable');assert.equal(r.base,1000);\nr=decide('کفن',{...kafanBase,kafan_social_status:'no',kafan_year_end_value:''});assert.equal(r.status,'review','purchase price must not replace missing kafan year-end value');\nr=decide('کفن',{...kafanBase,kafan_social_status:'no',remaining_at_year_end:false});assert.equal(r.status,'review');\nr=decide('کفن',{...kafanBase,kafan_social_status:undefined});assert.equal(r.status,'review','unknown social-status answer cannot be assumed no');\n";
 legacySource=legacySource.slice(0,begin)+revised+legacySource.slice(end);write(legacyTest,legacySource);
}else if(!legacySource.includes(newKafanMarker))throw new Error('Unrecognized issue 604/611 kafan regression fixture');
const htmlSource=read(html),brokenKafanLink="(type==='کفن'&&meta.kafan_purchase_source==='current_income')",safeKafanLink="(type==='کفن'&&document.getElementById('m_kafan_purchase_source')&&document.getElementById('m_kafan_purchase_source').value==='current_income')",safeKafanLinkNoNull="(type==='کفن'&&document.getElementById('m_kafan_purchase_source').value==='current_income')",brokenCount=htmlSource.split(brokenKafanLink).length-1,safeCount=htmlSource.split(safeKafanLink).length-1,safeNoNullCount=htmlSource.split(safeKafanLinkNoNull).length-1;
if(brokenCount){if(brokenCount!==3)throw new Error('Expected three legacy kafan form references, found '+brokenCount);write(html,htmlSource.replaceAll(brokenKafanLink,safeKafanLink));}else if(safeNoNullCount===3){write(html,htmlSource.replaceAll(safeKafanLinkNoNull,safeKafanLink));}else if(safeCount!==3)throw new Error('Expected three safe kafan form references, found '+safeCount);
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