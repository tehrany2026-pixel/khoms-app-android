const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.51'","version: '2026-11-29-sistani-fiscal-ledger-2.38.52'",'update the Sistani rule-pack version');
 const ruleAnchor="    second_home: { title: 'خانه دوم پس از اجاره منزل اول',";
 const rule=String.raw`    retirement_benefit: { title: 'پاداش و مستمری بازنشستگی', issue: '626', source: 'https://www.sistani.org/persian/book/26576/6184/', decide: function (m) {
            if(m.retirement_contract_type==='loan')
                return {status:'review',reason:'اگر قرارداد صندوق بازنشستگی قرض باشد، اصل مبالغ کسرشده از حقوق، طلب و دارایی فرد محسوب می‌شود و در صورت فوت جزء ترکه است؛ مازاد مزایا ارث نیست و حکم انتقال اعتباری یارانه را دارد. برای جلوگیری از محاسبه نادرست، اصل قرض را جداگانه در «مطالبات» و مازاد را در «یارانه و کمک دولتی» ثبت کنید (مسأله 626).'};
            if(m.retirement_contract_type!=='insurance')
                return {status:'review',reason:'باید نوع قرارداد صندوق بازنشستگی (بیمه‌ای یا قرض) مشخص شود.'};
            return decisionFor('insurance',{
                insurance_contract_kind:'ordinary',
                insurance_flow:m.retirement_beneficiary_after_death==='yes'?'death_beneficiary':'payout',
                insurance_credit_transfer:m.retirement_credit_transfer,
                insurance_withdrawn:m.retirement_withdrawn,
                insurance_credit_used_for_purchase:m.retirement_credit_used_for_purchase,
                insurance_purchase_remaining:m.retirement_purchase_remaining,
                insurance_purchase_mouna:m.retirement_purchase_mouna,
                insurance_remaining:m.retirement_remaining,
                amount:m.amount
            });
        } },
`;
 html=replaceOnce(html,ruleAnchor,rule+ruleAnchor,'add retirement benefit rule 626 with insurance and loan-contract paths');
 const regAnchor="{ id: 'second_home_conditional',";
 const reg=String.raw`{ id: 'retirement_benefit_conditional', title: 'پاداش و مستمری بازنشستگی', source: 'https://www.sistani.org/persian/book/26576/6184/', issue: '626', when: 'retirement_benefit', active: true, engine: 'decision_engine_v52_guarded', desc: 'قرارداد بیمه‌ای با حکم بیمه و قرارداد قرض با تفکیک طلب اصل مبالغ از مازاد مزایا بررسی می‌شود.' },
            `;
 html=replaceOnce(html,regAnchor,reg+regAnchor,'register issue 626 retirement benefits');
 const selectorOld=String.raw`<option value=\"insurance\">بیمه</option>`;
 const selectorNew=String.raw`<option value=\"insurance\">بیمه</option><option value=\"retirement_benefit\">پاداش و مستمری بازنشستگی</option>`;
 html=replaceOnce(html,selectorOld,selectorNew,'make retirement benefits selectable');
 const nameOld="insurance: 'بیمه', gold_fx_trade:";
 const nameNew="insurance: 'بیمه', retirement_benefit: 'پاداش و مستمری بازنشستگی', gold_fx_trade:";
 html=replaceOnce(html,nameOld,nameNew,'label retirement benefits');
 const groupOld="insurance: ['insurance','bank-investment'],";
 const groupNew="insurance: ['insurance','bank-investment'], retirement_benefit: ['retirement-benefit'],";
 html=replaceOnce(html,groupOld,groupNew,'show retirement benefit questions');
 const helperAnchor="function decisionGroupsForType(type) {";
 const helper=String.raw`function retirementBenefitReviewFieldsHtml(){return '<div class="item decision-extra" data-decision-group="retirement-benefit"><b>پاداش و مستمری بازنشستگی ـ مسأله ۶۲۶</b><div class="field"><label>نوع قرارداد با صندوق بازنشستگی</label><select id="m_retirement_contract_type"><option value="">انتخاب کنید</option><option value="insurance">قرارداد بیمه‌ای؛ کسورات مالک صندوق است و صندوق تعهد پرداخت مزایا دارد</option><option value="loan">قرارداد قرض؛ کسورات به صندوق قرض داده شده است</option></select></div><div class="field"><label>آیا مبلغ به‌صورت انتقال اعتباری بانکی به حساب واریز شده است؟</label><select id="m_retirement_credit_transfer"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر، وجه نقد/پرداخت مستقیم</option></select></div><div class="field"><label>آیا مستمری یا پاداش از حساب برداشت و تملک شده است؟</label><select id="m_retirement_withdrawn"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div><div class="field"><label>آیا اعتبار مستمری بدون برداشت نقدی برای خرید مال به فروشنده منتقل شده است؟</label><select id="m_retirement_credit_used_for_purchase"><option value="">خیر / مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div><div class="field"><label>اگر با اعتبار خرید شده: آیا مال خریداری‌شده تا پایان سال باقی مانده است؟</label><select id="m_retirement_purchase_remaining"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div><div class="field"><label>اگر مال خریداری‌شده باقی نمانده: آیا در مؤونه متعارف مصرف شده است؟</label><select id="m_retirement_purchase_mouna"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر، در غیرمؤونه مصرف شده</option></select></div><div class="field"><label>اگر مستمری برداشت شده: آیا تا پایان سال باقی مانده است؟</label><select id="m_retirement_remaining"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر، مصرف شده</option></select></div><div class="field"><label>اگر مستمری به وارث/ذی‌نفع پس از فوت پرداخت شده است؟</label><select id="m_retirement_beneficiary_after_death"><option value="">مشخص نیست</option><option value="yes">بله</option><option value="no">خیر</option></select></div><small class="muted">در قرارداد قرض، اصل مبالغ کسرشده از حقوق و مازاد مزایای بازنشستگی دو حکم متفاوت دارند؛ آنها را یکجا به‌عنوان ارث ثبت نکنید. اصل قرض باید در مطالبات و مازاد در یارانه/انتقال اعتباری جداگانه بررسی شود.</small></div>'; }
`;
 html=replaceOnce(html,helperAnchor,helper+helperAnchor,'add retirement benefit form');
 const formOld=" + insuranceReviewFieldsHtml() + governmentSubsidyReviewFieldsHtml()";
 const formNew=" + insuranceReviewFieldsHtml() + retirementBenefitReviewFieldsHtml() + governmentSubsidyReviewFieldsHtml()";
 html=replaceOnce(html,formOld,formNew,'include retirement benefit questions in the item editor');
 const metaOld="insurance_remaining: (document.getElementById('m_insurance_remaining')&&document.getElementById('m_insurance_remaining').value)||'', house_saving_mode:";
 const metaNew="insurance_remaining: (document.getElementById('m_insurance_remaining')&&document.getElementById('m_insurance_remaining').value)||'', retirement_contract_type: (document.getElementById('m_retirement_contract_type')&&document.getElementById('m_retirement_contract_type').value)||'', retirement_credit_transfer: (document.getElementById('m_retirement_credit_transfer')&&document.getElementById('m_retirement_credit_transfer').value)||'', retirement_withdrawn: (document.getElementById('m_retirement_withdrawn')&&document.getElementById('m_retirement_withdrawn').value)||'', retirement_credit_used_for_purchase: (document.getElementById('m_retirement_credit_used_for_purchase')&&document.getElementById('m_retirement_credit_used_for_purchase').value)||'', retirement_purchase_remaining: (document.getElementById('m_retirement_purchase_remaining')&&document.getElementById('m_retirement_purchase_remaining').value)||'', retirement_purchase_mouna: (document.getElementById('m_retirement_purchase_mouna')&&document.getElementById('m_retirement_purchase_mouna').value)||'', retirement_remaining: (document.getElementById('m_retirement_remaining')&&document.getElementById('m_retirement_remaining').value)||'', retirement_beneficiary_after_death: (document.getElementById('m_retirement_beneficiary_after_death')&&document.getElementById('m_retirement_beneficiary_after_death').value)||'', house_saving_mode:";
 html=replaceOnce(html,metaOld,metaNew,'persist retirement benefit facts');
 const validatorAnchor=" byType.insurance=[['m_insurance_contract_kind','نوع قرارداد بیمه'],['m_insurance_flow','نوع مبلغ بیمه']];";
 const validatorAdd=validatorAnchor+"\n byType.retirement_benefit=[['m_retirement_contract_type','نوع قرارداد بازنشستگی']];";
 html=replaceOnce(html,validatorAnchor,validatorAdd,'require the retirement contract type');
 const insuranceCond=" if(type==='insurance'){";
 const idx=html.indexOf(insuranceCond);if(idx<0)throw new Error('conditional validation insertion point missing');
 const cond=" if(type==='retirement_benefit'&&document.getElementById('m_retirement_contract_type').value==='insurance'){if(!need('m_retirement_credit_transfer','روش دریافت مستمری'))return false;if(document.getElementById('m_retirement_credit_transfer').value==='yes'){if(!need('m_retirement_withdrawn','برداشت مستمری')||!need('m_retirement_credit_used_for_purchase','استفاده از اعتبار برای خرید'))return false;if(document.getElementById('m_retirement_credit_used_for_purchase').value==='yes'){if(!need('m_retirement_purchase_remaining','باقی‌ماندن مال خریداری‌شده'))return false;if(document.getElementById('m_retirement_purchase_remaining').value==='no'&&!need('m_retirement_purchase_mouna','مصرف مال در مؤونه'))return false;}else if(document.getElementById('m_retirement_withdrawn').value==='yes'&&!need('m_retirement_remaining','باقی‌ماندن مستمری تا پایان سال'))return false;}else if(!need('m_retirement_remaining','باقی‌ماندن وجه نقد مستمری'))return false;if(!need('m_retirement_beneficiary_after_death','پرداخت به ذی‌نفع پس از فوت'))return false;}";
 html=html.slice(0,idx)+cond+html.slice(idx);
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 97; versionName '2.38.51'","versionCode 98; versionName '2.38.52'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.51')throw new Error('Unexpected package version '+p.version);p.version='2.38.52';return JSON.stringify(p,null,2)+'\n';});
const validator='scripts/validate-source.cjs';
if(fs.existsSync(path.join(root,validator)))edit(validator,s=>{s=s.replaceAll('2.38.51','2.38.52').replaceAll('versionCode 97','versionCode 98');s += String.fromCharCode(10)+"assert(html.includes(\"when: 'retirement_benefit', active: true\") && html.includes('retirementBenefitReviewFieldsHtml()') && html.includes(\"decisionFor('insurance'\"), 'Issue 626 retirement benefits must follow the insurance rule or remain explicitly unresolved as a loan contract');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.52 implements Sistani retirement benefit issue 626');
