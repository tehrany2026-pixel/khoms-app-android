const fs=require('node:fs'),assert=require('node:assert/strict');
const p='android/app/src/main/res/drawable/ic_launcher.xml';
assert.ok(fs.existsSync(p),'Android launcher vector must exist');
const s=fs.readFileSync(p,'utf8');
assert.ok(s.includes('android:viewportWidth="108"')&&s.includes('android:viewportHeight="108"'));
assert.ok(s.includes('#0B3D2E')&&s.includes('#D8B66A')&&s.includes('#F7EAC9'));
assert.ok(s.includes('M17,53')&&s.includes('M56,53'),'new icon must include both ledger pages');
console.log('Android launcher icon source tests: PASS (5 checks)');
