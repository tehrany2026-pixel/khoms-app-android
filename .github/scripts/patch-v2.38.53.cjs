const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.52'","version: '2026-11-29-sistani-fiscal-ledger-2.38.53'",'update the Sistani rule-pack version');
 const pOld="if(m.insurance_purchase_remaining==='no')return {status:'excluded',reason:'مال خریداری‌شده با انتقال اعتباری دریافتی بیمه تا پایان سال در مؤونه مصرف شده است.'};";
 const pNew="if(m.insurance_purchase_remaining==='no'&&m.insurance_purchase_mouna==='yes')return {status:'excluded',reason:'مال خریداری‌شده با انتقال اعتباری دریافتی بیمه در مؤونه متعارف همان سال مصرف شده است.'}; if(m.insurance_purchase_remaining==='no'&&m.insurance_purchase_mouna==='no')return {status:'taxable',base:Number(m.amount)||0,reason:'مال خریداری‌شده با اعتبار بیمه در غیرمؤونه مصرف شده است؛ مصرف غیرمؤونه آن را از درآمد مشمول خمس خارج نمی‌کند.'};";
 html=replaceOnce(html,pOld,pNew,'do not exempt insurance purchases spent outside muuna');
 const rOld="if(m.insurance_remaining==='no')return {status:'excluded',reason:'وجه دریافتی بیمه در مؤونه همان سال مصرف شده و تا پایان سال باقی نمانده است.'};";
 const rNew="if(m.insurance_remaining==='no'&&m.insurance_spent_mouna==='yes')return {status:'excluded',reason:'وجه دریافتی بیمه در مؤونه متعارف همان سال مصرف شده است.'}; if(m.insurance_remaining==='no'&&m.insurance_spent_mouna==='no')return {status:'taxable',base:Number(m.amount)||0,reason:'وجه دریافتی بیمه در غیرمؤونه مصرف شده است؛ صرف مصرف شدن، درآمد را از خمس معاف نمی‌کند.'};";
 html=replaceOnce(html,rOld,rNew,'do not exempt insurance payouts spent outside muuna');
 const helperAnchor="function insuranceReviewFieldsHtml(){";
 const helperAt=html.indexOf(helperAnchor);if(helperAt<0)throw new Error('insurance helper missing');
 const helperEnd=html.indexOf("function governmentSubsidyReviewFieldsHtml()",helperAt);
 let segment=html.slice(helperAt,helperEnd);
 const purchaseField='<div class="field"><label>اگر با اعتبار بیمه خرید کرده‌اید: آیا مال خریداری‌شده تا پایان سال در مؤونه مصرف شد؟</label><select id="m_insurance_purchase_mouna"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر، در غیرمؤونه مصرف شده</option></select></div>';
 const purchaseAnchor='<div class="field"><label>آیا اعتبار بیمه بدون برداشت نقدی برای خرید مال به فروشنده منتقل شده است؟</label>';
 if(!segment.includes(purchaseAnchor))throw new Error('insurance purchase field insertion point missing');
 segment=segment.replace(purchaseAnchor,purchaseField+purchaseAnchor);
 const remainingAnchor='<div class="field"><label>اگر مبلغ بیمه برداشت/دریافت شده: آیا تا پایان سال باقی مانده است؟</label>';
 const spentField='<div class="field"><label>اگر وجه بیمه باقی نمانده: آیا در مؤونه متعارف همان سال مصرف شده است؟</label><select id="m_insurance_spent_mouna"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر، در غیرمؤونه مصرف شده</option></select></div>';
 if(!segment.includes(remainingAnchor))throw new Error('insurance remaining field insertion point missing');
 segment=segment.replace(remainingAnchor,spentField+remainingAnchor);
 html=html.slice(0,helperAt)+segment+html.slice(helperEnd);
 const retHelperAt=html.indexOf("function retirementBenefitReviewFieldsHtml()");
 const retHelperEnd=html.indexOf("function decisionGroupsForType(type)",retHelperAt);
 let retSegment=html.slice(retHelperAt,retHelperEnd);
 const retRemainingAnchor='<div class="field"><label>اگر مستمری برداشت شده: آیا تا پایان سال باقی مانده است؟</label>';
 const retSpent='<div class="field"><label>اگر مستمری باقی نمانده: آیا در مؤونه متعارف همان سال مصرف شده است؟</label><select id="m_retirement_spent_mouna"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر، در غیرمؤونه مصرف شده</option></select></div>';
 if(!retSegment.includes(retRemainingAnchor))throw new Error('retirement remaining field insertion point missing');
 retSegment=retSegment.replace(retRemainingAnchor,retSpent+retRemainingAnchor);
 html=html.slice(0,retHelperAt)+retSegment+html.slice(retHelperEnd);
 const metaOld="insurance_purchase_remaining: (document.getElementById('m_insurance_purchase_remaining')&&document.getElementById('m_insurance_purchase_remaining').value)||'', insurance_remaining:";
 const metaNew="insurance_purchase_remaining: (document.getElementById('m_insurance_purchase_remaining')&&document.getElementById('m_insurance_purchase_remaining').value)||'', insurance_purchase_mouna: (document.getElementById('m_insurance_purchase_mouna')&&document.getElementById('m_insurance_purchase_mouna').value)||'', insurance_spent_mouna: (document.getElementById('m_insurance_spent_mouna')&&document.getElementById('m_insurance_spent_mouna').value)||'', insurance_remaining:";
 html=replaceOnce(html,metaOld,metaNew,'persist insurance non-muuna spending facts');
 const retMetaOld="retirement_purchase_mouna: (document.getElementById('m_retirement_purchase_mouna')&&document.getElementById('m_retirement_purchase_mouna').value)||'', retirement_remaining:";
 const retMetaNew="retirement_purchase_mouna: (document.getElementById('m_retirement_purchase_mouna')&&document.getElementById('m_retirement_purchase_mouna').value)||'', retirement_spent_mouna: (document.getElementById('m_retirement_spent_mouna')&&document.getElementById('m_retirement_spent_mouna').value)||'', retirement_remaining:";
 html=replaceOnce(html,retMetaOld,retMetaNew,'persist retirement non-muuna spending facts');
 const retRuleOld="insurance_purchase_mouna:m.retirement_purchase_mouna,";
 const retRuleNew="insurance_purchase_mouna:m.retirement_purchase_mouna, insurance_spent_mouna:m.retirement_spent_mouna,";
 html=replaceOnce(html,retRuleOld,retRuleNew,'route retirement spending classification into insurance rule');
 const insuranceValidationOld="if(document.getElementById('m_insurance_credit_transfer').value==='yes'){if(!need('m_insurance_withdrawn','وضعیت برداشت مبلغ بیمه'))return false;if(document.getElementById('m_insurance_credit_used_for_purchase').value==='yes'){if(!need('m_insurance_purchase_remaining','وضعیت مال خریداری‌شده با اعتبار بیمه'))return false;}else if(document.getElementById('m_insurance_withdrawn').value==='yes'&&!need('m_insurance_remaining','باقی‌ماندن وجه بیمه در پایان سال'))return false;}else if(!need('m_insurance_remaining','باقی‌ماندن وجه نقد بیمه در پایان سال'))return false;";
 const insuranceValidationNew="if(document.getElementById('m_insurance_credit_transfer').value==='yes'){if(!need('m_insurance_withdrawn','وضعیت برداشت مبلغ بیمه')||!need('m_insurance_credit_used_for_purchase','استفاده از اعتبار بیمه برای خرید'))return false;if(document.getElementById('m_insurance_credit_used_for_purchase').value==='yes'){if(!need('m_insurance_purchase_remaining','وضعیت مال خریداری‌شده با اعتبار بیمه'))return false;if(document.getElementById('m_insurance_purchase_remaining').value==='no'&&!need('m_insurance_purchase_mouna','مصرف مال خریداری‌شده در مؤونه'))return false;}else if(document.getElementById('m_insurance_withdrawn').value==='yes'){if(!need('m_insurance_remaining','باقی‌ماندن وجه بیمه در پایان سال'))return false;if(document.getElementById('m_insurance_remaining').value==='no'&&!need('m_insurance_spent_mouna','مصرف وجه بیمه در مؤونه'))return false;}}else{if(!need('m_insurance_remaining','باقی‌ماندن وجه نقد بیمه در پایان سال'))return false;if(document.getElementById('m_insurance_remaining').value==='no'&&!need('m_insurance_spent_mouna','مصرف وجه بیمه در مؤونه'))return false;}";
 html=replaceOnce(html,insuranceValidationOld,insuranceValidationNew,'require muuna classification for spent insurance payouts');
 const retValidationOld="if(document.getElementById('m_retirement_credit_transfer').value==='yes'){if(!need('m_retirement_withdrawn','برداشت مستمری')||!need('m_retirement_credit_used_for_purchase','استفاده از اعتبار برای خرید'))return false;if(document.getElementById('m_retirement_credit_used_for_purchase').value==='yes'){if(!need('m_retirement_purchase_remaining','باقی‌ماندن مال خریداری‌شده'))return false;if(document.getElementById('m_retirement_purchase_remaining').value==='no'&&!need('m_retirement_purchase_mouna','مصرف مال در مؤونه'))return false;}else if(document.getElementById('m_retirement_withdrawn').value==='yes'&&!need('m_retirement_remaining','باقی‌ماندن مستمری تا پایان سال'))return false;}else if(!need('m_retirement_remaining','باقی‌ماندن وجه نقد مستمری'))return false;";
 const retValidationNew="if(document.getElementById('m_retirement_credit_transfer').value==='yes'){if(!need('m_retirement_withdrawn','برداشت مستمری')||!need('m_retirement_credit_used_for_purchase','استفاده از اعتبار برای خرید'))return false;if(document.getElementById('m_retirement_credit_used_for_purchase').value==='yes'){if(!need('m_retirement_purchase_remaining','باقی‌ماندن مال خریداری‌شده'))return false;if(document.getElementById('m_retirement_purchase_remaining').value==='no'&&!need('m_retirement_purchase_mouna','مصرف مال در مؤونه'))return false;}else if(document.getElementById('m_retirement_withdrawn').value==='yes'){if(!need('m_retirement_remaining','باقی‌ماندن مستمری تا پایان سال'))return false;if(document.getElementById('m_retirement_remaining').value==='no'&&!need('m_retirement_spent_mouna','مصرف مستمری در مؤونه'))return false;}}else{if(!need('m_retirement_remaining','باقی‌ماندن وجه نقد مستمری'))return false;if(document.getElementById('m_retirement_remaining').value==='no'&&!need('m_retirement_spent_mouna','مصرف مستمری در مؤونه'))return false;}";
 html=replaceOnce(html,retValidationOld,retValidationNew,'require muuna classification for spent retirement benefits');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 98; versionName '2.38.52'","versionCode 99; versionName '2.38.53'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.52')throw new Error('Unexpected package version '+p.version);p.version='2.38.53';return JSON.stringify(p,null,2)+'\n';});
