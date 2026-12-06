const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
const icon=String.raw`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#0B3D2E" android:pathData="M12,5H96C100.4,5 104,8.6 104,13V95C104,99.4 100.4,103 96,103H12C7.6,103 4,99.4 4,95V13C4,8.6 7.6,5 12,5Z"/>
    <path android:fillColor="#D8B66A" android:pathData="M54,13C64.5,13 73,21.5 73,32C73,42.5 64.5,51 54,51C43.5,51 35,42.5 35,32C35,21.5 43.5,13 54,13Z"/>
    <path android:fillColor="#0B3D2E" android:pathData="M51,21H57V43H51Z"/>
    <path android:fillColor="#F7EAC9" android:pathData="M17,53C28,47 40,47 52,53V87C40,81 28,81 17,87Z"/>
    <path android:fillColor="#F7EAC9" android:pathData="M56,53C68,47 80,47 91,53V87C80,81 68,81 56,87Z"/>
    <path android:fillColor="#D8B66A" android:pathData="M52,50H56V90H52Z"/>
    <path android:fillColor="#B58A3B" android:pathData="M23,62H45V64H23Z M23,70H45V72H23Z M23,78H45V80H23Z M63,62H85V64H63Z M63,70H85V72H63Z M63,78H85V80H63Z"/>
    <path android:fillColor="#D8B66A" android:pathData="M16,90C28,84 41,84 54,90C67,84 80,84 92,90V94C79,88 67,88 54,94C41,88 29,88 16,94Z"/>
    <path android:fillColor="#D8B66A" android:pathData="M12,98H96V100H12Z"/>
</vector>
`;
function walk(dir){if(!fs.existsSync(dir))return [];var out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const q=path.join(dir,e.name);if(e.isDirectory())out=out.concat(walk(q));else if(/(ic_launcher|launcher_icon|app_icon)\.(xml|png|webp)$/i.test(e.name))out.push(q);}return out;}
const matches=walk('android/app/src/main/res').concat(walk('app/src/main/res'));
console.log('Launcher icon candidates:',matches);
const iconPath=matches.find(q=>q.endsWith('.xml')&&fs.readFileSync(q,'utf8').includes('<vector'));
if(iconPath){fs.writeFileSync(iconPath,icon);console.log('Updated launcher vector:',iconPath);}else console.log('No source vector launcher icon found; retaining existing resource.');
function walkFiles(dir){if(!fs.existsSync(dir))return [];var out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const q=path.join(dir,e.name);if(e.isDirectory()&&!['node_modules','.git','build'].includes(e.name))out=out.concat(walkFiles(q));else if(e.isFile()&&(e.name==='build.gradle'||e.name==='build.gradle.kts'||e.name==='AndroidManifest.xml'))out.push(q);}return out;}
var versionFiles=walkFiles('app').concat(walkFiles('android')),updatedVersionFiles=[];
for(const vf of versionFiles){var vs=fs.readFileSync(vf,'utf8'),next=vs.replaceAll("versionCode 82","versionCode 83").replaceAll("versionName '2.38.36'","versionName '2.38.37'").replaceAll('versionName "2.38.36"','versionName "2.38.37"');if(next!==vs){fs.writeFileSync(vf,next);updatedVersionFiles.push(vf);}}
if(!updatedVersionFiles.length)throw new Error('Android version metadata files were not updated: '+versionFiles.join(', '));
console.log('Updated Android version metadata:',updatedVersionFiles);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));if(pkg.version!=='2.38.36')throw new Error('Unexpected package version '+pkg.version);pkg.version='2.38.37';fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
const validator=path.join(root,'scripts/validate-source.cjs');if(fs.existsSync(validator)){let v=fs.readFileSync(validator,'utf8');v=v.replaceAll('2.38.36','2.38.37').replaceAll('versionCode 82','versionCode 83');fs.writeFileSync(validator,v);}
console.log('Updated Android launcher icon to a Persian-first accounting book and coin emblem');
