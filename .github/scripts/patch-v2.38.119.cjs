'use strict';
const fs=require('node:fs');
function read(p){if(!fs.existsSync(p))throw new Error('Missing '+p);return fs.readFileSync(p,'utf8');}
function write(p,s){fs.writeFileSync(p,s);}
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected exactly one occurrence, found '+n);write(p,s.replace(a,b));}
const html='app/src/main/assets/index.html';
once(html,"if(m.gift_item_or_substitute_exists==='no')return {status:'review',reason:'خود کالا یا بدل آن موجود نیست؛ حکم تلف یا مصرف و احتمال تقصیر طبق مسئله 743 باید جداگانه بررسی شود.'};if(m.gift_item_or_substitute_exists!=='yes')return {status:'review',reason:'وجود خود کالا یا بدل آن در پایان سال باید مشخص شود (مسئله 743).'}","");
once(html,'<div class="field"><label>اگر در استفاده از هدیه شک دارید: آیا خود کالا یا بدل آن در پایان سال موجود است؟</label><select id="m_gift_item_or_substitute_exists"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div>','');
once(html,"با وجود کالا یا بدل آن، ارزش پایان سال مبنای بررسی است (مسئله 602).","ارزش پایان سال مبنای محاسبه است (مسئله 602).");
once(html,"'gift_use_doubt':'m_gift_use_doubt','gift_item_or_substitute_exists':'m_gift_item_or_substitute_exists','gift_exception_605_612_614':'m_gift_exception_605_612_614'","'gift_use_doubt':'m_gift_use_doubt','gift_exception_605_612_614':'m_gift_exception_605_612_614'");
const testPath='.github/scripts/test-sistani-issue602-use-doubt-v2.38.118.cjs';
let test=read(testPath);
for(const [a,b] of [
["assert.equal(gift.decide({...g,gift_item_or_substitute_exists:'no'}).status,'review');","assert.equal(gift.decide({...g,gift_item_or_substitute_exists:'no'}).status,'taxable');"],
["'m_gift_use_doubt','m_gift_item_or_substitute_exists','m_gift_exception_605_612_614'","'m_gift_use_doubt','m_gift_exception_605_612_614'"],
["console.log('Sistani issue 602 doubt-in-use guard: PASS (18 assertions)');","console.log('Sistani issue 602 doubt-in-use guard: PASS (18 assertions; no item-existence condition)');"]
]){const n=test.split(a).length-1;if(n!==1)throw new Error('Expected one test replacement, found '+n);test=test.replace(a,b);}
write(testPath,test);
for(const p of ['app/build.gradle','android/app/build.gradle'])once(p,"versionCode 164; versionName '2.38.118'","versionCode 165; versionName '2.38.119'");
once('package.json','"version": "2.38.118"','"version": "2.38.119"');
let v=read('scripts/validate-source.cjs').replaceAll("versionCode 164; versionName '2.38.118'","versionCode 165; versionName '2.38.119'").replaceAll("'2.38.118'","'2.38.119'").replaceAll('Khoms 2.38.118 source validation','Khoms 2.38.119 source validation');write('scripts/validate-source.cjs',v);
once('.github/scripts/smoke-test-android.sh','versionName=2.38.118','versionName=2.38.119');
for(const p of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-release-version-')&&x.endsWith('.cjs'))){const f='.github/scripts/'+p;write(f,read(f).replaceAll('2.38.118','2.38.119').replaceAll('versionCode 164','versionCode 165'));}
write('MARJA_RULES_SISTANI_560_562_583_585_FA.md',read('MARJA_RULES_SISTANI_560_562_583_585_FA.md')+'\n\n## اصلاح تکمیلی مسئله ۶۰۲ در نسخه ۲٫۳۸٫۱۱۹\n- در فرض شک پایان سال در اینکه کالای خریداری‌شده با درآمد بین سال یا کالای هدیه‌شده (پس از قبض) مورد استفاده قرار گرفته و مؤونه شده یا نه، خود مسئله ۶۰۲ حکم به پرداخت خمس می‌دهد مگر استثناهای تصریح‌شده.\n- شرط «موجود بودن خود کالا یا بدل آن» مربوط به فرض خاص مسئله ۷۴۳ است و نباید به‌عنوان شرط عمومی مسئله ۶۰۲ اعمال شود؛ بنابراین از مسیر شک مسئله ۶۰۲ حذف شد.\n- منبع رسمی: https://www.sistani.org/persian/book/26576/6163/\n');
console.log('Applied v2.38.119 correction: issue 602 gift doubt no longer requires item/substitute existence.');
