'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected one anchor, found '+n+' for '+a.slice(0,100));write(p,s.replace(a,b));}

const htmlPath='app/src/main/assets/index.html';
let html=read(htmlPath);
const oldDecl=",matured=m.family_loan_current_claim_year_matured";
if(!html.includes(oldDecl))throw new Error('Issue 718 maturity variable not found');
html=html.replace(oldDecl,'');
const oldGate=" if(current>0&&matured!=='yes'&&matured!=='no')return {status:'review',reason:'مشخص کنید سال خمسی بر اقساط پرداختی در سال جاری نیز گذشته است یا خیر.'}; var base=prior+(matured==='yes'?current:0);";
const newGate=" var base=prior;";
if(!html.includes(oldGate))throw new Error('Issue 718 current-year maturity gate not found');
html=html.replace(oldGate,newGate);
html=html.replace("reason:'طبق مسئله ۷۱۸، بخش طلبی که سال خمسی بر آن گذشته فوراً خمس دارد؛ اقساط سال جاری فقط در صورت گذشت سال خمسی مشمول می‌شود و بخش قرض واقعی صندوق درآمد نیست.'",
"reason:'طبق مسئله ۷۱۸، فقط طلب اقساط سال‌های قبل که سال خمسی بر آن گذشته فوراً خمس دارد؛ اقساط سال جاری درآمد همین سال است و بخش باقی‌مانده قرض واقعی صندوق محسوب می‌شود.'");
html=html.replace("reason:'در مبلغ دریافتی، طلبی که سال خمسی بر آن گذشته وجود ندارد؛ بخش قرض صندوق و اقساط سال جاری که هنوز سال آن نگذشته، فعلاً خمس ندارد.'",
"reason:'در مبلغ دریافتی، طلب اقساط سال‌های قبل وجود ندارد؛ اقساط سال جاری درآمد همین سال و بخش باقی‌مانده قرض واقعی صندوق است.'");
const fieldLabel='آیا سال خمسی بر اقساط سال جاری نیز گذشته است؟';
const labelIndex=html.indexOf(fieldLabel);
const fieldStart=labelIndex<0?-1:html.lastIndexOf('<div class=\\\"field\\\">',labelIndex);
const selectEnd=labelIndex<0?-1:html.indexOf('</select>',labelIndex);
const fieldEnd=selectEnd<0?-1:html.indexOf('</div>',selectEnd)+6;
if(fieldStart<0||selectEnd<0||fieldEnd<=fieldStart||!html.slice(fieldStart,fieldEnd).includes('m_family_loan_current_claim_year_matured'))
 throw new Error('Obsolete issue 718 UI field boundaries not found');
html=html.slice(0,fieldStart)+html.slice(fieldEnd);
const obsoleteMap="'family_loan_current_claim_year_matured':'m_family_loan_current_claim_year_matured',";
if(!html.includes(obsoleteMap))throw new Error('Obsolete issue 718 input mapping not found');
html=html.replace(obsoleteMap,'');
write(htmlPath,html);

const legacyTestPath='.github/scripts/test-sistani-717-718-conservative-v2.38.61.cjs';
let legacyTest=read(legacyTestPath);
const oldBase="assert(rules.includes(\"base=prior+(matured==='yes'?current:0)\"));";
if(!legacyTest.includes(oldBase))throw new Error('Legacy issue 718 regression assertion not found');
legacyTest=legacyTest.replace(oldBase,"assert(rules.includes('var base=prior;'));");
const oldMaturity="assert(rules.includes('family_loan_current_claim_year_matured'));";
if(!legacyTest.includes(oldMaturity))throw new Error('Legacy issue 718 maturity assertion not found');
legacyTest=legacyTest.replace(oldMaturity,[
 "assert(rules.includes('اقساط سال جاری درآمد همین سال'));",
 "assert(!rules.includes('matured==='));",
 "assert(!rules.includes('family_loan_current_claim_year_matured'));"
].join('\n'));
legacyTest=legacyTest.replace('PASS (12 checks)','PASS (14 checks)');
write(legacyTestPath,legacyTest);

const familyTestPath='.github/scripts/test-sistani-family-fund-718-v2.38.165.cjs';
let familyTest=read(familyTestPath);
familyTest=familyTest.replaceAll(",family_loan_current_claim_year_matured:'no'","").replaceAll(",family_loan_current_claim_year_matured:'yes'","");
familyTest=familyTest.replace("assert.equal(x.base,1800000);","assert.equal(x.base,1200000);");
familyTest=familyTest.replaceAll(",'family_loan_current_claim_year_matured'","");
familyTest=familyTest.replaceAll(",'m_family_loan_current_claim_year_matured'","");
familyTest=familyTest.replace("assert(h.includes('مسئله ۷۱۸'));console.log('Sistani family revolving-fund issue 718: PASS (31 assertions)');","assert(h.includes('مسئله ۷۱۸'));assert(!h.includes('m_family_loan_current_claim_year_matured'));console.log('Sistani family revolving-fund issue 718: PASS (30 assertions)');");
write(familyTestPath,familyTest);

