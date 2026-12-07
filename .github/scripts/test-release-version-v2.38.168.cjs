'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const pkg=require('../../package.json');
const gradle=fs.readFileSync('app/build.gradle','utf8');
const activeGradle=fs.readFileSync('android/app/build.gradle','utf8');
const validator=fs.readFileSync('scripts/validate-source.cjs','utf8');
const smoke=fs.readFileSync('.github/scripts/smoke-test-android.sh','utf8');
assert.match(html,/نسخه ۲٫۳۸\.۱۶۸ · ثبت و ممیزی پرونده‌های خمس/);
assert.equal(pkg.version,'2.38.168');
assert.match(gradle,/versionCode 214; versionName '2\.38\.168'/);
assert.match(activeGradle,/versionCode 214; versionName '2\.38\.168'/);
assert.match(validator,/2\.38\.168/);
assert.match(smoke,/versionName=2\.38\.168/);
for(const stale of ['نسخه ۲٫۳۸٫۸۷ · ثبت و ممیزی پرونده‌های خمس',"versionName '2.38.167'","versionName=2.38.167"]) {
 assert.ok(!html.includes(stale) && !gradle.includes(stale) && !activeGradle.includes(stale) && !smoke.includes(stale),'stale UI/build version remains: '+stale);
}
console.log('Release version consistency: PASS (7 assertions)');
