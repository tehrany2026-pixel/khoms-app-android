const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const oldRule=String.raw`    inheritance: { title: 'ارث', issue: '588-591', source: 'https://www.sistani.org/persian/book/26576/6154/', decide: function (m) {
            if (m.is_legal_inheritance && !m.unexpected_non_parent_child)
                return { status: 'excluded', reason: 'ارث شرعی در شرایط مقرر از خمس درآمد سال مستثناست.' };
            if (m.is_legal_inheritance && m.unexpected_non_parent_child && m.remaining_at_year_end)
                return { status: 'review', reason: 'این مورد دارای احتیاط واجب/شرایط خاص است و نیازمند بررسی فقهی است.' };
            return { status: 'review', reason: 'نوع و شرایط انتقال ارث کافی نیست.' };
        } },`;
 const newRule=String.raw`    inheritance: { title: 'ارث', issue: '588-591', source: 'https://www.sistani.org/persian/book/26576/6154/', decide: function (m) {
            var legal=m.inheritance_legal_status,remaining=m.inheritance_remaining,expectation=m.inheritance_expectation;
            if(!['legal','nonlegal'].includes(legal)||!['yes','no'].includes(remaining))
                return {status:'review',reason:'شرعی بودن انتقال ارث و باقی‌ماندن مال تا پایان سال باید روشن شود.'};
            if(legal==='nonlegal'){
                if(remaining==='no')return {status:'excluded',reason:'مالی که از راه غیرارث شرعی به دست آمده، در این سال باقی نمانده و در مؤونه مصرف شده است.'};
                return {status:'review',reason:'دریافت غیرارثی مانند تعصیب، درآمد محسوب می‌شود؛ تاریخ تملک و سال مستقل آن باید در دفتر درآمد ثبت شود تا با سال خمسی دیگری اشتباه نشود.'};
            }
            if(!['expected','unexpected_parent_child','unexpected_other'].includes(expectation))
                return {status:'review',reason:'معلوم نیست انتظار دریافت این ارث وجود داشته یا خیر و متوفی چه نسبتی با وارث داشته است.'};
            var itemStatus=m.inheritance_item_status;
            if(itemStatus==='unknown'||itemStatus==='known_exempt')
                return {status:'excluded',reason:'اگر وارث نمی‌داند مال موروثی از اموال متعلق خمس بوده یا از مواردی مانند مهریه که خمس ندارد، پرداخت خمس بر او لازم نیست (مسأله 591).'};
            if(itemStatus!=='known_taxable')
                return {status:'review',reason:'باید مشخص شود در زمان حیات متوفی، خمس به همین مال تعلق گرفته بود یا خیر.'};
            if(expectation==='unexpected_other'&&remaining==='yes')
                return {status:'taxable',base:Number(m.amount)||0,reason:'ارث غیرمنتظره از غیر پدر و فرزند، اگر مال از اموال خمس‌دار باشد و تا پایان سال از مخارج سال زیاد بیاید، بنابر احتیاط واجب خمس دارد (مسأله 588).'};
            if(expectation==='unexpected_other'&&remaining==='no')
                return {status:'excluded',reason:'ارث غیرمنتظره از غیر پدر و فرزند تا پایان سال در مؤونه مصرف شده است؛ موضوع احتیاط واجب مسأله 588 درباره مازاد پایان سال تحقق ندارد.'};
            var paid=m.inheritance_khums_paid;
            if(paid==='paid')
                return {status:'excluded',reason:'خمس این مال در زمان حیات متوفی پرداخت شده است.'};
            if(!['unpaid','unknown'].includes(paid))
                return {status:'review',reason:'وضعیت پرداخت خمس این مال توسط متوفی روشن نیست.'};
            if(!['yes','no','unknown'].includes(m.inheritance_deceased_exception)||!['yes','no','unknown'].includes(m.inheritance_deceased_debt)||!['yes','no','unknown'].includes(m.inheritance_will))
                return {status:'review',reason:'وضعیت بدهی خمس متوفی، علت نپرداختن خمس و وجود وصیت باید روشن شود.'};
            if(m.inheritance_deceased_debt==='yes')
                return {status:'review',reason:'متوفی بدهی خمس داشته است؛ ابتدا باید بدهی متوفی، وصیت و استثنای مسأله 589 از خود ترکه بررسی شود تا خمس دوباره محاسبه نشود.'};
            if(m.inheritance_will==='yes')
                return {status:'review',reason:'متوفی به پرداخت خمس وصیت کرده است؛ اجرای وصیت از اصل ترکه و میزان آن باید جداگانه بررسی شود (مسأله 589).'};
            if(m.inheritance_deceased_exception==='yes')
                return {status:'excluded',reason:'اگر متوفی خمس را قبول نداشته یا عمداً/از روی کوتاهی نپرداخته و وصیتی هم نکرده باشد، وارث ملزم به پرداخت آن خمس نیست (مسأله 589).'};
            if(m.inheritance_deceased_exception==='unknown')
                return {status:'review',reason:'علت نپرداختن خمس توسط متوفی معلوم نیست؛ استثنای مسأله 589 را نمی‌توان خودکار فرض کرد.'};
            return {status:'taxable',base:Number(m.amount)||0,reason:'می‌دانید این مال متعلق خمس بوده و پرداخت آن ثابت نیست؛ بنابر احتیاط واجب خمس آن پرداخت شود (مسأله 590)، مگر استثناهای مسأله 589.'};
        } },`;
 html=replaceOnce(html,oldRule,newRule,'implement Sistani inheritance issues 588 to 591 with conservative anti-double-counting');
 const groupsOld="        claim: ['claims'], house_pledge:";
 const groupsNew="        inheritance: ['inheritance'], claim: ['claims'], house_pledge:";
 html=replaceOnce(html,groupsOld,groupsNew,'show inheritance-only required questions');
 const helperAnchor="function decisionGroupsForType(type) {";
 const helper=String.raw`function inheritanceReviewFieldsHtml(){return '<div class="item decision-extra" data-decision-group="inheritance"><b>جزئیات ارث ـ مسائل ۵۸۸ تا ۵۹۱</b><div class="field"><label>آیا انتقال، ارث شرعی طبق قواعد ارث شیعه است؟</label><select id="m_inheritance_legal_status"><option value="">انتخاب کنید</option><option value="legal">بله، ارث شرعی است</option><option value="nonlegal">خیر، انتقال از راهی مانند تعصیب یا غیرارث است</option></select></div><div class="field"><label>آیا انتظار دریافت این ارث را داشتید؟</label><select id="m_inheritance_expectation"><option value="">انتخاب کنید</option><option value="expected">بله، انتظار داشتم</option><option value="unexpected_parent_child">خیر، غیرمنتظره از پدر یا فرزند</option><option value="unexpected_other">خیر، غیرمنتظره از شخصی غیر از پدر و فرزند</option></select></div><div class="field"><label>آیا مال تا پایان سال خمسی باقی مانده است؟</label><select id="m_inheritance_remaining"><option value="">انتخاب کنید</option><option value="yes">بله، باقی مانده</option><option value="no">خیر، در مؤونه مصرف شده</option></select></div><div class="field"><label>وضعیت خمس همین مال در زمان حیات متوفی</label><select id="m_inheritance_item_status"><option value="">انتخاب کنید</option><option value="known_taxable">می‌دانم خمس به همین مال تعلق گرفته بود</option><option value="known_exempt">می‌دانم از اموال بدون خمس مانند مهریه بوده</option><option value="unknown">نمی‌دانم اصلاً خمس به این مال تعلق می‌گرفته یا نه</option></select></div><div class="field"><label>آیا می‌دانید خمس همین مال توسط متوفی پرداخت شده بود؟</label><select id="m_inheritance_khums_paid"><option value="">انتخاب کنید</option><option value="paid">بله، پرداخت شده بود</option><option value="unpaid">خیر، پرداخت نشده بود</option><option value="unknown">نمی‌دانم پرداخت شده بود یا نه</option></select></div><div class="field"><label>آیا متوفی خمس را قبول نداشت یا عمداً/از روی کوتاهی و سهل‌انگاری نمی‌پرداخت؟</label><select id="m_inheritance_deceased_exception"><option value="">انتخاب کنید</option><option value="yes">بله، یکی از این حالت‌ها وجود داشت</option><option value="no">خیر، چنین حالتی نبود</option><option value="unknown">نمی‌دانم</option></select></div><div class="field"><label>آیا متوفی بدهی خمس دیگری هم داشته است؟</label><select id="m_inheritance_deceased_debt"><option value="">انتخاب کنید</option><option value="yes">بله</option><option value="no">خیر</option><option value="unknown">نمی‌دانم</option></select></div><div class="field"><label>آیا متوفی به پرداخت خمس وصیت کرده است؟</label><select id="m_inheritance_will"><option value="">انتخاب کنید</option><option value="yes">بله</option><option value="no">خیر</option><option value="unknown">نمی‌دانم</option></select></div><small class="muted">اگر فقط نمی‌دانید مال از موارد خمس‌دار بوده یا نه، حکم مسأله ۵۹۱ با شک در پرداخت خمسِ مالِ معلوم‌الخمس در مسأله ۵۹۰ فرق دارد. بدهی خمس متوفی و وصیت او نیز نباید با خمس همان مال دوباره‌شماری شود.</small></div>'; }
`;
 html=replaceOnce(html,helperAnchor,helper+helperAnchor,'add a separate inheritance fact-gathering section');
 const formOld=" + expenseReviewFieldsHtml() + priorYearTrackingHtml(p,y)";
 const formNew=" + expenseReviewFieldsHtml() + inheritanceReviewFieldsHtml() + priorYearTrackingHtml(p,y)";
 html=replaceOnce(html,formOld,formNew,'include inheritance questions in the item editor');
 const mapOld="is_legal_inheritance: ((_f = document.getElementById('m_legalinherit')) === null || _f === void 0 ? void 0 : _f.checked) || false, received_and_owned:";
 const mapNew="is_legal_inheritance: ((_f = document.getElementById('m_legalinherit')) === null || _f === void 0 ? void 0 : _f.checked) || false, inheritance_legal_status: (document.getElementById('m_inheritance_legal_status')&&document.getElementById('m_inheritance_legal_status').value)||'', inheritance_expectation: (document.getElementById('m_inheritance_expectation')&&document.getElementById('m_inheritance_expectation').value)||'', inheritance_remaining: (document.getElementById('m_inheritance_remaining')&&document.getElementById('m_inheritance_remaining').value)||'', inheritance_item_status: (document.getElementById('m_inheritance_item_status')&&document.getElementById('m_inheritance_item_status').value)||'', inheritance_khums_paid: (document.getElementById('m_inheritance_khums_paid')&&document.getElementById('m_inheritance_khums_paid').value)||'', inheritance_deceased_exception: (document.getElementById('m_inheritance_deceased_exception')&&document.getElementById('m_inheritance_deceased_exception').value)||'', inheritance_deceased_debt: (document.getElementById('m_inheritance_deceased_debt')&&document.getElementById('m_inheritance_deceased_debt').value)||'', inheritance_will: (document.getElementById('m_inheritance_will')&&document.getElementById('m_inheritance_will').value)||'', received_and_owned:";
 html=replaceOnce(html,mapOld,mapNew,'persist all inheritance issue facts');
 const validatorAnchor=" var fields=byType[type]||[];";
 const validatorExtra=" byType.inheritance=[['m_inheritance_legal_status','شرعی بودن انتقال ارث'],['m_inheritance_remaining','باقی‌ماندن مال تا پایان سال']];\n";
 html=replaceOnce(html,validatorAnchor,validatorExtra+validatorAnchor,'require the inheritance path and year-end status');
 const afterLoop=" for(var i=0;i<fields.length;i++)if(!need(fields[i][0],fields[i][1],fields[i][2]||false))return false;";
 const conditional=afterLoop+"\n if(type==='inheritance'){var legal=document.getElementById('m_inheritance_legal_status').value;if(legal==='legal'){if(!need('m_inheritance_expectation','انتظار دریافت ارث'))return false;if(!need('m_inheritance_item_status','وضعیت تعلق خمس به مال در زمان حیات متوفی'))return false;if(document.getElementById('m_inheritance_item_status').value==='known_taxable'){for(var ids of [['m_inheritance_khums_paid','وضعیت پرداخت خمس مال'],['m_inheritance_deceased_exception','علت نپرداختن خمس توسط متوفی'],['m_inheritance_deceased_debt','بدهی خمس متوفی'],['m_inheritance_will','وصیت متوفی درباره خمس']])if(!need(ids[0],ids[1]))return false;}}}";
 html=replaceOnce(html,afterLoop,conditional,'validate conditional inheritance facts and mark missing fields red');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 86; versionName '2.38.40'","versionCode 87; versionName '2.38.41'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.40')throw new Error('Unexpected package version '+p.version);p.version='2.38.41';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.40','2.38.41').replaceAll('versionCode 86','versionCode 87');s += String.fromCharCode(10)+"assert(html.includes('inheritance_deceased_exception') && html.includes('inheritance_deceased_debt') && html.includes('inheritance_will') && html.includes(\"issue: '588-591'\"), 'Sistani inheritance rules 588-591 must capture the deceased tax history and will separately');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.41 implements Sistani inheritance issues 588-591 with required evidence');
