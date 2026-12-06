const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const oldRule=String.raw`    capital: { title: 'سرمایه اساسی و توسعه‌ای', issue: '640', source: 'https://www.sistani.org/persian/book/26576/6352/', decide: function (m) {
            var v = Math.max(0, Number(m.capital_value) || Number(m.market_value) || Number(m.amount) || 0);
            if (!v)
                return { status: 'review', reason: 'ارزش سرمایه ثبت نشده است.' };
            if (m.capital_from_taxed)
                return { status: 'excluded', reason: 'این بخش سرمایه از مال مخمّس یا در حکم مخمّس تأمین شده است و در این شاخه خمس اصل سرمایه محاسبه نمی‌شود.' };
            if (m.capital_type === 'basic') {
                if (m.capital_can_pay_tax_without_hardship)
                    return { status: 'taxable', base: v, reason: 'سرمایه اساسی تهیه‌شده از درآمد بین سال، در صورت امکان پرداخت خمس بدون اختلال شدید در اداره زندگی، مشمول خمس است.' };
                return { status: 'review', reason: 'برای سرمایه اساسی، توان پرداخت خمس و اثر آن بر اداره زندگی/شأن باید دقیقاً احراز شود؛ در صورت عدم توانایی، حکم تمام یا بخشی از سرمایه تابع شرایط مسأله 640 است.' };
            }
            if (m.capital_type === 'development')
                return { status: 'taxable', base: v, reason: 'سرمایه توسعه‌ای تهیه‌شده از درآمد بین سال طبق مسأله 640 مشمول خمس است.' };
            return { status: 'review', reason: 'نوع سرمایه (اساسی یا توسعه‌ای) مشخص نشده است.' };
        } },`;
 const newRule=String.raw`    capital: { title: 'سرمایه اساسی و توسعه‌ای', issue: '640', source: 'https://www.sistani.org/persian/book/26576/6352/', decide: function (m) {
            var v = Math.max(0, Number(m.capital_value) || Number(m.amount) || 0);
            if (!v) return { status: 'review', reason: 'ارزش سرمایه ثبت نشده است.' };
            if (m.capital_from_taxed) return { status: 'excluded', reason: 'اصل سرمایه از مال مخمّس یا در حکم مخمّس تأمین شده است.' };
            if (m.capital_type === 'development') return { status: 'taxable', base: v, reason: 'سرمایه توسعه‌ای تهیه‌شده از درآمد بین سال، طبق مسأله 640 مشمول خمس است.' };
            if (m.capital_type !== 'basic') return { status: 'review', reason: 'نوع سرمایه (اساسی یا توسعه‌ای) مشخص نشده است.' };
            if (m.capital_payability === 'yes' || (m.capital_payability === undefined && m.capital_can_pay_tax_without_hardship === true))
                return { status: 'taxable', base: v, reason: 'پرداخت خمس تمام سرمایه اساسی حتی با دستگردان و اقساط چندساله، بدون اختلال شدید در زندگی و کسب ممکن است؛ تمام سرمایه مشمول خمس است.' };
            if (m.capital_payability === 'partial') {
                var partial = Number(m.capital_partial_payable_base);
                if (!Number.isFinite(partial) || partial <= 0 || partial > v)
                    return { status: 'review', reason: 'مقدار بخشی از سرمایه که خمس آن بدون اختلال شدید و حتی با اقساط قابل پرداخت است، باید عددی مثبت و حداکثر برابر کل سرمایه باشد.' };
                return { status: 'taxable', base: partial, reason: 'طبق مسأله 640، خمس همان بخشی از سرمایه اساسی که پرداخت آن بدون اختلال شدید در زندگی و کسب ممکن است واجب است؛ بقیه تا زمان توانایی خمس ندارد.' };
            }
            if (m.capital_payability === 'no')
                return { status: 'excluded', reason: 'با فرض احراز اینکه حتی پرداخت خمس بخشی از سرمایه، با دستگردان و اقساط چندساله، موجب اختلال شدید در اداره زندگی یا کسب می‌شود، فعلاً خمس سرمایه اساسی واجب نیست.' };
            return { status: 'review', reason: 'توان پرداخت خمس سرمایه اساسی باید مشخص شود: پرداخت کامل، پرداخت بخشی، یا ناتوانی از پرداخت حتی بخشی بدون اختلال شدید.' };
        } },`;
 html=replaceOnce(html,oldRule,newRule,'implement full, partial and hardship exemption paths for essential capital under issue 640');
 const fieldOld=String.raw`<label><input id=\"m_capital_can_pay_tax\" type=\"checkbox\"> \u067E\u0631\u062F\u0627\u062E\u062A \u062E\u0645\u0633 \u0633\u0631\u0645\u0627\u06CC\u0647 \u0627\u0633\u0627\u0633\u06CC \u0628\u062F\u0648\u0646 \u0627\u062E\u062A\u0644\u0627\u0644 \u0634\u062F\u06CC\u062F \u062F\u0631 \u0632\u0646\u062F\u06AF\u06CC \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A</label>`;
 const fieldNew=String.raw`<div class=\"field\"><label>توان پرداخت خمس سرمایه اساسی (با احتساب دستگردان و اقساط چندساله)</label><select id=\"m_capital_payability\"><option value=\"\">مشخص نیست</option><option value=\"yes\">می‌توانم خمس تمام سرمایه را بدون اختلال شدید بپردازم</option><option value=\"partial\">فقط خمس بخشی از سرمایه را می‌توانم بپردازم</option><option value=\"no\">حتی پرداخت خمس بخشی از سرمایه هم اختلال شدید ایجاد می‌کند</option></select></div><div class=\"field\"><label>مقدار بخشی از سرمایه که پرداخت خمس آن برایم ممکن است</label><input id=\"m_capital_partial_payable_base\" type=\"number\" step=\"any\" placeholder=\"فقط در صورت انتخاب پرداخت بخشی\"></div>`;
 html=replaceOnce(html,fieldOld,fieldNew,'collect full or partial capital payment ability');
 const normalizeOld="    if (type === 'debt' && m.debt_for_expense === undefined && m.debt_expense_answer !== undefined)\n        m.debt_for_expense = m.debt_expense_answer === 'yes';";
 const normalizeNew=normalizeOld+"\n    if (type === 'capital' && m.capital_payability !== undefined) m.capital_can_pay_tax_without_hardship = m.capital_payability === 'yes';";
 html=replaceOnce(html,normalizeOld,normalizeNew,'normalize capital payability selection');
 const editOld="var title=document.getElementById('itemFormTitle')";
 const editNew="var capitalPayability=document.getElementById('m_capital_payability');if(capitalPayability&&!capitalPayability.value&&(item.meta||{}).capital_can_pay_tax_without_hardship===true)capitalPayability.value='yes';var title=document.getElementById('itemFormTitle')";
 html=replaceOnce(html,editOld,editNew,'migrate legacy full-payment capital records when editing');
 const mapOld="'capital_can_pay_tax_without_hardship':'m_capital_can_pay_tax'";
 const mapNew="'capital_payability':'m_capital_payability','capital_partial_payable_base':'m_capital_partial_payable_base','capital_can_pay_tax_without_hardship':'m_capital_can_pay_tax'";
 html=replaceOnce(html,mapOld,mapNew,'persist capital partial payment information');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 78; versionName '2.38.32'","versionCode 79; versionName '2.38.33'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.32')throw new Error('Unexpected package version '+p.version);p.version='2.38.33';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.32','2.38.33').replaceAll('versionCode 78','versionCode 79');s += String.fromCharCode(10)+"assert(html.includes('capital_payability') && html.includes('capital_partial_payable_base') && html.includes(\"m.capital_payability === 'partial'\"), 'Issue 640 must calculate full or partial capital tax and respect hardship exemption');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.33 essential capital partial payment logic applied');
