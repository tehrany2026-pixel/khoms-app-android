'use strict';
const fs=require('node:fs');
function read(p){if(!fs.existsSync(p))throw new Error('Missing required release file: '+p);return fs.readFileSync(p,'utf8');}
function write(p,s){fs.writeFileSync(p,s);}
function replaceOne(p,a,b){const s=read(p);if(!s.includes(a))throw new Error('Expected source fragment missing in '+p);write(p,s.replace(a,b));}
const html='app/src/main/assets/index.html';
replaceOne(html,
"gift: { title: 'هدیه/بخشش و انتقال اعتباری', issue: '584-585, 622-623', source: 'https://www.sistani.org/persian/book/26576/6151/', decide: function (m) {\n            if(m.is_dowry_or_diyah)",
"gift: { title: 'هدیه/بخشش و انتقال اعتباری', issue: '584-585, 622-623', source: 'https://www.sistani.org/persian/book/26576/6151/', decide: function (m) {\n            var giftAmount = Number(m.amount);\n            var giftAmountValid = m.amount !== undefined && m.amount !== null && String(m.amount).trim() !== '' && Number.isFinite(giftAmount) && giftAmount > 0;\n            if(m.is_dowry_or_diyah)");
replaceOne(html,
"if(m.gift_donor_within_shan==='no')return {status:'taxable',base:Number(m.amount)||0,reason:'هدیه از درآمد بین سال و خارج از شأن بوده است؛ هزینه غیرمتعارف از مؤونه معاف نیست.'};",
"if(m.gift_donor_within_shan==='no'){if(!giftAmountValid)return {status:'review',reason:'مبلغ واقعی هدیه باید به‌صورت عددی مثبت ثبت شود؛ بدون مبلغ معتبر محاسبه قطعی ممکن نیست.'};return {status:'taxable',base:giftAmount,reason:'هدیه از درآمد بین سال و خارج از شأن بوده است؛ هزینه غیرمتعارف از مؤونه معاف نیست.'};}");
replaceOne(html,
"if(m.gift_donor_retrievable==='yes'&&m.gift_donor_retrieval_kasr_shan==='no')return {status:'taxable',base:Number(m.amount)||0,reason:'اعتبار هنوز برای هدیه‌دهنده قابل استرداد است و رجوع نیز کسر شأن محسوب نمی‌شود؛ تا زمان تحقق انتقال مالکیت، مال باقی‌مانده هدیه‌دهنده است.'};",
"if(m.gift_donor_retrievable==='yes'&&m.gift_donor_retrieval_kasr_shan==='no'){if(!giftAmountValid)return {status:'review',reason:'مبلغ واقعی اعتبار هدیه باید به‌صورت عددی مثبت ثبت شود؛ بدون مبلغ معتبر محاسبه قطعی ممکن نیست.'};return {status:'taxable',base:giftAmount,reason:'اعتبار هنوز برای هدیه‌دهنده قابل استرداد است و رجوع نیز کسر شأن محسوب نمی‌شود؛ تا زمان تحقق انتقال مالکیت، مال باقی‌مانده هدیه‌دهنده است.'};}");
replaceOne(html,
"if(m.gift_credit_purchase_remaining==='yes')return {status:'taxable',base:Number(m.amount)||0,reason:'هدیه اعتباری یا کارت هدیه بدون برداشت نقدی برای خرید مال مصرف شده است؛ مال خریداری‌شده درآمد همان سال محسوب می‌شود و اگر تا پایان سال در مؤونه مصرف نشود، خمس دارد (مسائل 622 و 623 با ارجاع به 620).'};",
"if(m.gift_credit_purchase_remaining==='yes'){if(!giftAmountValid)return {status:'review',reason:'مبلغ واقعی مال خریداری‌شده با اعتبار هدیه باید به‌صورت عددی مثبت ثبت شود؛ بدون مبلغ معتبر محاسبه قطعی ممکن نیست.'};return {status:'taxable',base:giftAmount,reason:'هدیه اعتباری یا کارت هدیه بدون برداشت نقدی برای خرید مال مصرف شده است؛ مال خریداری‌شده درآمد همان سال محسوب می‌شود و اگر تا پایان سال در مؤونه مصرف نشود، خمس دارد (مسائل 622 و 623 با ارجاع به 620).'};}");
for(const p of ['app/build.gradle','android/app/build.gradle']){
 replaceOne(p,"versionCode 157; versionName '2.38.111'","versionCode 158; versionName '2.38.112'");
}
replaceOne('package.json','"version": "2.38.111"','"version": "2.38.112"');
const validator='scripts/validate-source.cjs';
let v=read(validator).replaceAll("versionCode 157; versionName '2.38.111'","versionCode 158; versionName '2.38.112'").replaceAll("'2.38.111'","'2.38.112'").replaceAll('Khoms 2.38.111 source validation','Khoms 2.38.112 source validation');
write(validator,v);
replaceOne('.github/scripts/smoke-test-android.sh','versionName=2.38.111','versionName=2.38.112');
for(const p of fs.readdirSync('.github/scripts').filter(x=>/^test-release-version-v2\.38\..*\.cjs$/.test(x))){
 const full='.github/scripts/'+p;
 write(full,read(full).replaceAll("2.38.111","2.38.112").replaceAll("versionCode 157","versionCode 158"));
}
const workflow='.github/workflows/build-current-source.yml';
if(fs.existsSync(workflow)){
 let w=read(workflow);
 w=w.replaceAll('khoms-android-release-v2.38.111','khoms-android-release-v2.38.112')
    .replaceAll('khoms-tested-source-v2.38.111','khoms-tested-source-v2.38.112')
    .replaceAll('khoms-patched-source-v2.38.111.tar.gz','khoms-patched-source-v2.38.112.tar.gz');
 write(workflow,w);
}
for(const p of ['README.md','BUILD_STATUS.md','PROJECT_CHECKPOINT_FA.md']){
 if(fs.existsSync(p))write(p,read(p).replaceAll('2.38.111','2.38.112').replaceAll('versionCode 157','versionCode 158'));
}
const test=`const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const start=html.indexOf("    gift: { title:"),end=html.indexOf("    inheritance: {",start);assert.ok(start>=0&&end>start,'gift rule present');
const rule=vm.runInNewContext('({'+html.slice(start,end).trim().replace(/,$/,'')+'}).gift');
function d(m){return rule.decide(m);}
const cases=[
 {gift_role:'donor',gift_transfer_mode:'credit_transfer',gift_donor_source:'current_income',gift_donor_within_shan:'no'},
 {gift_role:'donor',gift_transfer_mode:'credit_transfer',gift_donor_source:'current_income',gift_donor_within_shan:'no',amount:0},
 {gift_role:'donor',gift_transfer_mode:'credit_transfer',gift_donor_source:'current_income',gift_donor_within_shan:'yes',gift_recipient_spent_before_year_end:'no',gift_donor_retrievable:'yes',gift_donor_retrieval_kasr_shan:'no'},
 {gift_role:'recipient',gift_transfer_mode:'gift_card',gift_credit_used_for_purchase:'yes',gift_credit_purchase_remaining:'yes'}
];
for(const c of cases){const r=d(c);assert.equal(r.status,'review','missing/nonpositive amount must never create a zero-base taxable result');assert.match(r.reason,/مبلغ/);}
for(const amount of [100, '2500']){
 const donor=d({gift_role:'donor',gift_transfer_mode:'credit_transfer',gift_donor_source:'current_income',gift_donor_within_shan:'no',amount});assert.equal(donor.status,'taxable');assert.equal(donor.base,Number(amount));
 const credit=d({gift_role:'recipient',gift_transfer_mode:'gift_card',gift_credit_used_for_purchase:'yes',gift_credit_purchase_remaining:'yes',amount});assert.equal(credit.status,'taxable');assert.equal(credit.base,Number(amount));
}
console.log('Gift amount guard v2.38.112: PASS (12 assertions)');
`;
write('.github/scripts/test-gift-missing-amount-guard-v2.38.112.cjs',test);
const audit='AUDIT_GAPS_FA.md';
if(fs.existsSync(audit)){
 const a=read(audit);
 write(audit,a+'\n\n## اصلاح تکمیلی نسخه ۲٫۳۸٫۱۱۲\nدر مسیر هدیه و انتقال اعتباری (مسائل ۵۸۴–۵۸۵ و ۶۲۲–۶۲۳)، سه شاخهٔ محاسبه که در نبود مبلغ معتبر می‌توانستند پایهٔ صفر صادر کنند، اکنون به وضعیت بررسی ارجاع می‌شوند. آزمون رگرسیون مستقل برای مبلغ خالی، صفر و مبالغ معتبر افزوده شده است. این اصلاح به‌تنهایی به معنی تکمیل کل فصل خمس نیست.\n');
}
console.log('Applied v2.38.112 gift amount guard and release metadata.');

// v2.38.112 source patch: safe to re-run only on a fresh base-source extraction.
