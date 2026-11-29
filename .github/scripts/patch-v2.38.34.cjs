const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const expenseFieldId=String.raw`id=\"m_expense_remaining_value\"`;
 const expenseFieldAt=html.indexOf(expenseFieldId);
 if(expenseFieldAt<0)throw new Error('Issue 604 insertion anchor not found');
 const expenseFieldEnd=html.indexOf('</div>',expenseFieldAt);
 if(expenseFieldEnd<0)throw new Error('Issue 604 field closing element not found');
 const expenseField=String.raw`<div class=\"field\"><label>قیمت فعلی در پایان سال برای مال خریداری‌شده و استفاده‌نشده (مسئله ۶۰۴)</label><input id=\"m_expense_asset_year_end_value\" type=\"number\" min=\"0\" step=\"any\" placeholder=\"قیمت پایان سال؛ بدون دریافت خودکار قیمت بازار\"></div>`;
 html=html.slice(0,expenseFieldEnd+6)+expenseField+html.slice(expenseFieldEnd+6);
 const oldAsset=String.raw`    expense_asset: { title: 'مال خریداری‌شده با درآمد بین سال و استفاده‌نشده', issue: '604', source: 'https://www.sistani.org/persian/book/26576/6165/', decide: function (m) {
            if (m.used_as_expense)
                return { status: 'excluded', reason: 'مال به عنوان هزینه معمول زندگی یا کار مورد استفاده قرار گرفته است.' };
            if (m.bought_with_current_year_income && m.remaining_at_year_end)
                return { status: 'taxable', base: m.market_value || m.amount, reason: 'کالای مصرفی/لوازم خریداری‌شده با درآمد بین سال و استفاده‌نشده در پایان سال، به قیمت پایان سال بررسی می‌شود.' };
            return { status: 'review', reason: 'شرایط خرید، استفاده و قیمت پایان سال کامل نیست.' };
        } },`;
 const newAsset=String.raw`    expense_asset: { title: 'مال خریداری‌شده با درآمد بین سال و استفاده‌نشده', issue: '604', source: 'https://www.sistani.org/persian/book/26576/6165/', decide: function (m) {
            if (m.used_as_expense) return { status: 'excluded', reason: 'مال به عنوان هزینه معمول زندگی یا کار مورد استفاده قرار گرفته است.' };
            if (m.bought_with_current_year_income && m.remaining_at_year_end) {
                var yearEndValue=Number(m.expense_asset_year_end_value);
                if(!Number.isFinite(yearEndValue)||yearEndValue<=0) return {status:'review',reason:'مسئله 604 قیمت پایان سال را ملاک می‌داند؛ قیمت فعلی پایان سال باید ثبت شود و مبلغ خرید جایگزین آن نیست.'};
                return {status:'taxable',base:yearEndValue,reason:'کالای مصرفی یا لوازم خریداری‌شده با درآمد بین سال و باقی‌مانده در پایان سال، به قیمت همان پایان سال مشمول خمس است (مسئله 604).'};
            }
            return { status: 'review', reason: 'منشأ خرید و باقی‌ماندن مال تا پایان سال کامل مشخص نشده است.' };
        } },`;
 html=replaceOnce(html,oldAsset,newAsset,'require year-end value instead of purchase price for issue 604');
 const oldKafan=String.raw`    "کفن": { title: 'کفن', issue: '611', source: 'https://www.sistani.org/persian/book/26576/6172/', decide: function (m) {
            if (m.socially_dishonoring_without_it)
                return { status: 'excluded', reason: 'در صورت کسر شأن عرفی، هزینه معمول زندگی یا کار محسوب می‌شود.' };
            if (m.remains_at_year_end)
                return { status: 'taxable', base: m.market_value || m.amount, reason: 'کفن خریداری‌شده با درآمد بین سال و باقی‌مانده تا پایان سال، در اصل مشمول خمس است.' };
            return { status: 'review', reason: 'وضعیت استفاده/باقی‌ماندن کفن مشخص نیست.' };
        } },`;
 const newKafan=String.raw`    "کفن": { title: 'کفن', issue: '611', source: 'https://www.sistani.org/persian/book/26576/6172/', decide: function (m) {
            if (typeof m.socially_dishonoring_without_it !== 'boolean') return {status:'review',reason:'باید مشخص شود نداشتن کفن موجب کسر شأن عرفی است یا خیر.'};
            if (m.socially_dishonoring_without_it) return { status: 'excluded', reason: 'در صورت کسر شأن عرفی، هزینه معمول زندگی یا کار محسوب می‌شود.' };
            if (m.remaining_at_year_end) {
                var kafanValue=Number(m.kafan_year_end_value);
                if(!Number.isFinite(kafanValue)||kafanValue<=0) return {status:'review',reason:'برای کفن باقی‌مانده در پایان سال، ارزش همان زمان باید ثبت شود؛ مبلغ خرید به‌تنهایی کافی نیست.'};
                return {status:'taxable',base:kafanValue,reason:'کفن خریداری‌شده با درآمد بین سال و باقی‌مانده تا پایان سال، به ارزش پایان سال مشمول خمس است (مسئله 611).'};
            }
            return { status: 'review', reason: 'وضعیت استفاده/باقی‌ماندن کفن مشخص نیست.' };
        } },`;
 html=replaceOnce(html,oldKafan,newKafan,'require year-end value for unused kafan under issue 611');
 const specialFieldId=String.raw`id=\"m_special_case\"`;
 const specialFieldAt=html.indexOf(specialFieldId);
 if(specialFieldAt<0)throw new Error('Issue 611 insertion anchor not found');
 const specialFieldEnd=html.indexOf('</div>',specialFieldAt);
 if(specialFieldEnd<0)throw new Error('Issue 611 field closing element not found');
 const kafanField=String.raw`<div class=\"field\"><label>آیا نداشتن کفن موجب کسر شأن عرفی است؟</label><select id=\"m_kafan_social_status\"><option value=\"\">مشخص نیست</option><option value=\"yes\">بله</option><option value=\"no\">خیر</option></select></div><div class=\"field\"><label>ارزش کفن باقی‌مانده در پایان سال (مسئله ۶۱۱)</label><input id=\"m_kafan_year_end_value\" type=\"number\" min=\"0\" step=\"any\"></div>`;
 html=html.slice(0,specialFieldEnd+6)+kafanField+html.slice(specialFieldEnd+6);
 const normalizeOld="    if (type === 'debt' && m.debt_for_expense === undefined && m.debt_expense_answer !== undefined)\n        m.debt_for_expense = m.debt_expense_answer === 'yes';";
 const normalizeNew=normalizeOld+"\n    if (type === 'کفن' && m.kafan_social_status !== undefined) m.socially_dishonoring_without_it = m.kafan_social_status === 'yes' ? true : (m.kafan_social_status === 'no' ? false : undefined);";
 html=replaceOnce(html,normalizeOld,normalizeNew,'normalize explicit kafan social-status choice');
 const mapOld="'remaining_at_year_end':'m_remaining','used_as_expense':'m_used'";
 const mapNew="'expense_asset_year_end_value':'m_expense_asset_year_end_value','kafan_year_end_value':'m_kafan_year_end_value','kafan_social_status':'m_kafan_social_status','remaining_at_year_end':'m_remaining','used_as_expense':'m_used'";
 html=replaceOnce(html,mapOld,mapNew,'persist specific year-end values for unused goods and kafan');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 79; versionName '2.38.33'","versionCode 80; versionName '2.38.34'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.33')throw new Error('Unexpected package version '+p.version);p.version='2.38.34';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.33','2.38.34').replaceAll('versionCode 79','versionCode 80');s += String.fromCharCode(10)+"assert(html.includes('expense_asset_year_end_value') && html.includes('kafan_year_end_value') && html.includes('قیمت پایان سال'), 'Issues 604 and 611 require explicit year-end values, never purchase-price fallbacks');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.34 issue 604 and 611 year-end valuation patch applied');
