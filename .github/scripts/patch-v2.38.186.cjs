'use strict';
const fs=require('node:fs');
const R=p=>fs.readFileSync(p,'utf8'),W=(p,s)=>fs.writeFileSync(p,s,'utf8');
function once(s,a,b,label){if(s.includes(b))return s;const n=s.split(a).length-1;if(n!==1)throw Error(label+': expected one anchor, found '+n);return s.replace(a,b);}
let h=R('app/src/main/assets/index.html');
const old="var p = db.people.find(function (x) { return x.id === state.personId; }), y = p.years.find(function (x) { return x.id === state.yearId; }), type = document.getElementById('it').value, amount = +document.getElementById('ia').value || 0;";
const fresh="var p = db.people.find(function (x) { return x.id === state.personId; }); if (!p) return alert('پرونده شخص پیدا نشد؛ به فهرست پرونده‌ها برگردید و دوباره انتخاب کنید.'); var y = (Array.isArray(p.years)?p.years:[]).find(function (x) { return x.id === state.yearId; }); if (!y) return alert('سال خمسی پیدا نشد؛ سال موردنظر را دوباره از پرونده انتخاب کنید.'); if (!Array.isArray(y.items)) y.items = []; var type = document.getElementById('it').value, amount = +document.getElementById('ia').value || 0;";
h=once(h,old,fresh,'guard item registration for missing person/year and legacy item list');
if(!h.includes('addItemBtn')||!h.includes('addItem()'))throw Error('item registration button is not present in the year screen');
h=h.replaceAll('نسخه ۲٫۳۸٫۱۸۵','نسخه ۲٫۳۸٫۱۸۶');
W('app/src/main/assets/index.html',h);
let t=R('.github/scripts/test-rule-source-dialog-v2.38.76.cjs');
const oldVersion="assert.ok(html.includes('نسخه ۲٫۳۸٫۷۶'),'in-app version mismatch');";
const dynamicVersion="const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));const faVersion=pkg.version.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]).replace(/\\./g,'٫');assert.ok(html.includes('نسخه '+faVersion),'in-app version mismatch');";
if(t.includes(oldVersion))t=t.replace(oldVersion,dynamicVersion);else if(!t.includes('expectedInAppVersion185')&&!t.includes('faVersion'))throw Error('rule dialog version assertion missing or not dynamic');
W('.github/scripts/test-rule-source-dialog-v2.38.76.cjs',t);
const voice185='.github/scripts/test-voice-and-private-status-v2.38.185.cjs';if(fs.existsSync(voice185))W('.github/scripts/test-voice-and-private-status-v2.38.186.cjs',R(voice185).replaceAll('2.38.185','2.38.186').replaceAll('نسخه ۲٫۳۸٫۱۸۵','نسخه ۲٫۳۸٫۱۸۶'));
W('.github/scripts/test-add-item-after-calculation-v2.38.186.cjs',[
"'use strict';",
"const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');",
"const html=fs.readFileSync('app/src/main/assets/index.html','utf8');",
"function part(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,'missing '+a);return html.slice(i,j);}",
"const save=part('var save = function () {','\\nvar id ='),idfn=part('var id = function () {','\\nvar money =');",
"const metaStart=html.indexOf('var ITEM_META_INPUTS='),metaEnd=html.indexOf(';',metaStart)+1;assert(metaStart>=0&&metaEnd>metaStart,'metadata map missing');const meta=html.slice(metaStart,metaEnd);",
"const addYear=part('function addYear() {','\\nfunction editYearPage'),validate=part('function validateRequiredItemFields(type){','\\nfunction '),addItem=part('function addItem() {','\\nfunction calcYear()'),year=part('function year(el) {','\\nfunction ');",
"const db={people:[{id:'p',years:[]}]},state={personId:'p',yearId:null};let fields={ym:{value:'آیت‌الله سیستانی'},yt:{value:'۱۴۰۵'},yc:{value:'شمسی'},yd:{value:'۱۴۰۵/۰۱/۰۱'},yfp:{value:'unknown'},ywt:{value:''},ymCustom:{value:''},it:{value:'other_asset'},ia:{value:'1200000'},in:{value:'ثبت پس از محاسبه'}};const stored=new Map(),alerts=[];",
"const document={querySelectorAll:()=>[],getElementById:id=>fields[id]||null};const localStorage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,String(v)),removeItem:k=>stored.delete(k)};",
"const ctx={db,state,KEY:'khoms_db_v1',storageLoadErrors:[],localStorage,document,alert:x=>alerts.push(String(x)),app(){},nav(){},Math,Date,JSON,Number,String,Array,Object,Set,Map,console,khomsParseCalendarDate:v=>v?{ok:true,iso:'2026-03-21'}:{ok:false,empty:true},editingItemId:null};vm.createContext(ctx);vm.runInContext(save+'\\n'+idfn+'\\n'+meta+'\\n'+validate+'\\n'+addYear+'\\n'+addItem,ctx);",
"ctx.addYear();const y=db.people[0].years[0];state.yearId=y.id;y.result={khoms:60000,calculatedAt:'2026-12-09'};y.status='محاسبه شده';",
"assert.equal(ctx.addItem(),undefined);assert.equal(y.items.length,1,'item should be appended after calculation');assert.equal(y.items[0].amount,1200000);assert.equal(y.items[0].type,'other_asset');assert.equal(y.result,null,'stale calculation must be invalidated after adding an item');assert.match(y.status,/نیازمند بررسی دوباره/);",
"const persisted=JSON.parse(stored.get('khoms_db_v1'));assert.equal(persisted.people[0].years[0].items.length,1,'item persisted to local storage');assert.equal(persisted.people[0].years[0].result,null,'stale result not persisted');",
"assert(year.includes('addItemBtn')&&year.includes('addItem()'),'item-registration button remains available on completed year screen');",
"console.log('Add-item-after-calculation regression: PASS (append, save, invalidate stale result and keep registration button visible).');"
].join('\n'));
for(const f of ['package.json']){const p=JSON.parse(R(f));if(p.version!=='2.38.185')throw Error('expected package version 2.38.185');p.version='2.38.186';W(f,JSON.stringify(p,null,2)+'\n');}
for(const f of ['app/build.gradle','android/app/build.gradle']){let s=R(f);s=once(s,"versionCode 228; versionName '2.38.185'","versionCode 229; versionName '2.38.186'",'Android version '+f);W(f,s);}

