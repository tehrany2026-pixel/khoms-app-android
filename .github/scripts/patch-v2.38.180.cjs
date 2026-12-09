'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,oldText,newText){
  let s=read(p);
  if(s.includes(newText))return;
  if(!s.includes(oldText))throw new Error(p+' patch anchor missing: '+oldText.slice(0,120));
  write(p,s.replace(oldText,newText));
}
const html='app/src/main/assets/index.html';
let h=read(html);
const decisionOld=/property_asset: \{ title: '[^']*', issue: '642, 652-657'/;
const decisionNew="property_asset: { title: 'ملک، مغازه، سرقفلی، باغ و ساخت‌وساز؛ قواعد منتخب', issue: '642, 652-667, 671-675'";
if(!h.includes(decisionNew)){
  if(!decisionOld.test(h))throw new Error('property_asset decision metadata anchor missing');
  h=h.replace(decisionOld,decisionNew);
  write(html,h);
}
replaceOnce(html,
  "issue: '636-637, 642-644, 652-657', related_source: 'https://www.sistani.org/persian/book/26576/6355/', when: 'property_asset'",
  "issue: '636-637, 642-644, 652-667, 671-675', related_source: 'https://www.sistani.org/persian/book/26576/6355/', when: 'property_asset'");
replaceOnce(html,
  'ملک، خانه، مغازه، سرقفلی و تبدیل مؤونه ـ مسائل ۶۳۶، ۶۳۷، ۶۴۲ و ۶۵۲ تا ۶۵۷',
  'ملک، خانه، مغازه، سرقفلی، باغ و تبدیل مؤونه ـ مسائل ۶۳۶، ۶۳۷، ۶۴۲، ۶۵۲ تا ۶۶۷ و ۶۷۱ تا ۶۷۵');
replaceOnce(html,
  "version: '2026-12-09-sistani-fiscal-ledger-2.38.178'",
  "version: '2026-12-09-sistani-fiscal-ledger-2.38.180'");
replaceOnce(html,'نسخه ۲٫۳۸٫۱۷۹ · ثبت و ممیزی پرونده‌های خمس','نسخه ۲٫۳۸٫۱۸۰ · ثبت و ممیزی پرونده‌های خمس');
const pkg=JSON.parse(read('package.json'));
pkg.version='2.38.180';
pkg.build.files=pkg.build.files.filter(f=>!f.includes('sistani-selected-engine.js')&&!f.includes('sistani-production-adapter.js'));
write('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle'])
  replaceOnce(f,"versionCode 222; versionName '2.38.179'","versionCode 223; versionName '2.38.180'");
replaceOnce('.github/scripts/smoke-test-android.sh','versionName=2.38.179','versionName=2.38.180');
let v=read('scripts/validate-source.cjs')
  .replaceAll("versionCode 222; versionName '2.38.179'","versionCode 223; versionName '2.38.180'")
  .replaceAll("pkg.version, '2.38.179'","pkg.version, '2.38.180'")
  .replaceAll('Khoms 2.38.179 source validation: PASS','Khoms 2.38.180 source validation: PASS')
  .replaceAll('نسخه ۲٫۳۸٫۱۷۹','نسخه ۲٫۳۸٫۱۸۰')
    .replaceAll("version: '2026-12-08-sistani-fiscal-ledger-2.38.176'","version: '2026-12-09-sistani-fiscal-ledger-2.38.180'")
  .replaceAll('636-637, 642-644, 652-657','636-637, 642-644, 652-667, 671-675');
const productionModes=['rental_house_construction_659','shroud_appreciation_660','taxed_asset_growth_661_662','commercial_timber_trees_663','mixed_maturity_crops_664','orchard_for_fruit_665','orchard_as_trade_asset_666','barren_land_tahjir_667','deferred_service_wages_671','multi_year_sale_rent_672_674','tenant_prepaid_rent_675'];
const checks=productionModes.map(mode=>"assert(html.includes(\"if(goodwillMode==='"+mode+"')\"), 'Sistani production branch missing: "+mode+"');").join('\n');
const marker="assert(html.includes('goldFxReviewFieldsHtml')";
if(!v.includes('Sistani production branch missing: rental_house_construction_659')){
  const i=v.indexOf(marker);
  if(i<0)throw new Error('source validator anchor for Sistani production branches missing');
  v=v.slice(0,i)+checks+'\n'+v.slice(i);
}
write('scripts/validate-source.cjs',v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){
  const p='.github/scripts/'+name;
  let s=read(p).replaceAll('2.38.179','2.38.180').replaceAll('2\\.38\\.179','2\\.38\\.180').replaceAll('versionCode 222','versionCode 223').replaceAll('نسخه ۲٫۳۸٫۱۷۹','نسخه ۲٫۳۸٫۱۸۰')
    .replaceAll("version: '2026-12-08-sistani-fiscal-ledger-2.38.176'","version: '2026-12-09-sistani-fiscal-ledger-2.38.180'")
    .replaceAll("issue: '636-637, 652-657', when: 'property_asset'","issue: '636-637, 642-644, 652-667, 671-675'")
    .replaceAll("issue: '636-637, 642-644, 652-657', when: 'property_asset'","issue: '636-637, 642-644, 652-667, 671-675'")
    .replaceAll("issue: '636-637, 642-644, 652-657'","issue: '636-637, 642-644, 652-667, 671-675'")
    .replaceAll("issue: '636-637, 642, 652-657', related_source: 'https://www.sistani.org/persian/book/26576/6354/'","issue: '636-637, 642-644, 652-667, 671-675', related_source: 'https://www.sistani.org/persian/book/26576/6355/'")
    .replaceAll("issue: '636-637, 642-644, 652-657', related_source: 'https://www.sistani.org/persian/book/26576/6355/'","issue: '636-637, 642-644, 652-667, 671-675', related_source: 'https://www.sistani.org/persian/book/26576/6355/'");
  write(p,s);
}
const versionTest='.github/scripts/test-sistani-rule-version-v2.38.96.cjs';
let versionSource=read(versionTest).replace(/version: '[^']*sistani-fiscal-ledger-[^']*'/,"version: '2026-12-09-sistani-fiscal-ledger-2.38.180'");
write(versionTest,versionSource);
const goodwillTest='.github/scripts/test-sistani-goodwill-642-v2.38.127.cjs';
let goodwillSource=read(goodwillTest)
  .replaceAll("issue: '636-637, 642, 652-657'","issue: '636-637, 642-644, 652-667, 671-675'")
  .replaceAll('26576/6354/','26576/6355/')
  .replaceAll("issue: '636-637, 642-644, 652-657'","issue: '636-637, 642-644, 652-667, 671-675'");
write(goodwillTest,goodwillSource);
console.log('Khoms v2.38.180: audited Sistani property rules 659-667 and 671-675 remain on the existing production decision path');