const validator='scripts/validate-source.cjs';
if(fs.existsSync(path.join(root,validator)))edit(validator,s=>{s=s.replaceAll('2.38.52','2.38.53').replaceAll('versionCode 98','versionCode 99');s += String.fromCharCode(10)+"assert(html.includes('insurance_spent_mouna') && html.includes('insurance_purchase_mouna') && html.includes('retirement_spent_mouna'), 'Insurance and pension receipts spent outside muuna must remain taxable');"+String.fromCharCode(10);return s;});

for (const file of ['README_FA.md','desktop/README_FA.md']) {
 const full=path.join(root,file);
 if(fs.existsSync(full)){const before=fs.readFileSync(full,'utf8');const after=before
  .replaceAll('2.38.19','2.38.53')
  .replaceAll('2.38.20-source.zip','2.38.20-source(1).zip')
  .replaceAll('khoms-android-debug-v2.38.19','khoms-android-debug-v2.38.53')
  .replaceAll('khoms-windows-v2.38.19','khoms-windows-v2.38.53')
  .replaceAll('versionCode 65','versionCode 99')
  .replace('شماره ساخت اندروید: `65`','شماره ساخت اندروید: `99`')
  .replace('نسخه ۲٫۳۸٫۱۹','نسخه ۲٫۳۸٫۵۳');if(after!==before)fs.writeFileSync(full,after);}
}

console.log('Khoms 2.38.53 requires muuna classification for insurance and retirement receipts spent during the year');