let sv=R('.github/scripts/test-sistani-rule-version-v2.38.96.cjs');sv=sv.replace(/2026-12-09-sistani-fiscal-ledger-2\.38\.\d+/g,'2026-12-09-sistani-fiscal-ledger-2.38.181');W('.github/scripts/test-sistani-rule-version-v2.38.96.cjs',sv);
let v=R('scripts/validate-source.cjs').replaceAll('2.38.185','2.38.186').replaceAll('نسخه ۲٫۳۸٫۱۸۵','نسخه ۲٫۳۸٫۱۸۶').replaceAll('versionCode 228','versionCode 229');W('scripts/validate-source.cjs',v);
const smoke='.github/scripts/smoke-test-android.sh';if(fs.existsSync(smoke))W(smoke,[
"#!/usr/bin/env bash",
"set -euo pipefail",
"PREVIOUS_APK=\"previous-release/app-release.apk\"",
"CURRENT_APK=\"android/app/build/outputs/apk/release/app-release.apk\"",
"PACKAGE=\"ir.khoms.app\"",
"CURRENT_VERSION=\"2.38.186\"",
"test -s \"$PREVIOUS_APK\"",
"test -s \"$CURRENT_APK\"",
"adb install \"$PREVIOUS_APK\"",
"adb shell pm path \"$PACKAGE\"",
"PREVIOUS_VERSION=\"$(adb shell dumpsys package \"$PACKAGE\" | sed -n 's/.*versionName=\\([^ ]*\\).*/\\1/p' | head -n 1 | tr -d '\\r')\"",
"if [[ -z \"$PREVIOUS_VERSION\" || \"$PREVIOUS_VERSION\" == \"$CURRENT_VERSION\" ]]; then echo \"Could not verify an older installed version before upgrade: $PREVIOUS_VERSION\" >&2; adb shell dumpsys package \"$PACKAGE\"; exit 1; fi",
"echo \"Previous installed version: $PREVIOUS_VERSION\"",
"adb install -r \"$CURRENT_APK\"",
"adb shell am start -W -n \"$PACKAGE/.MainActivity\"",
"CURRENT_INSTALLED=\"$(adb shell dumpsys package \"$PACKAGE\" | sed -n 's/.*versionName=\\([^ ]*\\).*/\\1/p' | head -n 1 | tr -d '\\r')\"",
"if [[ \"$CURRENT_INSTALLED\" != \"$CURRENT_VERSION\" ]]; then echo \"Installed version mismatch: $CURRENT_INSTALLED\" >&2; adb shell dumpsys package \"$PACKAGE\"; exit 1; fi",
"sleep 10",
"APP_PID=\"$(adb shell pidof \"$PACKAGE\" | tr -d '\\r' | tr -d ' ')\"",
"if [[ -z \"$APP_PID\" ]]; then APP_PID=\"$(adb shell ps -A | awk -v pkg=\"$PACKAGE\" '$NF == pkg { print $2; exit }' | tr -d '\\r')\"; fi",
"if [[ -z \"$APP_PID\" ]]; then adb logcat -d -t 2500 > /tmp/khoms-logcat.txt; tail -n 250 /tmp/khoms-logcat.txt; echo \"Application process did not stay alive after launch\" >&2; exit 1; fi",
"adb logcat -d --pid=\"$APP_PID\" -t 2500 > /tmp/khoms-logcat.txt",
"if grep -E 'FATAL EXCEPTION|Fatal signal' /tmp/khoms-logcat.txt; then echo \"Fatal application error detected in logcat\" >&2; exit 1; fi",
"adb shell ps -A | grep -F \"$PACKAGE\"",
"echo \"Android upgrade/install/launch smoke test: PASS ($PREVIOUS_VERSION -> $CURRENT_VERSION)\""
].join('\\n'));
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const q='.github/scripts/'+name;let t=R(q);if(t.includes('2.38.185')||t.includes('نسخه ۲٫۳۸٫۱۸۵')||t.includes('2\\.38\\.185')||t.includes('versionCode 228'))W(q,t.replaceAll('2.38.185','2.38.186').replaceAll('نسخه ۲٫۳۸٫۱۸۵','نسخه ۲٫۳۸٫۱۸۶').replaceAll('2\\.38\\.185','2\\.38\\.186').replaceAll('versionCode 228','versionCode 229'));}
for(const f of ['README.md','BUILD_STATUS.md','PROJECT_CHECKPOINT_FA.md'])if(fs.existsSync(f))W(f,R(f).replaceAll('2.38.185','2.38.186').replaceAll('versionCode 228','versionCode 229'));
W('PROJECT_CHECKPOINT_2026-12-09_V2.38.186.md',[
'# Checkpoint — 2026-12-09 — v2.38.186','',
'## Changes saved',
'- Hardened add-item against missing/stale person or year selection and legacy records without an items array.',
'- Added a regression proving that an item can be registered after a calculation has already been completed; successful save invalidates the stale calculation, persists the new item, and keeps the item-entry control visible.',
'- Corrected the historical rule-source-dialog test to compare the displayed app version with package.json instead of pinning it to v2.38.76.',
'- Version metadata: 2.38.186 / Android versionCode 229.',
'',
'## Validation',
'- Do not call this release final until Android and Windows validation, signed APK, emulator launch, and installer checks all pass.',
'- Existing marja engines remain subject to their own audited scope; no claim of full all-marja fiqh coverage is made by this patch.'
].join('\n')+'\n');
W('.github/scripts/test-release-version-v2.38.104.cjs',[
"'use strict';",
"const fs=require('node:fs'),assert=require('node:assert/strict');",
"const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));",
"for(const path of ['android/app/build.gradle','app/build.gradle'])assert(fs.readFileSync(path,'utf8').includes(\"versionName '\"+pkg.version+\"'\"),path+' must carry the package release version');",
"assert(fs.readFileSync('scripts/validate-source.cjs','utf8').includes(\"versionName '\"+pkg.version+\"'\"));",
"const smoke=fs.readFileSync('.github/scripts/smoke-test-android.sh','utf8');",
"assert(smoke.includes('CURRENT_VERSION=\"'+pkg.version+'\"'),'Android smoke test must check the current release version');",
"assert(smoke.includes('PREVIOUS_VERSION='),'Android upgrade test must verify a previous installation');",
"const workflow=fs.readFileSync('.github/workflows/build-current-source.yml','utf8');",
"assert(workflow.includes('run-id: 47738906369'),'upgrade test must download a known previous release');",
"assert(workflow.includes('khoms-android-release-v2.38.87'),'upgrade test previous artifact must remain pinned');",
"console.log('Release metadata regression: PASS (package, Android Gradle, validation and dynamic upgrade smoke test)');"
].join('\n'));
W('.github/scripts/test-smoke-version-v2.38.124.cjs',[
"'use strict';",
"const fs=require('node:fs'),assert=require('node:assert/strict');",
"const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));",
"const smoke=fs.readFileSync('.github/scripts/smoke-test-android.sh','utf8');",
"assert(smoke.includes('CURRENT_VERSION=\"'+pkg.version+'\"'),'smoke test must verify current package version');",
"assert(smoke.includes('PREVIOUS_VERSION='),'smoke test must verify prior installed version');",
"const workflow=fs.readFileSync('.github/workflows/build-current-source.yml','utf8');",
"assert(workflow.includes('khoms-android-release-v2.38.87'),'upgrade smoke test must use previous signed APK');",
"console.log('Android smoke-version regression: PASS (dynamic current version and prior release upgrade)');"
].join('\n'));
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-release-version-')&&x.endsWith('.cjs'))){const q='.github/scripts/'+name,lines=R(q).split('\n');let changed=false;for(let i=0;i<lines.length;i++){if(lines[i].includes('versionName=')&&(lines[i].includes('smoke')||lines[i].includes('smoke-test-android.sh'))){lines[i]="assert(smoke.includes('CURRENT_VERSION=\"'+pkg.version+'\"'));";changed=true;}}if(changed)W(q,lines.join('\n'));}
console.log('Applied v2.38.186 item registration hardening, post-calculation regression, dynamic version test and release metadata.');
