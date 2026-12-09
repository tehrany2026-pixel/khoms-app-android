'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=process.cwd();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s,'utf8');};
function once(s,a,b,label){const n=s.split(a).length-1;if(n===0&&s.includes(b))return s;if(n!==1)throw new Error(label+': expected one anchor, found '+n);return s.replace(a,b);}
const engine=String.raw`'use strict';
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.KhomsSistaniReconciliation=api;})(typeof window!=='undefined'?window:null,function(){
 function review(reason,details){return Object.assign({status:'review',reason},details||{});}
 function excluded(reason){return {status:'excluded',base:0,reason};}
 function amount(value){if(value===null||value===undefined||String(value).trim()==='')return NaN;return Number(String(value).replace(/,/g,'').trim());}
 function decide(m){
  m=m||{};
  const settled=amount(m.recon_settled_amount??m.amount),remaining=amount(m.recon_remaining_debt),priorPaid=amount(m.recon_paid_prior_years_amount),paid=amount(m.recon_paid_current_year_amount);
  if(m.recon_authorized_person!==true)return review('طرف مصالحه/دستگردان باید حاکم شرع یا نماینده مجاز باشد؛ صرف ثبت بدهی کافی نیست.',{issue:719});
  if(m.recon_agreement_completed!==true)return review('تحقق واقعی مصالحه/دستگردان احراز نشده است؛ ثبت بدهی یا وعده پرداخت به‌تنهایی کافی نیست.',{issue:719});
  if(![settled,remaining,priorPaid,paid].every(Number.isFinite)||settled<=0||remaining<0||priorPaid<0||paid<0)return review('مبلغ توافق، مانده بدهی، پرداخت سال‌های قبل و پرداخت سال جاری باید همگی عدد معتبر و غیرمنفی باشند؛ مبلغ توافق باید مثبت باشد.',{issue:720});
  if(remaining>settled||priorPaid>settled||paid>settled)return review('مانده بدهی یا پرداخت‌های ثبت‌شده از مبلغ قطعی توافق بیشتر است.',{issue:720});
  const ledgerDelta=settled-priorPaid-paid-remaining;
  if(Math.abs(ledgerDelta)>0.5)return review('دفتر بدهی با مبلغ توافق سازگار نیست؛ مبلغ پرداخت‌شده در سال‌های قبل، پرداخت امسال و مانده پایان سال باید دقیقاً با مبلغ توافق جمع شود.',{issue:720,expectedRemaining:settled-priorPaid-paid});
  if(paid===0)return excluded('در سال جاری پرداختی انجام نشده است؛ صرف باقی‌ماندن بدهی مصالحه‌شده، درآمد جدید ایجاد نمی‌کند (مسئله ۷۲۰).');
  if(!m.recon_payment_source)return review('منشأ پرداخت بدهی در سال جاری مشخص نشده است.',{issue:720});
  if(m.recon_payment_source!=='current_income')return excluded('پرداخت از درآمد سال جدید انجام نشده است؛ بنابراین این پرداخت درآمد جدید سال جاری محسوب نمی‌شود.');
  if(!m.recon_asset_disposition)return review('وضعیت اصل مال یا بدل آن مشخص نشده است؛ موجودبودن، تلف‌شدن یا مصرف در مؤونه را تعیین کنید.',{issue:720});
  if(m.recon_asset_disposition==='used_muana'||m.recon_asset_disposition==='lost')return excluded('اصل مال یا بدل آن در مؤونه مصرف شده یا تلف شده است؛ طبق مسئله ۷۲۰، پرداخت بدهی از درآمد جدید در این فرض مؤونه محسوب می‌شود.');
  if(m.recon_asset_disposition!=='exists')return review('وضعیت اصل مال یا بدل آن قابل تشخیص نیست.',{issue:720});
  if(m.recon_payment_not_duplicated!==true)return review('برای جلوگیری از دوباره‌شماری، تأیید کنید مبلغ پرداختی در دفتر درآمد سال جاری جداگانه ثبت نشده است.',{issue:720});
  if(m.recon_quarter_option==='quarter')return review('مخمّس‌کردن کامل مال با پرداخت ربع، اختیاری است؛ برای محاسبه آن باید پایه ارزش مال، منشأ تمام اجزای سرمایه و پرداخت‌های مربوط طبق مسائل ۷۲۱ تا ۷۲۳ جداگانه ثبت و تطبیق شود. این اطلاعات در این فرم کامل نیست.',{issue:721,candidateBase:paid});
  if(m.recon_quarter_option!=='fifth')return review('روش انتخابی مسئله ۷۲۱ را مشخص کنید: خمس معمول یا بررسی قاعده ربع.',{issue:721});
  return {status:'taxable',base:paid,issue:720,reason:'طبق مسئله ۷۲۰، پرداختی که در سال جاری از درآمد جدید برای بدهی مصالحه/دستگردان انجام شده، با فرض باقی‌بودن اصل مال یا بدل آن و عدم مصرف در مؤونه، درآمد سال جاری است. مبلغ پرداختی پس از تطبیق کامل دفتر بدهی فقط یک‌بار در پایه منظور می‌شود؛ خمس آن در محاسبه سالانه اعمال می‌گردد.'};
 }
 return {decide};
});
`;
const helper=String.raw`function reconciliationReviewFieldsHtml(){return '<div class="item decision-extra" data-decision-group="reconciliation"><b>مصالحه یا دستگردان خمس ـ مسائل ۷۱۹ تا ۷۲۳</b><div class="field"><label><input id="m_recon_authorized_person" type="checkbox"> طرف توافق، حاکم شرع یا نماینده مجاز اوست</label></div><div class="field"><label><input id="m_recon_agreement_completed" type="checkbox"> مصالحه/دستگردان واقعاً انجام شده و مبلغ آن قطعی است</label></div><div class="field"><label>مبلغی که در سال‌های قبل بابت همین توافق پرداخت شده (ریال)</label><input id="m_recon_paid_prior_years_amount" type="number" min="0" step="1" inputmode="numeric" value="0"></div><div class="field"><label>مبلغ بدهی که در همین سال از درآمد جدید پرداخت شده (ریال)</label><input id="m_recon_paid_current_year_amount" type="number" min="0" step="1" inputmode="numeric" value="0"></div><div class="field"><label>مانده بدهی توافق در پایان همین سال (ریال)</label><input id="m_recon_remaining_debt" type="number" min="0" step="1" inputmode="numeric"></div><div class="field"><label>منبع پرداخت امسال</label><select id="m_recon_payment_source"><option value="">انتخاب کنید</option><option value="current_income">درآمد همین سال</option><option value="taxed_money">مال مخمّس یا در حکم آن</option><option value="other">منبع دیگر</option></select></div><div class="field"><label>وضعیت اصل مال یا بدل آن</label><select id="m_recon_asset_disposition"><option value="">انتخاب کنید</option><option value="exists">اصل مال یا بدل آن هنوز موجود است و در مؤونه مصرف نشده</option><option value="used_muana">اصل مال یا بدل آن در مؤونه زندگی مصرف شده</option><option value="lost">اصل مال یا بدل آن تلف شده است</option></select></div><div class="field"><label><input id="m_recon_payment_not_duplicated" type="checkbox"> تأیید می‌کنم پرداخت امسال جداگانه در درآمدهای سال ثبت نشده است</label></div><div class="field"><label>روش مورد نظر در مسئله ۷۲۱</label><select id="m_recon_quarter_option"><option value="">انتخاب کنید</option><option value="fifth">خمس معمول؛ یک‌پنجم درآمد مشمول</option><option value="quarter">بررسی اختیاری قاعده ربع برای مخمّس‌کردن کامل مال</option></select></div><small class="muted">مبلغ «پایه» بالای فرم همان مبلغ قطعی توافق است. برای تطبیق دفتر: مبلغ توافق = پرداخت سال‌های قبل + پرداخت امسال + مانده پایان سال. قاعده ربع تا تکمیل اطلاعات ارزش و منشأ سرمایه به بررسی ارجاع می‌شود و به‌صورت حدسی محاسبه نمی‌شود.</small></div>';}
`;
const unitTests=String.raw`'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{test}=require('node:test');
const engine=require('../sistani-reconciliation.js');
const valid=(o={})=>({recon_authorized_person:true,recon_agreement_completed:true,recon_settled_amount:2000000,recon_paid_prior_years_amount:0,recon_paid_current_year_amount:500000,recon_remaining_debt:1500000,recon_payment_source:'current_income',recon_asset_disposition:'exists',recon_payment_not_duplicated:true,recon_quarter_option:'fifth',...o});
test('719-720 valid settlement ledger gives taxable current-year base',()=>{const r=engine.decide(valid());assert.equal(r.status,'taxable');assert.equal(r.base,500000);assert.equal(r.issue,720);});
test('719 requires authorized party and completed agreement',()=>{assert.equal(engine.decide(valid({recon_authorized_person:false})).status,'review');assert.equal(engine.decide(valid({recon_agreement_completed:false})).status,'review');});
test('720 enforces full settlement ledger arithmetic',()=>{const r=engine.decide(valid({recon_paid_prior_years_amount:200000,recon_remaining_debt:1500000}));assert.equal(r.status,'review');assert.match(r.reason,/دفتر بدهی/);});
test('720 zero payment is not new current-year income',()=>{const r=engine.decide(valid({recon_paid_current_year_amount:0,recon_remaining_debt:2000000}));assert.equal(r.status,'excluded');assert.equal(r.base,0);});
test('720 non-current-income payment is excluded',()=>assert.equal(engine.decide(valid({recon_payment_source:'taxed_money'})).status,'excluded'));
test('720 lost or muana-consumed original/substitute asset makes repayment an expense',()=>{assert.equal(engine.decide(valid({recon_asset_disposition:'used_muana'})).status,'excluded');assert.equal(engine.decide(valid({recon_asset_disposition:'lost'})).status,'excluded');});
test('720 requires explicit anti-duplication confirmation',()=>assert.equal(engine.decide(valid({recon_payment_not_duplicated:false})).status,'review'));
test('721 quarter choice remains review-only without asset basis/provenance',()=>{const r=engine.decide(valid({recon_quarter_option:'quarter'}));assert.equal(r.status,'review');assert.equal(r.issue,721);});
test('720 rejects invalid and inconsistent amounts',()=>{assert.equal(engine.decide(valid({recon_paid_current_year_amount:-1})).status,'review');assert.equal(engine.decide(valid({recon_remaining_debt:2000001})).status,'review');assert.equal(engine.decide(valid({recon_paid_current_year_amount:600000})).status,'review');});
test('production form, edit mapping and routing include reconciliation inputs',()=>{const h=fs.readFileSync(path.join(__dirname,'../../app/src/main/assets/index.html'),'utf8');for(const id of ['m_recon_authorized_person','m_recon_agreement_completed','m_recon_paid_prior_years_amount','m_recon_paid_current_year_amount','m_recon_remaining_debt','m_recon_payment_source','m_recon_asset_disposition','m_recon_payment_not_duplicated','m_recon_quarter_option'])assert.ok(h.includes('id="'+id+'"'));assert.ok(h.includes('reconciliationReviewFieldsHtml() + goldFxReviewFieldsHtml()'));assert.ok(h.includes('sistani-selected-engine.js')&&h.includes('sistani-production-adapter.js')&&h.includes('sistani-reconciliation.js'));for(const file of ['sistani-selected-engine.js','sistani-production-adapter.js','sistani-reconciliation.js'])assert.ok(fs.existsSync(path.join(__dirname,'../../app/src/main/assets',file)),'missing browser asset '+file);assert.ok(h.includes("'recon_paid_prior_years_amount':'m_recon_paid_prior_years_amount'"));assert.ok(h.includes("reconciliation: ['reconciliation']")&&h.includes("delayed_payment: ['delayed-payment']"));});
`;
const regression=String.raw`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),engine=require('../../engines/sistani-reconciliation.js');
const h=fs.readFileSync('app/src/main/assets/index.html','utf8'),s=h.indexOf('var DECISION_RULES ='),e=h.indexOf('\nfunction decisionFor',s),f=h.indexOf('// Independent marja profiles',e);
assert(s>=0&&e>s&&f>e);const c={Object,Number,Math,String,Array,Set,window:{KhomsSistaniReconciliation:engine}};
vm.runInNewContext(h.slice(s,e)+'\n'+h.slice(e,f)+'\nthis.decide=decisionFor;',c);
const v={recon_authorized_person:true,recon_agreement_completed:true,recon_settled_amount:200000,recon_paid_prior_years_amount:50000,recon_remaining_debt:100000,recon_paid_current_year_amount:50000,recon_payment_source:'current_income',recon_asset_disposition:'exists',recon_payment_not_duplicated:true,recon_quarter_option:'fifth'};
let r=c.decide('reconciliation',v);assert.equal(r.status,'taxable');assert.equal(r.base,50000);
for(const [m,status] of [[{recon_authorized_person:false},'review'],[{recon_agreement_completed:false},'review'],[{recon_remaining_debt:250000},'review'],[{recon_paid_current_year_amount:0,recon_remaining_debt:150000},'excluded'],[{recon_payment_source:'taxed_money'},'excluded'],[{recon_asset_disposition:'used_muana'},'excluded'],[{recon_asset_disposition:'lost'},'excluded'],[{recon_payment_not_duplicated:false},'review'],[{recon_quarter_option:'quarter'},'review'],[{recon_paid_current_year_amount:250000},'review']])assert.equal(c.decide('reconciliation',{...v,...m}).status,status);
assert.ok(h.includes('reconciliationReviewFieldsHtml() + goldFxReviewFieldsHtml()'));assert.ok(h.includes("reconciliation: ['reconciliation']")&&h.includes("delayed_payment: ['delayed-payment']"));assert.ok(h.includes("reconciliation: 'مصالحه یا دستگردان خمس'"));
for(const id of ['m_recon_authorized_person','m_recon_agreement_completed','m_recon_remaining_debt','m_recon_paid_current_year_amount','m_recon_payment_source','m_recon_asset_disposition','m_recon_payment_not_duplicated','m_recon_quarter_option'])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
console.log('Sistani reconciliation 719-723: PASS; quarter rule remains review-only.');
`;
let html=read('app/src/main/assets/index.html');
function ensureScriptAfter(previousTag,nextTag,label){if(!html.includes(nextTag)){const ai=html.indexOf(previousTag);if(ai<0)throw new Error(label+' insertion point missing');const at=ai+previousTag.length;html=html.slice(0,at)+nextTag+html.slice(at);}}
ensureScriptAfter('<script src="javadi-amoli-runtime.js"></script>','<script src="sistani-selected-engine.js"></script>','Sistani selected engine');
ensureScriptAfter('<script src="sistani-selected-engine.js"></script>','<script src="sistani-production-adapter.js"></script>','Sistani production adapter');
ensureScriptAfter('<script src="sistani-production-adapter.js"></script>','<script src="sistani-reconciliation.js"></script>','Sistani reconciliation engine');
const a=html.indexOf("    reconciliation: { title: 'مصالحه یا دستگردان خمس و قاعده ربع'"),b=html.indexOf('    mixed_halal_haram:',a);
if(a<0||b<0)throw new Error('reconciliation decision block missing');
html=html.slice(0,a)+"    reconciliation: { title: 'مصالحه یا دستگردان خمس و قاعده ربع', issue: '719-723', source: 'https://www.sistani.org/persian/book/26576/6391/', decide: function (m) { var engine = typeof window !== 'undefined' ? window.KhomsSistaniReconciliation : null; if (!engine || typeof engine.decide !== 'function') return { status: 'review', reason: 'موتور مستقل مصالحه/دستگردان بارگذاری نشده است؛ محاسبه متوقف شد.' }; return engine.decide(m); } },\n"+html.slice(b);
html=once(html,'function bodySaleReviewFieldsHtml()',helper+'function bodySaleReviewFieldsHtml()','insert form renderer');
const renderAnchor=' + expenseIncomeLinkOptions(y,editingItemId?((y.items.find(function(z){return z.id===editingItemId;})||{}).linkedIncomeId||\'\'):\'\') + goldFxReviewFieldsHtml()';
html=once(html,renderAnchor,renderAnchor.replace(' + goldFxReviewFieldsHtml()',' + reconciliationReviewFieldsHtml() + goldFxReviewFieldsHtml()'),'render form');
const mapAnchor="'delay_original_khums':'m_delay_original_khums'";
const mapAdd=",'recon_authorized_person':'m_recon_authorized_person','recon_agreement_completed':'m_recon_agreement_completed','recon_paid_prior_years_amount':'m_recon_paid_prior_years_amount','recon_remaining_debt':'m_recon_remaining_debt','recon_paid_current_year_amount':'m_recon_paid_current_year_amount','recon_payment_source':'m_recon_payment_source','recon_asset_disposition':'m_recon_asset_disposition','recon_payment_not_duplicated':'m_recon_payment_not_duplicated','recon_quarter_option':'m_recon_quarter_option'";
html=once(html,mapAnchor,mapAnchor+mapAdd,'edit metadata mapping');
const cs=html.indexOf('recon_authorized_person:'),ce=html.indexOf(', cross_business_loss:',cs);
if(cs<0||ce<0)throw new Error('reconciliation metadata capture range missing');
const capture="recon_authorized_person: !!((document.getElementById('m_recon_authorized_person') || {}).checked), recon_agreement_completed: !!((document.getElementById('m_recon_agreement_completed') || {}).checked), recon_settled_amount: amount, recon_paid_prior_years_amount: +((document.getElementById('m_recon_paid_prior_years_amount') || {}).value || 0), recon_remaining_debt: +((document.getElementById('m_recon_remaining_debt') || {}).value || 0), recon_paid_current_year_amount: +((document.getElementById('m_recon_paid_current_year_amount') || {}).value || 0), recon_payment_source: ((document.getElementById('m_recon_payment_source') || {}).value || ''), recon_asset_disposition: ((document.getElementById('m_recon_asset_disposition') || {}).value || ''), recon_payment_not_duplicated: !!((document.getElementById('m_recon_payment_not_duplicated') || {}).checked), recon_quarter_option: ((document.getElementById('m_recon_quarter_option') || {}).value || '')";
html=html.slice(0,cs)+capture+html.slice(ce);
html=once(html,"reconciliation:[['m_recon_settled_amount','مبلغ قطعی توافق',true]]",'reconciliation:[]','remove duplicate settled amount');
const oldValidation="if(type==='reconciliation'){if(!needChecked('m_recon_authorized_person','طرف مجاز مصالحه/دستگردان')||!needChecked('m_recon_agreement_completed','تحقق واقعی مصالحه/دستگردان'))return false;var paidField=document.getElementById('m_recon_paid_current_year_amount');if(paidField&&String(paidField.value||'').trim()!==''&&!need('m_recon_paid_current_year_amount','مبلغ پرداخت‌شده از درآمد سال جدید','nonnegative'))return false;if(paidField&&Number(paidField.value||0)>0){if(!need('m_recon_payment_source','منشأ پرداخت')||!need('m_recon_asset_disposition','وضعیت اصل مال یا بدل آن'))return false;if(!needChecked('m_recon_payment_not_duplicated','تأیید عدم ثبت تکراری'))return false;if(!need('m_recon_quarter_option','روش انتخابی مسئله ۷۲۱'))return false;}}";
const newValidation="if(type==='reconciliation'){if(!needChecked('m_recon_authorized_person','طرف مجاز مصالحه/دستگردان')||!needChecked('m_recon_agreement_completed','تحقق واقعی مصالحه/دستگردان'))return false;if(!need('m_recon_paid_prior_years_amount','مبلغ پرداخت‌شده در سال‌های قبل','nonnegative')||!need('m_recon_paid_current_year_amount','مبلغ پرداخت‌شده در سال جاری','nonnegative')||!need('m_recon_remaining_debt','مانده بدهی پایان سال','nonnegative'))return false;var paidField=document.getElementById('m_recon_paid_current_year_amount');if(paidField&&Number(paidField.value||0)>0){if(!need('m_recon_payment_source','منشأ پرداخت')||!need('m_recon_asset_disposition','وضعیت اصل مال یا بدل آن'))return false;if(!needChecked('m_recon_payment_not_duplicated','تأیید عدم ثبت تکراری'))return false;if(!need('m_recon_quarter_option','روش انتخابی مسئله ۷۲۱'))return false;}}";
html=once(html,oldValidation,newValidation,'validate settlement form');
const oldStart=String.raw`<div class=\"item decision-extra\" data-decision-group=\"reconciliation\">`;
const oldEnd=String.raw`<div class=\"item decision-extra\" data-decision-group=\"fiscal-year\">`;
const gi=html.indexOf(oldStart),ge=html.indexOf(oldEnd,gi);
if(gi<0||ge<0)throw new Error('old delayed-payment group not found');
let delay=String.raw`<div class="item decision-extra" data-decision-group="delayed-payment"><b>بررسی تأخیر پرداخت خمس ـ مسئله ۷۲۵</b><div class="row"><div class="field"><label>مبلغ خمس اولیه</label><input id="m_delay_original_khums" type="number" min="0" step="1"></div><div class="field"><label>مبلغ منفعت یا درآمد حاصل از مال در مدت تأخیر</label><input id="m_delay_benefit_amount" type="number" min="0" step="1"></div><div class="field"><label>اجرت‌المثل مدت تأخیر، در صورت جریان</label><input id="m_delay_fair_rent" type="number" min="0" step="1"></div></div><div class="row"><label><input id="m_delay_authority_permission" type="checkbox"> اجازه تأخیر از حاکم شرع یا وکیل گرفته شده</label><label><input id="m_delay_unable_or_hardship" type="checkbox"> ناتوانی یا مشقت شدید برای پرداخت فوری وجود داشته</label><label><input id="m_delay_price_basis_recorded" type="checkbox"> مبنای قیمت سر سال و زمان پرداخت ثبت شده</label><label><input id="m_delay_asset_lost" type="checkbox"> مال مشمول خمس تلف شده</label><label><input id="m_delay_loss_liability_acknowledged" type="checkbox"> ضمان خمس در فرض تلف لحاظ شده</label><label><input id="m_delay_benefit_fifths_included" type="checkbox"> خمس منافع مدت تأخیر لحاظ شده</label><label><input id="m_delay_rentable_asset" type="checkbox"> مال عرفاً قابل اجاره بوده</label><label><input id="m_delay_fair_rent_recorded" type="checkbox"> اجرت‌المثل بررسی و ثبت شده</label></div><div class="muted">این بخش فقط برای بررسی تأخیر در پرداخت خمس است و جایگزین فرم مستقل مصالحه/دستگردان نیست. تا تکمیل شرایط و مستندات مسئله ۷۲۵، نتیجه قطعی صادر نمی‌شود.</div></div>`;
delay=delay.replace(/"/g,'\\"');
html=html.slice(0,gi)+delay+html.slice(ge);
html=once(html,"delayed_payment: ['reconciliation']","delayed_payment: ['delayed-payment']",'separate delayed payment group');
html=once(html,"property_asset: 'ملک/مغازه/سرقفلی/ساخت‌وساز/حق کسب مغازه', income:","property_asset: 'ملک/مغازه/سرقفلی/ساخت‌وساز/حق کسب مغازه', reconciliation: 'مصالحه یا دستگردان خمس', income:",'Persian type label');
for(const mode of ['rental_house_construction_659','multi_year_sale_rent_672_674']){
 const marker="if(goodwillMode==='"+mode+"')",i=html.indexOf(marker);
 if(i>=0){const j=mode==='rental_house_construction_659'?html.indexOf("if(goodwillMode==='commercial_license_appreciation_658')",i):html.indexOf("if(goodwillMode==='deferred_service_wages_671')",i);if(j<0)throw new Error('legacy branch end missing: '+mode);html=html.slice(0,i)+'/* '+mode+' delegated to selected-rule adapter; keep fail-closed review guard. */'+html.slice(j);}
}
html=html.replace(/نسخه ۲٫۳۸٫۱۸۱/g,'نسخه ۲٫۳۸٫۱۸۲');
write('app/src/main/assets/index.html',html);
write('engines/sistani-reconciliation.js',engine);
write('app/src/main/assets/sistani-reconciliation.js',engine);
write('app/src/main/assets/sistani-selected-engine.js',read('engines/sistani-selected.js'));
write('app/src/main/assets/sistani-production-adapter.js',read('engines/sistani-production-adapter.js'));
write('engines/tests/sistani-reconciliation.test.cjs',unitTests);
write('.github/scripts/test-sistani-reconciliation-719-723-v2.38.182.cjs',regression);
const oldRegression=path.join(root,'.github/scripts/test-sistani-reconciliation-719-723-v2.38.181.cjs');if(fs.existsSync(oldRegression))fs.unlinkSync(oldRegression);
let pkg=read('package.json');pkg=once(pkg,'"version": "2.38.181"','"version": "2.38.182"','package version');pkg=once(pkg,'"app/src/main/assets/javadi-amoli-runtime.js"','"app/src/main/assets/javadi-amoli-runtime.js",\n      "app/src/main/assets/sistani-selected-engine.js",\n      "app/src/main/assets/sistani-production-adapter.js",\n      "app/src/main/assets/sistani-reconciliation.js"','Windows packaged Sistani assets');write('package.json',pkg);
for(const rel of ['app/build.gradle','android/app/build.gradle']){let g=read(rel);g=once(g,"versionCode 224; versionName '2.38.181'","versionCode 225; versionName '2.38.182'",'Android version '+rel);write(rel,g);}
let validator=read('scripts/validate-source.cjs');validator=validator.replace(/2\.38\.181/g,'2.38.182').replace(/versionCode 224/g,'versionCode 225').replace(/نسخه ۲٫۳۸٫۱۸۱/g,'نسخه ۲٫۳۸٫۱۸۲');

let khameneiRuntimeTest=read('.github/scripts/test-khamenei-runtime-v177.cjs');
khameneiRuntimeTest=once(khameneiRuntimeTest,"assert.match(packageJson.version,/^2\\.38\\.\\d+$/,'release metadata must carry a valid semantic version');","assert.match(packageJson.version,/^2\\.38\\.\\d+$/,'release metadata must carry a valid semantic version');",'decouple stable Khamenei rule version from app release version');
write('.github/scripts/test-khamenei-runtime-v177.cjs',khameneiRuntimeTest);


const oldRentalAssertion="assert(html.includes(\"if(goodwillMode==='rental_house_construction_659')\"), 'Sistani production branch missing: rental_house_construction_659');";
const newRentalAssertion="const sistaniAdapter = fs.readFileSync('app/src/main/assets/sistani-production-adapter.js', 'utf8');\nassert(sistaniAdapter.includes('rental_house_construction_659'), 'Sistani adapter route missing: rental_house_construction_659');";
if(validator.includes(oldRentalAssertion))validator=once(validator,oldRentalAssertion,newRentalAssertion,'delegate issue 659 validation to adapter');
const oldMultiAssertion="assert(html.includes(\"if(goodwillMode==='multi_year_sale_rent_672_674')\"), 'Sistani production branch missing: multi_year_sale_rent_672_674');";
const newMultiAssertion="assert(sistaniAdapter.includes('multi_year_sale_rent_672_674'), 'Sistani adapter route missing: multi_year_sale_rent_672_674');";
if(validator.includes(oldMultiAssertion))validator=once(validator,oldMultiAssertion,newMultiAssertion,'delegate issue 672 validation to adapter');

const pkgVersionAssertion="assert.equal(pkg.version, '2.38.182');";
const runtimeAssertions=pkgVersionAssertion+"\nconst sistaniBrowserAssets=['sistani-selected-engine.js','sistani-production-adapter.js','sistani-reconciliation.js'];\nfor(const asset of sistaniBrowserAssets){assert(fs.existsSync('app/src/main/assets/'+asset),'Missing Sistani browser asset: '+asset);assert(pkg.build.files.includes('app/src/main/assets/'+asset),'Sistani browser asset is not packaged: '+asset);}\nconst selectedScriptIndex=html.indexOf('src=\"sistani-selected-engine.js\"'),adapterScriptIndex=html.indexOf('src=\"sistani-production-adapter.js\"'),reconciliationScriptIndex=html.indexOf('src=\"sistani-reconciliation.js\"');assert(selectedScriptIndex>=0&&selectedScriptIndex<adapterScriptIndex&&adapterScriptIndex<reconciliationScriptIndex,'Sistani browser engines must load in dependency order');";
validator=once(validator,pkgVersionAssertion,runtimeAssertions,'validate packaged Sistani browser runtime');
const adapterAssert="assert(html.includes('sistani-production-adapter.js'), 'Sistani production adapter asset must be loaded');";
if(validator.includes(adapterAssert)&&!validator.includes('Sistani reconciliation 719-723'))validator=validator.replace(adapterAssert,adapterAssert+"\nassert(html.includes('sistani-reconciliation.js') && html.includes('reconciliationReviewFieldsHtml'), 'Sistani reconciliation 719-723 independent engine and form must be loaded');");
write('scripts/validate-source.cjs',validator);
let prod=read('.github/scripts/test-sistani-659-675-production.cjs');prod=once(prod,'orchard_665_establishment_expenses:50,orchard_665_annual_growth_surplus:20}',"orchard_665_establishment_expenses:50,orchard_665_annual_growth_surplus:20,orchard_665_orchard_sold:'no'}",'orchard production fixture');write('.github/scripts/test-sistani-659-675-production.cjs',prod);
console.log('Applied v2.38.182 Sistani reconciliation engine, ledger UI, separate delayed-payment form, tests and synchronized version metadata.');
