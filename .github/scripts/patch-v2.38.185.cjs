'use strict';
const fs=require('node:fs');
const R=p=>fs.readFileSync(p,'utf8'),W=(p,s)=>fs.writeFileSync(p,s,'utf8');
function once(s,a,b,label){const n=s.split(a).length-1;if(n===0&&s.includes(b))return s;if(n<1)throw Error(label+': missing anchor');return s.replaceAll(a,b);}
let h=R('app/src/main/assets/index.html');
if(h.includes('سوابق ثبت‌شدهChanged'))h=h.replaceAll('سوابق ثبت‌شدهChanged','recordsChanged');else if(h.includes('snapshotChanged'))h=h.replaceAll('snapshotChanged','recordsChanged');else if(!h.includes('recordsChanged'))throw Error('renderResult change-tracking identifier missing');
if(h.includes('ثبت‌شدهChanged'))throw Error('invalid identifier fragment remains');
h=h.replaceAll('نسخه ۲٫۳۸٫۱۸۴','نسخه ۲٫۳۸٫۱۸۵').replaceAll('snapshot قبلی','اطلاعات ثبت‌شده قبلی');
h=h.replaceAll("+' — '+it.id",'');h=h.replaceAll("شماره رسید: '+esc(e.id)+'<br>",'');h=h.replaceAll("شماره رسید: '+esc(e.id)+'</p>",'');
W('app/src/main/assets/index.html',h);
const p=JSON.parse(R('package.json'));
if(p.version!=='2.38.184')throw Error('expected package version 2.38.184, got '+p.version);
p.version='2.38.185';W('package.json',JSON.stringify(p,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle']){
 let s=R(f);
 if(!s.includes("versionCode 227; versionName '2.38.184'"))throw Error('unexpected Android version in '+f);
 s=s.replace("versionCode 227; versionName '2.38.184'","versionCode 228; versionName '2.38.185'");
 W(f,s);
}
let v=R('scripts/validate-source.cjs').replaceAll('2.38.184','2.38.185').replaceAll('نسخه ۲٫۳۸٫۱۸۴','نسخه ۲٫۳۸٫۱۸۵').replaceAll('versionCode 227','versionCode 228');
W('scripts/validate-source.cjs',v);
const smoke='.github/scripts/smoke-test-android.sh';
if(fs.existsSync(smoke))W(smoke,R(smoke).replaceAll('2.38.184','2.38.185'));
const voice184='.github/scripts/test-voice-and-private-status-v2.38.184.cjs';if(fs.existsSync(voice184))W('.github/scripts/test-voice-and-private-status-v2.38.185.cjs',R(voice184));
for(const f of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const q='.github/scripts/'+f;let t=R(q);if(t.includes('2.38.184')||t.includes('نسخه ۲٫۳۸٫۱۸۴')||t.includes('versionCode 227')||(t.includes('versionCode 228')&&(t.includes('2\\.38\\.183')||t.includes('نسخه ۲٫۳۸٫۱۸۳'))))W(q,t.replaceAll('2.38.184','2.38.185').replaceAll('نسخه ۲٫۳۸٫۱۸۴','نسخه ۲٫۳۸٫۱۸۵').replaceAll('versionCode 227','versionCode 228').replaceAll('2\\.38\\.183','2\\.38\\.185').replaceAll('نسخه ۲٫۳۸٫۱۸۳','نسخه ۲٫۳۸٫۱۸۵'));}
const launcherTest='.github/scripts/test-launcher-icon-v2.38.37.cjs';if(fs.existsSync(launcherTest)){let t=R(launcherTest);const msg='in-app displayed version should match build';if(t.includes(msg)){const at=t.indexOf(msg),start=t.lastIndexOf('assert',at),end=t.indexOf(');',at)+2;if(start<0||end<2)throw Error('launcher version assertion could not be updated');const check="const expectedInAppVersion185=JSON.parse(fs.readFileSync('package.json','utf8')).version.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace(/\\./g,'٫');assert.ok(fs.readFileSync('app/src/main/assets/index.html','utf8').includes('نسخه '+expectedInAppVersion185),'in-app displayed version should match build');";t=t.slice(0,start)+check+t.slice(end);W(launcherTest,t);}}
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const q='.github/scripts/'+name;let t=R(q),changed=false;for(const msg of ['in-app version mismatch','in-app displayed version should match build']){if(t.includes(msg)){const at=t.indexOf(msg),start=t.lastIndexOf('assert',at),end=t.indexOf(');',at)+2;if(start<0||end<2)throw Error('version assertion could not be updated in '+name);const replacement="const expectedInAppVersion185=JSON.parse(fs.readFileSync('package.json','utf8')).version.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace(/\\./g,'٫');assert.ok(fs.readFileSync('app/src/main/assets/index.html','utf8').includes('نسخه '+expectedInAppVersion185),"+JSON.stringify(msg)+");";t=t.slice(0,start)+replacement+t.slice(end);changed=true;}}if(changed)W(q,t);}
W('.github/scripts/test-render-result-identifier-v2.38.185.cjs',[
"'use strict';",
"const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');",
"const h=fs.readFileSync('app/src/main/assets/index.html','utf8');",
"assert(!h.includes('ثبت‌شدهChanged'),'invalid Persian identifier containing whitespace remains');",
"assert(!h.includes('snapshot قبلی'),'internal English snapshot label must not be visible');",
"assert(!h.includes(\"+' — '+it.id\"),'internal item id must not be visible in previous-year selector');",
"assert(!h.includes(\"شماره رسید: '+esc(e.id)\"),'internal receipt identifier must not be visible');",
"assert(h.includes('recordsChanged'),'renderResult change-tracking identifier is missing');",
"const scripts=[...h.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());",
"assert(scripts.length>0,'inline scripts not found');",
"for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'inline-script-'+i+'.js'});",
"console.log('v2.38.185 inline JavaScript syntax and render-result identifier regression: PASS');"
].join('\n'));
W('PROJECT_CHECKPOINT_2026-12-09_V2.38.185.md',[
'# Checkpoint — 2026-12-09 — v2.38.185',
'',
'## Saved changes',
'- Preserved the v2.38.183 year-start date-picker change: the existing year-calendar selector determines the calendar, and the date picker is used to choose the start date; edit mode also uses a picker.',
'- Preserved the v2.38.184 Persian amount voice-input and user-facing status-label changes.',
'- Fixed a JavaScript syntax regression introduced by replacing the internal word snapshot with Persian display text: the generated identifier سوابق ثبت‌شدهChanged contained whitespace. It is now the valid internal identifier recordsChanged.',
'- Added a regression test that compiles every inline JavaScript block and checks that the invalid identifier is absent.',
'- Bumped app metadata to 2.38.185 / versionCode 228.',
'',
'## Validation state',
'- Patch is saved in source control and will be validated by the Android and Windows workflow.',
'- Do not call this version released until the workflow passes, APK signing and emulator tests pass, and Windows outputs are produced.',
'- The date control uses the device native date picker (Gregorian ISO value) and converts the displayed date using the selected Persian/Hijri/Gregorian calendar. A fully native non-Gregorian picker is not claimed.',
'',
'## Remaining product scope',
'- This patch does not complete all fiqh branches or all requested marja engines. Keep unsupported branches in review status and do not claim a complete all-marja release.'
].join('\n')+'\n');
// v2.38.185 also synchronizes every Persian version-label fixture before running the full regression loop.
// v2.38.185 synchronizes the release metadata and all active-version fixtures before packaging.
console.log('Applied v2.38.185: repair renderResult identifier, syntax regression test, version metadata and checkpoint.');
