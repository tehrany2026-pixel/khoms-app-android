'use strict';
const fs=require('node:fs');
function replace(path,from,to){const s=fs.readFileSync(path,'utf8');if(!s.includes(from))throw new Error('Expected version anchor missing in '+path+': '+from);fs.writeFileSync(path,s.replace(from,to));}
replace('app/src/main/assets/index.html','نسخه ۲٫۳۸٫۸۷ · ثبت و ممیزی پرونده‌های خمس','نسخه ۲٫۳۸٫۱۶۸ · ثبت و ممیزی پرونده‌های خمس');
for(const path of ['app/build.gradle','android/app/build.gradle'])replace(path,"versionCode 213; versionName '2.38.167'","versionCode 214; versionName '2.38.168'");
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));if(pkg.version!=='2.38.167')throw new Error('package.json is not v2.38.167');pkg.version='2.38.168';fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
let validator=fs.readFileSync('scripts/validate-source.cjs','utf8');validator=validator.replaceAll("versionCode 213; versionName '2.38.167'","versionCode 214; versionName '2.38.168'").replaceAll("'2.38.167'","'2.38.168'").replaceAll('2.38.167','2.38.168').replace('نسخه ۲٫۳۸٫۸۷','نسخه ۲٫۳۸٫۱۶۸');fs.writeFileSync('scripts/validate-source.cjs',validator);
replace('.github/scripts/smoke-test-android.sh','versionName=2.38.167','versionName=2.38.168');
for(const file of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs')&&x!=='test-release-version-v2.38.168.cjs')){const path='.github/scripts/'+file;let test=fs.readFileSync(path,'utf8');test=test.replaceAll('نسخه ۲٫۳۸٫۸۷','نسخه ۲٫۳۸٫۱۶۸').replaceAll('versionName=2.38.87','versionName=2.38.168').replaceAll('2.38.167','2.38.168').replaceAll('versionCode 213','versionCode 214');fs.writeFileSync(path,test);}
console.log('v2.38.168 metadata synchronized: PASS');
