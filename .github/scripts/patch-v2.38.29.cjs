const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const old="    debt: { title: 'بدهی و قاعده کسر', issue: '703-711', source: 'https://www.sistani.org/persian/book/26576/6386/', decide: function (m) {\n            var d = Math.max(0, Number(m.debt_amount) || 0);\n            if (!d)\n                return { status: 'review', reason: 'مبلغ بدهی برای اجرای قاعده کسر ثبت نشده است.' };\n            if (!m.debt_for_expense)\n                return { status: 'review', reason: 'طبق پاسخ ثبت‌شده، این بدهی بابت هزینه‌های معمول زندگی یا کار نیست؛ بنابراین در این قاعده از درآمد کسر نمی‌شود و حکم آن باید جداگانه بررسی شود.' };\n            if (m.debt_worker && m.noncontinuous_expense && !m.expense_and_income_same_year)\n                return { status: 'review', reason: 'برای هزینه معمول زندگی یا کار غیرمستمر شاغل، زمان تحقق هزینه معمول زندگی یا کار و حصول درآمد باید در سال جاری منطبق باشد.' };\n            if (!m.debt_worker && m.noncontinuous_expense && !m.income_existed_at_expense)\n                return { status: 'review', reason: 'برای غیرشاغل، وجود درآمد در زمان تحقق هزینه معمول زندگی یا کار و سایر شرایط زمانی باید احراز شود.' };\n            return { status: 'deductible', base: d, reason: 'با احراز شرایط رسمی قاعده کسر، این مقدار از درآمد موجود از خمس فعلاً مستثنا می‌شود؛ مانده بدهی و آثار پرداخت باید در سال‌های بعد پیگیری شود.' };\n        } },";
 const next=String.raw`    debt: { title: 'بدهی و قاعده کسر', issue: '703-711', source: 'https://www.sistani.org/persian/book/26576/6386/', decide: function (m) {
            var d = Number(m.debt_amount);
            if (!Number.isFinite(d) || d <= 0) return { status: 'review', reason: 'مبلغ بدهی باید عدد مثبت و دقیق باشد.' };
            if (m.debt_for_expense !== true) return { status: 'review', reason: 'باید روشن شود بدهی بابت مؤونه زندگی یا کسب است؛ بدهی‌های دیگر با این قاعده کسر نمی‌شوند.' };
            if (typeof m.debt_worker !== 'boolean') return { status: 'review', reason: 'وضعیت شاغل یا غیرشاغل بودن هنگام تحقق مؤونه مشخص نشده است.' };
            if (typeof m.noncontinuous_expense !== 'boolean' || typeof m.continuous_expense !== 'boolean' || m.noncontinuous_expense === m.continuous_expense) return { status: 'review', reason: 'نوع مؤونه باید دقیقاً یکی از دو حالت مستمر یا غیرمستمر باشد.' };
            if (m.debt_worker) {
                if (m.noncontinuous_expense && (m.expense_and_income_same_year !== true || m.debt_after_work_started !== true)) return { status: 'review', reason: 'برای شاغل و مؤونه غیرمستمر، هم‌زمانی سال تحقق مؤونه و درآمد و ایجاد مؤونه پس از شروع اشتغال باید هر دو احراز شود (مسئله ۷۰۴).' };
                if (m.continuous_expense && m.expense_and_income_same_year !== true && m.debt_continuous_exception_confirmed !== true) return { status: 'review', reason: 'برای کسر بدهی مؤونه مستمر از درآمد سال‌های بعد، نبود یا کمبود درآمد هنگام تحقق مؤونه و استمرار مؤونه باید احراز شود (مسئله ۷۰۴).' };
            } else {
                if (m.noncontinuous_expense && (m.income_existed_at_expense !== true || m.income_within_12_months !== true)) return { status: 'review', reason: 'برای غیرشاغل و مؤونه غیرمستمر، درآمد باید هنگام تحقق مؤونه موجود بوده و از زمان حصول آن تا تحقق مؤونه کمتر از دوازده ماه گذشته باشد (مسائل ۷۰۵ و ۷۰۶).' };
                if (m.continuous_expense && m.income_existed_at_expense !== true && m.debt_continuous_exception_confirmed !== true) return { status: 'review', reason: 'برای مؤونه مستمر غیرشاغل، در صورت نبود یا کمبود درآمد هنگام تحقق مؤونه، استمرار مؤونه در زمان کسر باید احراز شود (مسئله ۷۰۵).' };
            }
            return { status: 'deductible', base: d, reason: 'شرایط ثبت‌شده با قاعده کسر تطبیق اولیه دارد؛ مبلغ فقط تا سقف درآمد مشمول همان دوره کسر می‌شود و پرداخت بعدی بدهی طبق مسئله ۷۱۱ جداگانه پیگیری می‌شود.' };
        } },`;
 html=replaceOnce(html,old,next,'guard standalone debt deduction with all timing and continuity conditions');
 const workerOld=String.raw`<label><input id=\"m_worker\" type=\"checkbox\"> \u0641\u0631\u062F \u0634\u0627\u063A\u0644 \u0627\u0633\u062A</label>`;
 const workerNew=String.raw`<div class=\"field\"><label>وضعیت اشتغال هنگام تحقق مؤونه</label><select id=\"m_debt_worker_status\"><option value=\"\">مشخص نیست</option><option value=\"employed\">شاغل</option><option value=\"not_employed\">غیرشاغل</option></select></div>`;
 html=replaceOnce(html,workerOld,workerNew,'require explicit employment status');
 const nonOld=String.raw`<label><input id=\"m_noncontinuous\" type=\"checkbox\"> هزینه‌های معمول زندگی یا کار \u063A\u06CC\u0631\u0645\u0633\u062A\u0645\u0631 \u0627\u0633\u062A</label>`;
 const nonNew=nonOld+String.raw`<label><input id=\"m_continuous_expense\" type=\"checkbox\"> مؤونه مستمر است و در سال‌های بعد نیز استفاده/نیاز ادامه دارد</label>`;
 html=replaceOnce(html,nonOld,nonNew,'require explicit continuous versus noncontinuous expense');
 const incomeOld=String.raw`<label><input id=\"m_income_at_expense\" type=\"checkbox\"> \u062F\u0631\u0622\u0645\u062F \u0647\u0646\u06AF\u0627\u0645 \u062A\u062D\u0642\u0642 هزینه‌های معمول زندگی یا کار \u0645\u0648\u062C\u0648\u062F \u0628\u0648\u062F\u0647</label>`;
 const incomeNew=incomeOld+String.raw`<label><input id=\"m_income_within_12_months\" type=\"checkbox\"> از زمان به‌دست‌آوردن درآمد تا تحقق مؤونه کمتر از دوازده ماه گذشته است</label>`;
 html=replaceOnce(html,incomeOld,incomeNew,'collect twelve-month timing condition for non-employed users');
 const normalizeOld="    if (type === 'debt' && m.debt_for_expense === undefined && m.debt_expense_answer !== undefined)\n        m.debt_for_expense = m.debt_expense_answer === 'yes';";
 const normalizeNew=normalizeOld+"\n    if (type === 'debt' && m.debt_worker_status !== undefined) m.debt_worker = m.debt_worker_status === 'employed' ? true : (m.debt_worker_status === 'not_employed' ? false : undefined);";
 html=replaceOnce(html,normalizeOld,normalizeNew,'normalize explicit employment status for debt rule');
 const mapOld="'debt_worker':'m_worker','noncontinuous_expense':'m_noncontinuous','expense_and_income_same_year':'m_sameyear','income_existed_at_expense':'m_income_at_expense','debt_after_work_started':'m_debt_after_work_started'";
 const mapNew="'debt_worker_status':'m_debt_worker_status','debt_worker':'m_worker','noncontinuous_expense':'m_noncontinuous','continuous_expense':'m_continuous_expense','expense_and_income_same_year':'m_sameyear','income_existed_at_expense':'m_income_at_expense','income_within_12_months':'m_income_within_12_months','debt_after_work_started':'m_debt_after_work_started'";
 html=replaceOnce(html,mapOld,mapNew,'persist all debt rule timing fields');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 74; versionName '2.38.28'","versionCode 75; versionName '2.38.29'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.28')throw new Error('Unexpected package version '+p.version);p.version='2.38.29';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.28','2.38.29').replaceAll('versionCode 74','versionCode 75');s += String.fromCharCode(10)+"assert(html.includes('income_within_12_months') && html.includes('continuous_expense') && html.includes('debt_worker_status'), 'Standalone debt records must capture employment, continuity, and 12-month conditions');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.29 standalone debt timing guard applied');
