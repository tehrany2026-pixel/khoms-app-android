'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function once(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+' anchor count '+n+': '+a.slice(0,90));write(p,s.replace(a,b));}
const hp='app/src/main/assets/index.html';let h=read(hp);
function removeBlock(start,end){const a=h.indexOf(start),b=h.indexOf(end,a);if(a<0||b<=a)throw new Error('HTML block missing: '+start);h=h.slice(0,a)+h.slice(b);}
removeBlock("    livestock: { title: 'دام و طیور و حیوانات پرورشی'",'    "کفن":');
h=h.replace(/\s*\{ id: 'livestock_643_644'[^\n]*\n/,'\n');
h=h.replace('<option value=\\"livestock\\">دام و طیور و حیوانات پرورشی</option>','');
removeBlock('function livestockReviewFieldsHtml(){','\nfunction bodySaleReviewFieldsHtml()');
h=h.replace('personalAssetReviewFieldsHtml() + livestockReviewFieldsHtml() + expenseReviewFieldsHtml()','personalAssetReviewFieldsHtml() + expenseReviewFieldsHtml()');
h=h.replace(" livestock: 'دام و طیور و حیوانات پرورشی',",'');
h=h.replace("livestock: ['livestock'], ",'');
h=h.replace(/\n\s*livestock:\[\['m_livestock_purpose'[^\n]*\],/,'');
h=h.replace(/\n\s*if\(type==='livestock'[^\n]*\n/,'\n');
h=h.replace(/'livestock_purpose':'m_livestock_purpose','livestock_purchase_source':'m_livestock_purchase_source','livestock_total_count':'m_livestock_total_count','livestock_family_count':'m_livestock_family_count','livestock_designated':'m_livestock_designated','livestock_animal_values':'m_livestock_animal_values','livestock_family_ids':'m_livestock_family_ids',/,'');
if(h.includes("livestock: { title:")||h.includes("livestock_643_644")||h.includes('function livestockReviewFieldsHtml()')||h.includes("'livestock_purpose':'m_livestock_purpose'"))throw new Error('duplicate livestock route removal incomplete');
h=h.replace("version: '2026-12-07-sistani-fiscal-ledger-2.38.171'","version: '2026-12-07-sistani-fiscal-ledger-2.38.172'");write(hp,h);
once('package.json','"version": "2.38.171"','"version": "2.38.172"');
once('app/build.gradle',"versionCode 217; versionName '2.38.171'","versionCode 218; versionName '2.38.172'");
once('android/app/build.gradle',"versionCode 217; versionName '2.38.171'","versionCode 218; versionName '2.38.172'");
let v=read('scripts/validate-source.cjs');const old="versionCode 217; versionName '2.38.171'";if(v.split(old).length-1!==2)throw new Error('validator Android version count');v=v.replaceAll(old,"versionCode 218; versionName '2.38.172'").replace("'2.38.171'","'2.38.172'").replace('Khoms 2.38.171 source validation: PASS','Khoms 2.38.172 source validation: PASS');write('scripts/validate-source.cjs',v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+name;let t=read(p);t=t.replaceAll('2\\.38\\.171','2\\.38\\.172').replaceAll('2.38.171','2.38.172').replaceAll('versionCode 217','versionCode 218').replaceAll('2026-12-07-sistani-fiscal-ledger-2.38.171','2026-12-07-sistani-fiscal-ledger-2.38.172');write(p,t);}
once('.github/scripts/smoke-test-android.sh','versionName=2.38.171','versionName=2.38.172');
const ep='engines/sistani-selected.js';let e=read(ep);
e=e.replace('// Production integration: livestock issues 643-644 are wired; goodwill 642 and trade-appreciation remain isolated.','// Reference rules for selected Sistani issues 642-645; production mirrors are tested in the runtime parity suite.');
const start=e.indexOf("if (m.acquired_from_current_year_income === 'yes') {");
const end=e.indexOf("\n  if (m.money_year_passed",start);
if(start<0||end<=start)throw new Error('goodwill642 source branch not found for production alignment');
const goodwillBlock=[
"if (m.acquired_from_current_year_income === 'yes') {",
"    if (m.sold_this_year !== 'no') return review('وضعیت باقی بودن حق سرقفلی تا پایان سال باید مشخص شود.');",
"    if (!money(m.year_end_value) || Number(m.year_end_value) <= 0) return review('ارزش سرقفلی در پایان سال ثبت نشده است.');",
"    return taxable(Number(m.year_end_value), 'سرقفلی با درآمد بین سال تحصیل شده و تا پایان سال دارای ارزش مالی بوده است؛ ارزش پایان سال مبنای خمس است.', { issue: 642 });",
"  }"
].join("\n");
e=e.slice(0,start)+goodwillBlock+e.slice(end);
write(ep,e);
const mt='engines/tests/sistani-selected.test.cjs';let t=read(mt);const test="assert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'no',acquired_from_current_year_income:'no',money_year_passed:'yes',purchase_price:100}).base,100);";t=t.replace(test,test+"\nassert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'no',acquired_from_current_year_income:'yes',year_end_value:200}).base,200);").replace("assert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'no',acquired_from_current_year_income:'yes',year_end_value:200}).status,'review');",'');const soldTest="assert.equal(e.goodwill642({financial_value:'yes',sold_this_year:'yes',sale_proceeds:100}).status,'review');";if(!t.includes(soldTest))t=t.replace('assert.equal(e.tradeAppreciation645',soldTest+'\nassert.equal(e.tradeAppreciation645');t=t.replace('Sistani selected issues 642-645: PASS (6 assertions)','Sistani selected issues 642-645: PASS (7 assertions)');write(mt,t);
const scope='engines/VALIDATION_SCOPE.md';let doc=read(scope);doc=doc.replace(/## Sistani livestock 643-644 — v2\.38\.171[\s\S]*$/,"## Sistani selected issues 642-645 — v2.38.172\n\n- The duplicate standalone livestock item was removed; the production path is the existing property-asset mode animal_breeding, which also routes sale-purpose herds through the trade-capital rule.\n- The production goodwill path is property_asset.goodwill_right; the production trade-appreciation path is trade_asset. Runtime parity tests now exercise these existing routes against the selected reference rules.\n- Incomplete facts, unverified capital sources, and inflation-only appreciation remain in review rather than receiving a guessed result.\n- Official sources: https://www.sistani.org/persian/book/26576/6355/ (643-644), https://www.sistani.org/persian/book/26576/6354/ (642), https://www.sistani.org/persian/book/26576/6356/ (645).\n");write(scope,doc);
console.log('v2.38.172 duplicate-route cleanup and selected-rule parity prep: PASS');
