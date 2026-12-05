'use strict';
const fs=require('node:fs');
const htmlPath='app/src/main/assets/index.html';
let html=fs.readFileSync(htmlPath,'utf8');
const marker='// v2.38.78: explicitly listed requested marjas; calculation remains blocked';
if(html.includes(marker)) { console.log('v2.38.78 marja profile patch already applied'); process.exit(0); }
const anchor="    { id: 'other', name: 'مرجع دیگر (ثبت دستی)'";
if(!html.includes(anchor)) throw new Error('MARJA_PROFILES insertion anchor not found');
const entries=`    ${marker}\n    { id: 'behjat', name: 'آیت‌الله بهجت', status: 'not_verified', description: 'پرونده مستقل این مرجع افزوده شده است؛ قواعد خمس باید از منابع معتبر این مرجع جداگانه استخراج و آزمون شوند. محاسبه خودکار فعلاً غیرفعال است.' },\n    { id: 'sadeq_shirazi', name: 'آیت‌الله سید صادق حسینی شیرازی', status: 'not_verified', description: 'این پرونده مربوط به آیت‌الله سید صادق شیرازی است و با آیت‌الله مکارم شیرازی یکی نیست؛ قواعد مستقل هنوز بررسی و تأیید نشده‌اند.' },\n    { id: 'fazel_lankarani', name: 'آیت‌الله فاضل لنکرانی', status: 'not_verified', description: 'پرونده مستقل این مرجع افزوده شده است؛ قواعد خمس باید از منابع معتبر این مرجع جداگانه استخراج و آزمون شوند. محاسبه خودکار فعلاً غیرفعال است.' },\n    { id: 'imam_khomeini', name: 'امام خمینی', status: 'not_verified', description: 'پرونده مستقل این مرجع افزوده شده است؛ قواعد خمس باید بر اساس متن رسمی و نسخه مشخص رساله ایشان جداگانه استخراج و آزمون شوند. محاسبه خودکار فعلاً غیرفعال است.' },\n`;
html=html.replace(anchor,entries+anchor).replaceAll('۲٫۳۸٫۷۷','۲٫۳۸٫۷۸');
fs.writeFileSync(htmlPath,html);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
if(pkg.version!=='2.38.77') throw new Error('Unexpected package version '+pkg.version);
pkg.version='2.38.78'; fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle']) {
 let g=fs.readFileSync(f,'utf8');
 if(!g.includes("versionCode 123; versionName '2.38.77'")) throw new Error('Unexpected Android version metadata '+f);
 g=g.replace("versionCode 123; versionName '2.38.77'","versionCode 124; versionName '2.38.78'");
 fs.writeFileSync(f,g);
}
let v=fs.readFileSync('scripts/validate-source.cjs','utf8');
if(!v.includes('2.38.77') && !v.includes('۲٫۳۸٫۷۷')) throw new Error('Validator version marker not found');
v=v.replaceAll('2.38.77','2.38.78').replaceAll('۲٫۳۸٫۷۷','۲٫۳۸٫۷۸').replaceAll('versionCode 123','versionCode 124');
fs.writeFileSync('scripts/validate-source.cjs',v);
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs']) {
 if(fs.existsSync(f)) { let t=fs.readFileSync(f,'utf8').replaceAll('۲٫۳۸٫۷۷','۲٫۳۸٫۷۸').replaceAll('2.38.77','2.38.78'); fs.writeFileSync(f,t); }
}
console.log('Applied v2.38.78: explicit requested marja profiles; no unverified rule pack activated');