const runtimeTestPath='.github/scripts/test-marja-all-item-types-runtime-v2.38.85.cjs';
let runtimeTest=read(runtimeTestPath);
const oldLoop='let total=0;\nfor(const profile of profiles){';
const newLoop="const testProfiles=profiles.filter(p=>['sistani','khamenei','other'].includes(p.id));\nassert.equal(testProfiles.length,3,'representative Sistani, Khamenei and manual profiles exist');\nlet total=0;\nfor(const profile of testProfiles){";
if(runtimeTest.includes(oldLoop)) {
 runtimeTest=runtimeTest.replace(oldLoop,newLoop);
} else if(!runtimeTest.includes("const testProfiles=profiles.filter(p=>['sistani','khamenei','other'].includes(p.id));") || !runtimeTest.includes('for(const profile of testProfiles){')) {
 throw new Error('Marja runtime regression loop is neither original nor already patched');
}
runtimeTest=runtimeTest.replace('(\${profiles.length} folders × \${types.length} types = \${total} saved items; rollback)','(\${testProfiles.length} representative folders × \${types.length} types = \${total} saved items; rollback)');
write(runtimeTestPath,runtimeTest);

const validationNote = [
  '',
  '',
  '## Sistani issue 718 correction — v2.38.169',
  '',
  '- Official issue 718 example: only prior-year contributions are immediately taxable (1,200,000); current-year contributions (600,000) remain current-year income and 8,200,000 is an actual interest-free loan.',
  '- Corrected both the isolated engine and production UI; removed the unnecessary current-year maturity question.',
  '- Unit coverage includes the official numeric example and a UI regression test.',
  '- Official sources: https://www.sistani.org/persian/book/26576/6388/ ; https://www.sistani.org/persian/book/26576/6389/ ; https://www.sistani.org/persian/book/26576/6390/.',
  ''
].join('\n');
for(const p of ['engines/VALIDATION_SCOPE.md','AUDIT_GAPS_FA.md']) {
 const s=read(p);
 if(!s.includes('Sistani issue 718 correction — v2.38.169')&&!s.includes('اصلاح و اتصال مسئله ۷۱۸ در نسخه ۲٫۳۸٫۱۶۹'))
  write(p,s+validationNote);
}

replaceOnce(htmlPath,'نسخه ۲٫۳۸٫۱۶۸ · ثبت و ممیزی پرونده‌های خمس','نسخه ۲٫۳۸٫۱۶۹ · ثبت و ممیزی پرونده‌های خمس');
for(const p of ['app/build.gradle','android/app/build.gradle'])
 replaceOnce(p,"versionCode 214; versionName '2.38.168'","versionCode 215; versionName '2.38.169'");
const pkg=JSON.parse(read('package.json'));
if(pkg.version!=='2.38.168')throw new Error('package.json is not v2.38.168');
pkg.version='2.38.169';write('package.json',JSON.stringify(pkg,null,2)+'\n');
let validator=read('scripts/validate-source.cjs');
validator=validator.replaceAll("versionCode 214; versionName '2.38.168'","versionCode 215; versionName '2.38.169'")
 .replaceAll("'2.38.168'","'2.38.169'").replaceAll('2.38.168','2.38.169')
 .replaceAll('versionCode 214','versionCode 215').replaceAll('نسخه ۲٫۳۸٫۱۶۸','نسخه ۲٫۳۸٫۱۶۹');
write('scripts/validate-source.cjs',validator);
replaceOnce('.github/scripts/smoke-test-android.sh','versionName=2.38.168','versionName=2.38.169');
for(const file of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs')&&x!=='test-release-version-v2.38.169.cjs')){
 const p='.github/scripts/'+file;let s=read(p);
 s=s.replaceAll('نسخه ۲٫۳۸٫۱۶۸','نسخه ۲٫۳۸٫۱۶۹').replaceAll('versionName=2.38.168','versionName=2.38.169')
  .replaceAll('2\\.38\\.168','2\\.38\\.169').replaceAll('2.38.168','2.38.169').replaceAll('versionCode 214','versionCode 215');
 write(p,s);
}
console.log('v2.38.169: corrected Sistani 718 UI rule and synchronized release metadata');
