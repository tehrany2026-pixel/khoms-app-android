'use strict';
const fs=require('node:fs');
function read(p){if(!fs.existsSync(p))throw new Error('Missing '+p);return fs.readFileSync(p,'utf8');}
function write(p,s){fs.writeFileSync(p,s);}
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected one match, got '+n+' for '+a.slice(0,100));write(p,s.replace(a,b));}
function replaceCount(p,a,b,n){const s=read(p),c=s.split(a).length-1;if(c!==n)throw new Error(p+': expected '+n+' matches, got '+c+' for '+a.slice(0,100));write(p,s.replaceAll(a,b));}
const html='app/src/main/assets/index.html';
// Add the issue 634 decision path for a household-use item received as a gift.
once(html,"var role=m.gift_role||'recipient',mode=m.gift_transfer_mode||'cash_goods';","var giftNeedEndDecision=function(s){if(s==='still_needed')return {status:'excluded',reason:'نیاز به کالای هدیه‌شده همچنان باقی است و در مؤونه متعارف زندگی قرار دارد؛ خمس ندارد (مسئله 634).'};if(s==='temporary_or_seasonal')return {status:'excluded',reason:'مال برای استفاده فصلی نگهداری شده و کنار گذاشتن موقت آن موجب خمس نیست (مسئله 634).'};if(s==='ended_after_year')return {status:'excluded',reason:'نیاز پس از پایان سال خمسی برای شاغل یا پس از گذشت یک سال از زمان به‌دست‌آوردن مال برای غیرشاغل کاملاً برطرف شده است؛ خمس ندارد (مسئله 634).'};if(s==='ended_first_year')return {status:'review',reason:'نیاز در همان سال خمسی برای شاغل یا در همان یک سال نخست پس از تملک برای غیرشاغل کاملاً برطرف شده است؛ بنابر احتیاط واجب باید خمس پرداخت شود و نتیجه قطعی نیازمند بررسی است (مسئله 634).'};return {status:'review',reason:'زمان برطرف شدن نیاز به کالای هدیه‌شده مشخص نیست؛ باید روشن شود نیاز همچنان باقی است یا چه زمانی پایان یافته است (مسئله 634).'};};\n            var role=m.gift_role||'recipient',mode=m.gift_transfer_mode||'cash_goods';");
once(html,"if(m.gift_credit_purchase_remaining==='yes'){if(!giftAmountValid)","if(m.gift_credit_purchase_remaining==='yes'){if(m.gift_credit_use_kind==='household_asset')return giftNeedEndDecision(m.gift_credit_need_end_status);if(m.gift_credit_use_kind!=='cash_or_other')return {status:'review',reason:'نوع مال خریداری‌شده با اعتبار هدیه باید مشخص شود؛ کالای مورد نیاز زندگی یا پول/مال دیگر.'};if(!giftAmountValid)");
once(html,"if(m.gift_remaining_status==='yes'){\n                var value=Number(m.amount);","if(m.gift_remaining_status==='yes'){\n                if(m.gift_use_kind==='household_asset')return giftNeedEndDecision(m.gift_need_end_status);\n                if(m.gift_use_kind!=='cash_or_other')return {status:'review',reason:'نوع هدیه باقی‌مانده باید مشخص شود؛ کالای مورد نیاز زندگی یا پول/مال دیگر.'};\n                var value=Number(m.amount);");
// Add the household-asset and need-ending questions to the physical-gift form.
once(html,'<select id="m_gift_remaining_status"><option value="">مشخص نیست</option><option value="yes">بله، تمام یا بخشی باقی مانده</option><option value="no">خیر، مصرف شده است</option><option value="unknown_doubt">در استفاده از آن شک دارم</option></select></div>','<select id="m_gift_remaining_status"><option value="">مشخص نیست</option><option value="yes">بله، تمام یا بخشی باقی مانده</option><option value="no">خیر، مصرف شده است</option><option value="unknown_doubt">در استفاده از آن شک دارم</option></select></div><div class="field"><label>هدیه باقی‌مانده چه نوع مالی است؟</label><select id="m_gift_use_kind"><option value="">مشخص نیست</option><option value="household_asset">کالای مورد نیاز خانه یا زندگی (مثل فرش، لباس یا وسیله منزل)</option><option value="cash_or_other">پول یا مال دیگر</option></select></div><div class="field"><label>اگر کالای مورد نیاز زندگی است، وضعیت نیاز به آن چیست؟ (مسئله ۶۳۴)</label><select id="m_gift_need_end_status"><option value="">مشخص نیست</option><option value="still_needed">هنوز به آن نیاز دارم</option><option value="temporary_or_seasonal">فصلی است و برای فصل بعد نگهداری می‌شود</option><option value="ended_after_year">نیاز پس از مهلت یک‌سال/پایان سال خمسی برطرف شد</option><option value="ended_first_year">نیاز در همان مهلت نخست برطرف شد</option></select></div><small class="muted">ملاک زمانی: برای شاغل، پایان سال خمسی؛ برای غیرشاغل، گذشت یک سال از زمان به‌دست‌آوردن مال. برطرف شدن نیاز در همان مهلت نخست، بنابر احتیاط واجب نیازمند بررسی است.</small>');
// Add the equivalent questions for a good purchased with a gift card/credit transfer.
once(html,'<select id="m_gift_credit_purchase_remaining"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div>','<select id="m_gift_credit_purchase_remaining"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div><div class="field"><label>مال خریداری‌شده با اعتبار هدیه چه نوعی است؟</label><select id="m_gift_credit_use_kind"><option value="">مشخص نیست</option><option value="household_asset">کالای مورد نیاز خانه یا زندگی</option><option value="cash_or_other">پول یا مال دیگر</option></select></div><div class="field"><label>اگر کالای مورد نیاز زندگی است، وضعیت نیاز به آن چیست؟ (مسئله ۶۳۴)</label><select id="m_gift_credit_need_end_status"><option value="">مشخص نیست</option><option value="still_needed">هنوز به آن نیاز دارم</option><option value="temporary_or_seasonal">فصلی است و برای فصل بعد نگهداری می‌شود</option><option value="ended_after_year">نیاز پس از مهلت یک‌سال/پایان سال خمسی برطرف شد</option><option value="ended_first_year">نیاز در همان مهلت نخست برطرف شد</option></select></div><small class="muted">ملاک زمانی: برای شاغل، پایان سال خمسی؛ برای غیرشاغل، گذشت یک سال از زمان به‌دست‌آوردن مال. برطرف شدن نیاز در همان مهلت نخست، بنابر احتیاط واجب نیازمند بررسی است.</small>');
// Persist the four new answers with the rest of the item metadata.
once(html,"'gift_remaining_status':'m_gift_remaining_status','gift_spent_as_mouna':'m_gift_spent_as_mouna'","'gift_remaining_status':'m_gift_remaining_status','gift_use_kind':'m_gift_use_kind','gift_need_end_status':'m_gift_need_end_status','gift_credit_use_kind':'m_gift_credit_use_kind','gift_credit_need_end_status':'m_gift_credit_need_end_status','gift_spent_as_mouna':'m_gift_spent_as_mouna'");
// Record issue 634 in the gift rule registry.
// Keep pre-existing gift regression cases explicit about cash/other gifts.
// Legacy gift records do not identify whether the remaining item was cash or a household asset.
// Missing-amount guard tests must identify a cash/other gift so they reach the amount validation branch.
// Existing gift-transfer tests now state whether the retained gift is cash/other or a household asset.
// Include the new gift-use answers in item save/edit round-trip coverage.
// Align the emulator smoke-test assertion with this release.
const smokeVersionTest='.github/scripts/test-smoke-version-v2.38.124.cjs';
once(smokeVersionTest,'versionName=2.38.125','versionName=2.38.126');
once(smokeVersionTest,'versionName=2.38.124','versionName=2.38.125');
once(smokeVersionTest,"versionCode 171; versionName '2.38.125'","versionCode 172; versionName '2.38.126'");
once(smokeVersionTest,"pkg.version,'2.38.125'","pkg.version,'2.38.126'");
const metaRoundTripTest='.github/scripts/test-item-meta-edit-roundtrip-runtime-v2.38.86.cjs';
replaceCount(metaRoundTripTest,"['gift_receipt_status','gift_remaining_status','gift_spent_as_mouna','gift_role','gift_transfer_mode']","['gift_receipt_status','gift_remaining_status','gift_spent_as_mouna','gift_role','gift_transfer_mode','gift_use_kind','gift_need_end_status','gift_credit_use_kind','gift_credit_need_end_status']",2);
const giftTransferTest='.github/scripts/test-gift-transfer-622-623-v2.38.50.cjs';
replaceCount(giftTransferTest,"gift_receipt_status:'yes',gift_remaining_status:'yes',amount:3000","gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',amount:3000",2);
once(giftTransferTest,"gift_credit_purchase_remaining:'yes',amount:3000","gift_credit_purchase_remaining:'yes',gift_credit_use_kind:'cash_or_other',amount:3000");
once(giftTransferTest,'assert.ok(html.includes("issue: \'584-585, 622-623\'")&&html.includes(\'giftTransferReviewFieldsHtml()\'));','assert.ok(html.includes("issue: \'584-585, 622-623, 634\'")&&html.includes(\'giftTransferReviewFieldsHtml()\'));');
const giftAmountTest='.github/scripts/test-gift-missing-amount-guard-v2.38.112.cjs';
once(giftAmountTest,"gift_credit_purchase_remaining:'yes'}","gift_credit_purchase_remaining:'yes',gift_credit_use_kind:'cash_or_other'}");
once(giftAmountTest,"gift_credit_purchase_remaining:'yes',amount}","gift_credit_purchase_remaining:'yes',gift_credit_use_kind:'cash_or_other',amount}");
const migrationTest='.github/scripts/test-gift-migration-v2.38.44.cjs';
let migrationSource=read(migrationTest);
const oldLegacy="r=ctx.decisionFor('gift',{received_and_owned:true,remaining_at_year_end:true,amount:2500});assert.equal(r.status,'taxable');assert.equal(r.base,2500,'legacy received and remaining gift migrates');";
const newLegacy="r=ctx.decisionFor('gift',{received_and_owned:true,remaining_at_year_end:true,amount:2500});assert.equal(r.status,'review','legacy remaining gift type is unknown and must be reclassified');";
if(migrationSource.includes(oldLegacy))migrationSource=migrationSource.replace(oldLegacy,newLegacy);else if(!migrationSource.includes(newLegacy))throw new Error('Unrecognized legacy gift migration fixture');
const oldExplicit="r=ctx.decisionFor('gift',{gift_receipt_status:'yes',gift_remaining_status:'yes',received_and_owned:false,remaining_at_year_end:false,amount:1000});assert.equal(r.status,'taxable','new explicit facts take precedence over legacy flags');";
const newExplicit="r=ctx.decisionFor('gift',{gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',received_and_owned:false,remaining_at_year_end:false,amount:1000});assert.equal(r.status,'taxable','new explicit facts and gift type take precedence over legacy flags');";
if(migrationSource.includes(oldExplicit))migrationSource=migrationSource.replace(oldExplicit,newExplicit);else if(!migrationSource.includes(newExplicit))throw new Error('Unrecognized explicit gift migration fixture');
write(migrationTest,migrationSource);
const giftTest='.github/scripts/test-gift-584-585-v2.38.43.cjs';
let giftTestSource=read(giftTest);
const oldGiftTaxable="r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',amount:1000});";
const newGiftTaxable="r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',amount:1000});";
if(giftTestSource.includes(oldGiftTaxable))giftTestSource=giftTestSource.replace(oldGiftTaxable,newGiftTaxable);else if(!giftTestSource.includes(newGiftTaxable))throw new Error('Unrecognized gift taxable regression fixture');
const oldGiftValue="r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',amount:0,market_value:9000});";
const newGiftValue="r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',amount:0,market_value:9000});";
if(giftTestSource.includes(oldGiftValue))giftTestSource=giftTestSource.replace(oldGiftValue,newGiftValue);else if(!giftTestSource.includes(newGiftValue))throw new Error('Unrecognized gift value regression fixture');
write(giftTest,giftTestSource);
replaceCount(html,"issue: '584-585, 622-623'","issue: '584-585, 622-623, 634'",2);
once(html,"issue: '584-585, 622-623, 634', when: 'gift', active: true","issue: '584-585, 622-623, 634', related_source: 'https://www.sistani.org/persian/book/26576/6191/', when: 'gift', active: true");
// Clarify the source and coverage in the audit note.
write('AUDIT_GAPS_FA.md',read('AUDIT_GAPS_FA.md')+'\n\n## نسخه ۲٫۳۸٫۱۲۶ — گسترش مسئله ۶۳۴ به هدیه و انتقال اعتباری\n- مسئله ۶۳۴ علاوه بر مالی که از درآمد بین سال خریداری شده، کالایی را که به شخص هدیه شده نیز شامل می‌شود.\n- برای هدیه فیزیکی و مال خریداری‌شده با کارت هدیه/انتقال اعتباری، «کالای مورد نیاز زندگی» از «پول یا مال دیگر» جدا می‌شود.\n- اگر نیاز باقی است یا مال فصلی برای فصل بعد نگهداری می‌شود، مسیر مؤونه اعمال می‌شود؛ اگر نیاز در همان مهلت نخست برطرف شده باشد، بنابر احتیاط واجب نتیجه قطعی صادر نمی‌شود.\n- ملاک زمانی در متن راهنما تفکیک شده است: شاغل = پایان سال خمسی؛ غیرشاغل = گذشت یک سال از زمان به‌دست‌آوردن مال.\n');
for(const p of ['app/build.gradle','android/app/build.gradle'])once(p,"versionCode 171; versionName '2.38.125'","versionCode 172; versionName '2.38.126'");
once('package.json','"version": "2.38.125"','"version": "2.38.126"');
let v=read('scripts/validate-source.cjs').replaceAll("versionCode 171; versionName '2.38.125'","versionCode 172; versionName '2.38.126'").replaceAll("'2.38.125'","'2.38.126'").replaceAll('Khoms 2.38.125 source validation','Khoms 2.38.126 source validation');write('scripts/validate-source.cjs',v);
once('scripts/validate-source.cjs',"issue: '584-585, 622-623'","issue: '584-585, 622-623, 634'");
once('.github/scripts/smoke-test-android.sh','versionName=2.38.125','versionName=2.38.126');
const smokeVersionTest='.github/scripts/test-smoke-version-v2.38.124.cjs';if(fs.existsSync(smokeVersionTest))write(smokeVersionTest,read(smokeVersionTest).replaceAll('2.38.125','2.38.126').replaceAll('2.38.124','2.38.125').replaceAll('versionCode 171','versionCode 172'));
for(const p of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-release-version-')&&x.endsWith('.cjs'))){const f='.github/scripts/'+p;write(f,read(f).replaceAll('2.38.125','2.38.126').replaceAll('versionCode 171','versionCode 172'));}
console.log('Applied v2.38.126 gift issue 634 extension.');
