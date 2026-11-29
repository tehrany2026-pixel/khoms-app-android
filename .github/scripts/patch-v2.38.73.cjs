const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function once(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
const icon=`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#B58A3B" android:pathData="M12,4H96C101,4 105,8 105,13V95C105,100 101,104 96,104H12C7,104 3,100 3,95V13C3,8 7,4 12,4Z"/>
    <path android:fillColor="#0B3D2E" android:pathData="M13,7H95C99,7 102,10 102,14V94C102,98 99,101 95,101H13C9,101 6,98 6,94V14C6,10 9,7 13,7Z"/>
    <path android:fillColor="#0F4A35" android:pathData="M18,91V48C18,26 34,13 54,10C74,13 90,26 90,48V91Z"/>
    <path android:fillColor="#0B3D2E" android:strokeColor="#4E9871" android:strokeWidth="2" android:pathData="M20,58V48C20,28 35,17 54,14C73,17 88,28 88,48V58Z"/>
    <path android:fillColor="#D8B66A" android:pathData="M54,13C64.5,13 73,21.5 73,32C73,42.5 64.5,51 54,51C43.5,51 35,42.5 35,32C35,21.5 43.5,13 54,13Z"/>
    <path android:fillColor="#B58A3B" android:pathData="M54,17C62.3,17 69,23.7 69,32C69,40.3 62.3,47 54,47C45.7,47 39,40.3 39,32C39,23.7 45.7,17 54,17Z"/>
    <path android:fillColor="#F7EAC9" android:pathData="M54,22C60,22 64,27 64,33V40H44V33C44,27 48,22 54,22Z"/>
    <path android:fillColor="#0B3D2E" android:pathData="M54,26C58,26 61,29 61,33V40H47V33C47,29 50,26 54,26Z"/>
    <path android:fillColor="#F7EAC9" android:pathData="M17,53C28,47 40,47 52,53V87C40,81 28,81 17,87Z"/>
    <path android:fillColor="#F7EAC9" android:pathData="M56,53C68,47 80,47 91,53V87C80,81 68,81 56,87Z"/>
    <path android:fillColor="#B58A3B" android:pathData="M52,50H56V91H52Z"/>
    <path android:strokeColor="#D8B66A" android:strokeWidth="1.5" android:strokeLineCap="round" android:pathData="M23,62C31,59 39,59 46,62 M23,70C31,67 39,67 46,70 M23,78C31,75 39,75 46,78"/>
    <path android:strokeColor="#B58A3B" android:strokeWidth="3.5" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="M64,69L73,78L87,61"/>
    <path android:fillColor="#D8B66A" android:pathData="M16,90C28,84 41,84 54,90C67,84 80,84 92,90V94C79,88 67,88 54,94C41,88 29,88 16,94Z"/>
    <path android:fillColor="#D8B66A" android:pathData="M12,98H96V100H12Z"/>
</vector>`;
edit('app/src/main/res/drawable/ic_launcher.xml',s=>icon+'\n');
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.72')throw new Error('Unexpected package version '+p.version);p.version='2.38.73';return JSON.stringify(p,null,2)+'\n';});
for(const file of ['app/build.gradle','android/app/build.gradle'])edit(file,s=>once(s,"versionCode 118; versionName '2.38.72'","versionCode 119; versionName '2.38.73'",'bump Android version'));
for(const file of ['README_FA.md','desktop/README_FA.md']){const p=path.join(root,file);if(fs.existsSync(p)){const before=fs.readFileSync(p,'utf8'),after=before.replaceAll('2.38.72','2.38.73').replaceAll('۲٫۳۸٫۷۲','۲٫۳۸٫۷۳');if(after!==before)fs.writeFileSync(p,after);}}
edit('BUILD_STATUS.md',s=>{let out=s.replaceAll('2.38.72','2.38.73').replace('شماره ساخت اندروید: 118','شماره ساخت اندروید: 119');if(!out.includes('بازطراحی آیکون'))out+='\n- نسخه 2.38.73: آیکون اندروید با طرح یکپارچه کتاب حساب، سکّه و نشان تأیید در زمینه سبز زمردی بازطراحی شد.\n';return out;});
edit('scripts/validate-source.cjs',s=>{s=s.replaceAll("versionCode 118; versionName '2.38.72'","versionCode 119; versionName '2.38.73'").replaceAll('2.38.72','2.38.73');return once(s,"assert(fs.existsSync('app/src/main/res/drawable/ic_launcher.xml'), 'Android launcher icon resource missing');","assert(fs.existsSync('app/src/main/res/drawable/ic_launcher.xml'), 'Android launcher icon resource missing');\nassert(fs.readFileSync('app/src/main/res/drawable/ic_launcher.xml','utf8').includes('M64,69L73,78L87,61'), 'Redesigned khums launcher mark missing');",'validate redesigned launcher icon');});
edit('.github/scripts/test-launcher-icon-v2.38.37.cjs',s=>{s=s.replace("assert.ok(s.includes('M17,53')&&s.includes('M56,53'));","assert.ok(s.includes('M17,53')&&s.includes('M56,53'));\nassert.ok(s.includes('M64,69L73,78L87,61'),'gold checkmark should be present');\nassert.ok(s.includes('M54,22C60,22 64,27 64,33'),'coin motif should be present');");s=s.replace('PASS (5 checks)','PASS (7 checks)');return s;});
console.log('Khoms 2.38.73 replaces the Android launcher icon with the redesigned ledger/coin/checkmark mark.');
