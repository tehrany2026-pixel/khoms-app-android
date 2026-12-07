'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,oldText,newText){
 const s=read(p),count=s.split(oldText).length-1;
 if(count!==1)throw new Error(p+': expected exactly one occurrence; found '+count+' for '+oldText);
 write(p,s.replace(oldText,newText));
}
const htmlPath='app/src/main/assets/index.html';
let html=read(htmlPath);
if(!html.includes("id: 'kafan_source_registry'")){
 const anchor="            { id: 'jabr', title: 'قاعده جبر و جبران خسارت'";
 if(!html.includes(anchor))throw new Error('Sistani rule registry insertion anchor not found');
 const entry="            { id: 'kafan_source_registry', title: 'کفن و وسایل کفن', source: 'https://www.sistani.org/persian/book/26576/6172/', issue: '611, 634', when: 'کفن', active: true, engine: 'decision_engine_v2_guarded', desc: 'قاعده کفن و قطعات کفن که برای احرام یا نماز تهیه شده‌اند؛ منبع خرید، استفاده برای متوفی، شأن عرفی و وضعیت نیاز تا پایان سال جداگانه بررسی می‌شود.' },\n";
 html=html.replace(anchor,entry+anchor);
}
const ruleCount=(html.match(/when: 'کفن'/g)||[]).length;
if(ruleCount!==1)throw new Error('Expected exactly one registered Sistani kafan source rule; found '+ruleCount);
const oldRuleVersion="version: '2026-12-07-sistani-fiscal-ledger-2.38.103'";
if(!html.includes(oldRuleVersion)&&!html.includes("version: '2026-12-07-sistani-fiscal-ledger-2.38.170'"))throw new Error('Sistani rule-version anchor missing');
if(html.includes(oldRuleVersion))html=html.replace(oldRuleVersion,"version: '2026-12-07-sistani-fiscal-ledger-2.38.170'");
write(htmlPath,html);
replaceOnce('package.json','"version": "2.38.169"','"version": "2.38.170"');
replaceOnce('app/build.gradle',"versionCode 215; versionName '2.38.169'","versionCode 216; versionName '2.38.170'");
replaceOnce('android/app/build.gradle',"versionCode 215; versionName '2.38.169'","versionCode 216; versionName '2.38.170'");
const validator='scripts/validate-source.cjs';
let v=read(validator);
const oldAndroid="versionCode 215; versionName '2.38.169'";
if((v.split(oldAndroid).length-1)!==2)throw new Error('Expected two Android version assertions in source validator');
v=v.replaceAll(oldAndroid,"versionCode 216; versionName '2.38.170'");
if((v.split("'2.38.169'").length-1)!==1)throw new Error('Expected one package version assertion in source validator');
v=v.replace("'2.38.169'","'2.38.170'").replace('Khoms 2.38.169 source validation: PASS','Khoms 2.38.170 source validation: PASS');
write(validator,v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){
 const p='.github/scripts/'+name;let t=read(p);
 t=t.replaceAll('2\\.38\\.169','2\\.38\\.170').replaceAll('2.38.169','2.38.170').replaceAll('versionCode 215','versionCode 216');
 t=t.replaceAll('2026-12-07-sistani-fiscal-ledger-2.38.103','2026-12-07-sistani-fiscal-ledger-2.38.170');
 write(p,t);
}
replaceOnce('.github/scripts/smoke-test-android.sh','versionName=2.38.169','versionName=2.38.170');
console.log('v2.38.170 source patch: PASS');
