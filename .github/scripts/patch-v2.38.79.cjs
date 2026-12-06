'use strict';
const fs=require('node:fs');
const htmlPath='app/src/main/assets/index.html';
let html=fs.readFileSync(htmlPath,'utf8');
const marker='// v2.38.79: prevent moving populated fiscal folders between marjas';
if(!html.includes(marker)){
  const anchor="function saveYearEdit(){";
  const start=html.indexOf(anchor);
  if(start<0) throw new Error('saveYearEdit function not found');
  const target="var cal=document.getElementById('eyc')";
  const at=html.indexOf(target,start);
  if(at<0) throw new Error('saveYearEdit calendar anchor not found');
  const guard=marker+"\n  if(marja!==y.marja && (((y.items||[]).length>0)||((y.cashPayments||[]).length>0)||!!y.result)) return alert('این سال دارای قلم مالی، سابقه پرداخت یا نتیجه محاسبه است؛ برای جلوگیری از انتقال اشتباه اطلاعات به مرجع دیگر، تغییر مرجع این پرونده مجاز نیست. برای مرجع جدید یک سال جداگانه بسازید.');\n  ";
  html=html.slice(0,at)+guard+html.slice(at);
}
html=html.replaceAll('۲٫۳۸٫۷۸','۲٫۳۸٫۷۹').replaceAll('2.38.78','2.38.79');
fs.writeFileSync(htmlPath,html);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
if(pkg.version!=='2.38.78') throw new Error('Unexpected package version '+pkg.version);
pkg.version='2.38.79'; fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle']){
 let g=fs.readFileSync(f,'utf8');
 if(!g.includes("versionCode 124; versionName '2.38.78'")) throw new Error('Unexpected Android version metadata '+f);
 g=g.replace("versionCode 124; versionName '2.38.78'","versionCode 125; versionName '2.38.79'");
 fs.writeFileSync(f,g);
}
let v=fs.readFileSync('scripts/validate-source.cjs','utf8');
if(!v.includes('2.38.78')&&!v.includes('۲٫۳۸٫۷۸')) throw new Error('Validator version marker not found');
v=v.replaceAll('2.38.78','2.38.79').replaceAll('۲٫۳۸٫۷۸','۲٫۳۸٫۷۹').replaceAll('versionCode 124','versionCode 125');
fs.writeFileSync('scripts/validate-source.cjs',v);
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs']){if(fs.existsSync(f)){let t=fs.readFileSync(f,'utf8').replaceAll('۲٫۳۸٫۷۸','۲٫۳۸٫۷۹').replaceAll('2.38.78','2.38.79');fs.writeFileSync(f,t);}}
console.log('Applied v2.38.79: populated fiscal folders cannot be reassigned to another marja.');
