const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.42'","version: '2026-11-29-sistani-fiscal-ledger-2.38.43'",'update the Sistani rule-pack version');
 const oldRule=String.raw`    gift: { title: 'هدیه/بخشش', issue: '585-588', source: 'https://www.sistani.org/persian/book/26576/6151/', decide: function (m) {
            if (m.is_dowry_or_diyah)
                return { status: 'excluded', reason: 'این قلم مهریه/دیه است و باید با حکم مستقل بررسی شود.' };
            if (m.spent_as_expense)
                return { status: 'excluded', reason: 'در هزینه معمول زندگی یا کار سال مصرف شده است.' };
            if (m.special_exception)
                return { status: 'excluded', reason: 'استثنای ثبت‌شده باید خارج از محاسبه درآمد عادی بررسی شود.' };
            if (m.received_and_owned && m.remaining_at_year_end)
                return { status: 'taxable', base: m.market_value || m.amount, reason: 'هدیه دریافت و قبض شده و تا پایان سال باقی مانده است؛ شرایط نهایی باید با استثناهای منبع تطبیق داده شود.' };
            return { status: 'review', reason: 'اطلاعات کافی برای تشخیص قطعی هدیه ثبت نشده است.' };
        } },`;
 const newRule=String.raw`    gift: { title: 'هدیه/بخشش', issue: '584-585', source: 'https://www.sistani.org/persian/book/26576/6151/', decide: function (m) {
            if(m.is_dowry_or_diyah)return {status:'excluded',reason:'مهریه و دیه شرعی مسیر مستقل دارند و در این قاعده هدیه محاسبه نمی‌شوند.'};
            if(m.gift_receipt_status==='no')return {status:'excluded',reason:'هدیه هنوز دریافت و تملک نشده است.'};
            if(m.gift_receipt_status!=='yes')return {status:'review',reason:'دریافت و قبض هدیه باید مشخص شود.'};
            if(m.gift_remaining_status==='yes'){
                var value=Number(m.amount);
                if(!Number.isFinite(value)||value<=0)return {status:'review',reason:'ارزش هدیه در زمان دریافت باید به‌عنوان مبلغ پایه ثبت شود.'};
                return {status:'taxable',base:value,reason:'هدیه یا مالی که به انسان بخشیده شده، درآمد غیرکسبی است؛ اگر تا پایان سال در مؤونه مصرف نشود، خمس دارد (مسأله 584). مال مخمّس یا در حکم مخمّسِ هدیه‌شده نیز پس از قبض برای گیرنده درآمد بین سال محسوب می‌شود (مسأله 585).'};
            }
            if(m.gift_remaining_status==='no'&&m.gift_spent_as_mouna==='yes')return {status:'excluded',reason:'هدیه در مؤونه متعارف زندگی یا کار همین سال مصرف شده است.'};
            if(m.gift_remaining_status==='no'&&m.gift_spent_as_mouna==='no'){
                var spentValue=Number(m.amount);
                if(!Number.isFinite(spentValue)||spentValue<=0)return {status:'review',reason:'ارزش هدیه در زمان دریافت باید ثبت شود.'};
                return {status:'taxable',base:spentValue,reason:'هدیه خارج از مؤونه متعارف مصرف شده است؛ صرف مصرف شدن، آن را از درآمد مشمول خمس خارج نمی‌کند (مسأله 584).'};
            }
            return {status:'review',reason:'باید مشخص شود هدیه تا پایان سال باقی مانده یا در مؤونه متعارف مصرف شده است؛ مصرف غیرمؤونه نیز معاف محسوب نمی‌شود.'};
        } },`;
 html=replaceOnce(html,oldRule,newRule,'implement income treatment for gifts under issues 584 and 585 without market-value fallback');
 const registryOld="{ id: 'gift_conditional', title: 'هدیه و بخشش', source: SOURCES.income, issue: '585-588', when: 'gift', active: false, desc: 'اصل حکم و استثناها از منبع رسمی استخراج شده؛ تا تکمیل همه شرایط، وارد محاسبه خودکار نمی‌شود.' }";
 const registryNew="{ id: 'gift_conditional', title: 'هدیه و بخشش', source: SOURCES.income, issue: '584-585', when: 'gift', active: true, engine: 'decision_engine_v43_guarded', desc: 'دریافت و قبض، باقی‌ماندن تا پایان سال و مصرف در مؤونه یا غیرمؤونه با تفکیک از مهریه و دیه بررسی می‌شود؛ ارزش پایه، مبلغ زمان دریافت است و قیمت بازار خودکار وارد نمی‌شود.' }";
 html=replaceOnce(html,registryOld,registryNew,'activate the guarded gift rule');
 const groupOld="        inheritance: ['inheritance'], insurance: ['insurance','bank-investment'], claim:";
 const groupNew="        gift: ['gift'], inheritance: ['inheritance'], insurance: ['insurance','bank-investment'], claim:";
 html=replaceOnce(html,groupOld,groupNew,'show the gift-specific required questions');
 const helperAnchor="function decisionGroupsForType(type) {";
 const helper=String.raw`function giftReviewFieldsHtml(){return '<div class="item decision-extra" data-decision-group="gift"><b>جزئیات هدیه و بخشش ـ مسائل ۵۸۴ و ۵۸۵</b><div class="field"><label>آیا هدیه واقعاً دریافت و قبض شده است؟</label><select id="m_gift_receipt_status"><option value="">مشخص نیست</option><option value="yes">بله، دریافت و تملک شده</option><option value="no">خیر، هنوز دریافت نشده</option></select></div><div class="field"><label>وضعیت هدیه تا پایان سال خمسی</label><select id="m_gift_remaining_status"><option value="">مشخص نیست</option><option value="yes">بله، تمام یا بخشی باقی مانده</option><option value="no">خیر، مصرف شده است</option></select></div><div class="field"><label>اگر مصرف شده: آیا در هزینه متعارف زندگی یا کار همین سال بوده؟</label><select id="m_gift_spent_as_mouna"><option value="">مشخص نیست / مربوط نیست</option><option value="yes">بله، مؤونه متعارف بوده</option><option value="no">خیر، در غیرمؤونه مصرف شده</option></select></div><small class="muted">مبلغ پایه را فقط برای بخش باقی‌مانده یا مصرف‌شده در غیرمؤونه، به ارزش زمان دریافت وارد کنید؛ قیمت بازار امروز را وارد نکنید. هدیه نقدی و غیرنقدی هر دو درآمد غیرکسبی‌اند؛ مهریه و دیه از مسیر جداگانه بررسی می‌شوند.</small></div>'; }
`;
 html=replaceOnce(html,helperAnchor,helper+helperAnchor,'add a dedicated gift fact-gathering section');
 const formOld=" + expenseReviewFieldsHtml() + inheritanceReviewFieldsHtml() + insuranceReviewFieldsHtml() + priorYearTrackingHtml(p,y)";
 const formNew=" + expenseReviewFieldsHtml() + giftReviewFieldsHtml() + inheritanceReviewFieldsHtml() + insuranceReviewFieldsHtml() + priorYearTrackingHtml(p,y)";
 html=replaceOnce(html,formOld,formNew,'include gift questions in the item editor');
 const metaOld="is_dowry_or_diyah: ((_h = document.getElementById('m_dowrydiyah')) === null || _h === void 0 ? void 0 : _h.checked) || false, amount: amount,";
 const metaNew="is_dowry_or_diyah: ((_h = document.getElementById('m_dowrydiyah')) === null || _h === void 0 ? void 0 : _h.checked) || false, gift_receipt_status: (document.getElementById('m_gift_receipt_status')&&document.getElementById('m_gift_receipt_status').value)||'', gift_remaining_status: (document.getElementById('m_gift_remaining_status')&&document.getElementById('m_gift_remaining_status').value)||'', gift_spent_as_mouna: (document.getElementById('m_gift_spent_as_mouna')&&document.getElementById('m_gift_spent_as_mouna').value)||'', amount: amount,";
 html=replaceOnce(html,metaOld,metaNew,'persist gift receipt and expense facts');
 const validatorAnchor=" byType.insurance=[['m_insurance_contract_kind','نوع قرارداد بیمه'],['m_insurance_flow','نوع مبلغ بیمه']];";
 const validatorAdd=validatorAnchor+"\n byType.gift=[['m_gift_receipt_status','دریافت و قبض هدیه'],['m_gift_remaining_status','وضعیت هدیه تا پایان سال']];";
 html=replaceOnce(html,validatorAnchor,validatorAdd,'require gift receipt and year-end status');
 const insuranceCondEnd=" if(type==='insurance'){";
 const idx=html.indexOf(insuranceCondEnd);
 if(idx<0)throw new Error('insurance conditional validation not found');
 const giftValidation=" if(type==='gift'&&document.getElementById('m_gift_remaining_status').value==='no'&&!need('m_gift_spent_as_mouna','تشخیص مصرف هدیه در مؤونه یا غیرمؤونه'))return false;";
 html=html.slice(0,idx)+giftValidation+html.slice(idx);
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 88; versionName '2.38.42'","versionCode 89; versionName '2.38.43'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.42')throw new Error('Unexpected package version '+p.version);p.version='2.38.43';return JSON.stringify(p,null,2)+'\n';});
const validator='scripts/validate-source.cjs';
if(fs.existsSync(path.join(root,validator)))edit(validator,s=>{s=s.replaceAll('2.38.42','2.38.43').replaceAll('versionCode 88','versionCode 89');s += String.fromCharCode(10)+"assert(html.includes('giftReviewFieldsHtml()') && html.includes(\"when: 'gift', active: true\") && !html.includes('m.market_value || m.amount'), 'Gift rules 584–585 must use receipt facts and never fall back to generic market value');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.43 implements Sistani gift issues 584–585');
