'use strict';
const fs=require('node:fs');
function edit(path,fn){const before=fs.readFileSync(path,'utf8'),after=fn(before);if(after===before)throw new Error('No release-version change in '+path);fs.writeFileSync(path,after);}
const p=JSON.parse(fs.readFileSync('package.json','utf8'));
if(p.version!=='2.38.87')throw new Error('Unexpected desktop package version '+p.version);
p.version='2.38.103';
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');
for(const path of ['android/app/build.gradle','app/build.gradle'])edit(path,s=>{const old="versionCode 133; versionName '2.38.87'",next="versionCode 149; versionName '2.38.103'";if(s.split(old).length!==2)throw new Error('Android version anchor mismatch in '+path);return s.replace(old,next);});
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 133; versionName '2.38.87'","versionCode 149; versionName '2.38.103'").replaceAll("'2.38.87'","'2.38.103'").replaceAll('2.38.87','2.38.103'));
edit('.github/scripts/smoke-test-android.sh',s=>{const old="versionName=2.38.87";if(s.split(old).length!==2)throw new Error('Android smoke version anchor mismatch');return s.replace(old,"versionName=2.38.103");});
for(const path of ['.github/workflows/build-current-source.yml','.github/workflows/build-from-archive.yml'])edit(path,s=>s.replaceAll('v2.38.87','v2.38.103').replaceAll('versionName=2.38.87','versionName=2.38.103'));
console.log('Release metadata advanced to app version 2.38.103 / Android versionCode 149.');
