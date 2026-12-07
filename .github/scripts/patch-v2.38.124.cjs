'use strict';
const fs=require('node:fs');
function read(p){if(!fs.existsSync(p))throw new Error('Missing '+p);return fs.readFileSync(p,'utf8');}
function write(p,s){fs.writeFileSync(p,s);}
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected one match, got '+n);write(p,s.replace(a,b));}
function replaceVersion(p){let s=read(p);s=s.replaceAll("versionCode 169; versionName '2.38.123'","versionCode 170; versionName '2.38.124'").replaceAll("'2.38.123'","'2.38.124'").replaceAll('"2.38.123"','"2.38.124"').replaceAll('2.38.123','2.38.124');write(p,s);}
for(const p of ['app/build.gradle','android/app/build.gradle'])once(p,"versionCode 169; versionName '2.38.123'","versionCode 170; versionName '2.38.124'");
replaceVersion('package.json');
replaceVersion('scripts/validate-source.cjs');
once('.github/scripts/smoke-test-android.sh',"versionName=2.38.123","versionName=2.38.124");
for(const p of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-release-version-')&&x.endsWith('.cjs')))replaceVersion('.github/scripts/'+p);
const smokeTest=`.github/scripts/test-smoke-version-v2.38.124.cjs`;
const body=`'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const workflow=fs.readFileSync('.github/scripts/smoke-test-android.sh','utf8');
const gradle=fs.readFileSync('android/app/build.gradle','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
assert.ok(workflow.includes("versionName=2.38.87"));
assert.ok(workflow.includes("versionName=2.38.124"),'emulator smoke test must assert the current release version');
assert.ok(!workflow.includes("versionName=2.38.123"),'previous smoke-test version must be removed');
assert.ok(gradle.includes("versionCode 170; versionName '2.38.124'"));
assert.equal(pkg.version,'2.38.124');
console.log('Android smoke-test release-version alignment: PASS');
`;
if(fs.existsSync(smokeTest)){if(read(smokeTest)!==body)throw new Error('Existing smoke version test differs');}else write(smokeTest,body);
const audit='AUDIT_GAPS_FA.md';
write(audit,read(audit)+'\n\n## نسخه ۲٫۳۸٫۱۲۴ — هم‌ترازی آزمون نصب اندروید\n- نسخه مورد انتظار در آزمون ارتقای APK با نسخه واقعی خروجی یکسان شد؛ آزمون دیگر نسخه قدیمی ۲٫۳۸٫۱۰۳ را به‌اشتباه مطالبه نمی‌کند.\n- آزمون مستقل برای جلوگیری از بازگشت این ناهماهنگی اضافه شد.\n');
console.log('Applied v2.38.124 Android smoke-test version alignment.');
