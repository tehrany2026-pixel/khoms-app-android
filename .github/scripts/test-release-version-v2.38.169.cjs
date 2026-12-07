'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const pkg=require('../../package.json');
const gradle=fs.readFileSync('app/build.gradle','utf8');
const activeGradle=fs.readFileSync('android/app/build.gradle','utf8');
const validator=fs.readFileSync('scripts/validate-source.cjs','utf8');
const smoke=fs.readFileSync('.github/scripts/smoke-test-android.sh','utf8');
assert.match(html,/نسخه ۲٫۳۸٫۱۶۹ · ثبت و ممیزی پرونده‌های خمس/);
assert.equal(pkg.version,'2.38.169');
assert.match(gradle,/versionCode 215; versionName '2\.38\.169'/);
assert.match(activeGradle,/versionCode 215; versionName '2\.38\.169'/);
assert.match(validator,/2\.38\.169/);
assert.match(smoke,/versionName=2\.38\.169/);
for(const stale of ['نسخه ۲٫۳۸٫۸۷ · ثبت و ممیزی پرونده‌های خمس',"versionName '2.38.168'","versionName=2.38.168"]) {
 assert.ok(!html.includes(stale) && !gradle.includes(stale) && !activeGradle.includes(stale) && !smoke.includes(stale),'stale UI/build version remains: '+stale);
}
console.log('Release version 2.38.169: PASS (7 assertions)');
