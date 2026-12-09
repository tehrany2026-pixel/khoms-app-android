'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,oldText,newText){
  let s=read(p);
  if(s.includes(newText))return;
  if(!s.includes(oldText))throw new Error(p+' patch anchor missing: '+oldText.slice(0,120));
  write(p,s.replace(oldText,newText));
}
const html='app/src/main/assets/index.html';
fs.copyFileSync('engines/sistani-selected.js','app/src/main/assets/sistani-selected-engine.js');
fs.copyFileSync('engines/sistani-production-adapter.js','app/src/main/assets/sistani-production-adapter.js');
replaceOnce(html,
  '<script src="javadi-amoli-runtime.js"></script><script>',
  '<script src="javadi-amoli-runtime.js"></script><script src="sistani-selected-engine.js"></script><script src="sistani-production-adapter.js"></script><script>');
let decisionHtml=read(html);
const decisionOld=/property_asset: \{ title: '[^']*', issue: '642, 652-657'/;
const decisionNew="property_asset: { title: 'ملک، مغازه، سرقفلی، باغ و ساخت‌وساز؛ قواعد منتخب', issue: '642, 652-667, 671-675'";
if(!decisionHtml.includes(decisionNew)){
  if(!decisionOld.test(decisionHtml))throw new Error('property_asset decision metadata anchor missing');
  decisionHtml=decisionHtml.replace(decisionOld,decisionNew);
  write(html,decisionHtml);
}
replaceOnce(html,
  "            var current = Math.max(0, Number(m.property_current_value) || Number(m.amount) || 0);",
  "            var selectedSistaniModes=['rental_house_construction_659','shroud_appreciation_660','taxed_asset_growth_661_662','commercial_timber_trees_663','mixed_maturity_crops_664','orchard_for_fruit_665','orchard_as_trade_asset_666','barren_land_tahjir_667','gold_currency_dealer_668','other_trade_capital_benchmark_669','inventory_valuation_670','deferred_service_wages_671','multi_year_sale_rent_672_674','tenant_prepaid_rent_675','bank_investment_676_678','stock_tax_679_683'];\n            if(selectedSistaniModes.indexOf(goodwillMode)>=0){if(typeof window!=='undefined'&&window.KhomsSistaniSelectedRuntime&&window.KhomsSistaniSelectedRuntime.supports(goodwillMode))return window.KhomsSistaniSelectedRuntime.decide(goodwillMode,m);return {status:'review',reason:'موتور مستقل قواعد منتخب سیستانی بارگذاری نشده است؛ محاسبه قطعی متوقف شد.'};}\n            var current = Math.max(0, Number(m.property_current_value) || Number(m.amount) || 0);");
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
for(const f of ['app/src/main/assets/sistani-selected-engine.js','app/src/main/assets/sistani-production-adapter.js'])
  if(!pkg.build.files.includes(f))pkg.build.files.push(f);
write('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle'])
  replaceOnce(f,"versionCode 222; versionName '2.38.179'","versionCode 223; versionName '2.38.180'");
replaceOnce('.github/scripts/smoke-test-android.sh','versionName=2.38.179','versionName=2.38.180');
let v=read('scripts/validate-source.cjs')
  .replaceAll("versionCode 222; versionName '2.38.179'","versionCode 223; versionName '2.38.180'")
  .replaceAll("pkg.version, '2.38.179'","pkg.version, '2.38.180'")
  .replaceAll('Khoms 2.38.179 source validation: PASS','Khoms 2.38.180 source validation: PASS')
  .replaceAll('نسخه ۲٫۳۸٫۱۷۹','نسخه ۲٫۳۸٫۱۸۰')
  .replaceAll('636-637, 642-644, 652-657','636-637, 642-644, 652-667, 671-675')
  .replaceAll(`issue: '636-637, 652-657', when: 'property_asset'`,`issue: '636-637, 642-644, 652-667, 671-675'`);
if(!v.includes('sistani-production-adapter.js')){
  const anchor="assert(html.includes('goldFxReviewFieldsHtml')";
  const i=v.indexOf(anchor);
  if(i>=0)v=v.slice(0,i)+"assert(html.includes('sistani-selected-engine.js'), 'Sistani selected rules asset must be loaded');\nassert(html.includes('sistani-production-adapter.js'), 'Sistani production adapter asset must be loaded');\nassert(html.includes('window.KhomsSistaniSelectedRuntime.decide(goodwillMode,m)'), 'Sistani property decisions must use the independent selected-rule adapter');\n"+v.slice(i);
}
write('scripts/validate-source.cjs',v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){
  const p='.github/scripts/'+name;
  let s=read(p).replaceAll('2.38.179','2.38.180').replaceAll('2\\.38\\.179','2\\.38\\.180').replaceAll('versionCode 222','versionCode 223').replaceAll('نسخه ۲٫۳۸٫۱۷۹','نسخه ۲٫۳۸٫۱۸۰')
    .replaceAll("issue: '636-637, 652-657', when: 'property_asset'","issue: '636-637, 642-644, 652-667, 671-675'");
  write(p,s);
}
replaceOnce('.github/scripts/test-property-issues-636-637-v2.38.58.cjs',
  "issue: '636-637, 652-657', when: 'property_asset'",
  "issue: '636-637, 642-644, 652-667, 671-675'");
console.log('Khoms v2.38.180: production adapter wired for Sistani issues 659-667 and 671-675');
