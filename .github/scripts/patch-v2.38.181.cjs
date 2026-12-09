'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const htmlPath = path.join(root, 'app/src/main/assets/index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
function once(source, before, after, label) {
  const count = source.split(before).length - 1;
  if (count === 0 && source.includes(after)) return source;
  if (count !== 1) throw new Error(label + ': expected exactly one occurrence, found ' + count);
  return source.replace(before, after);
}
const ruleStart = html.indexOf("    reconciliation: { title: 'مصالحه یا دستگردان خمس و قاعده ربع'");
const ruleEnd = html.indexOf('    mixed_halal_haram:', ruleStart);
if (ruleStart < 0 || ruleEnd <= ruleStart) throw new Error('Sistani reconciliation rule boundaries not found');
const newRule = \`    reconciliation: { title: 'مصالحه یا دستگردان خمس و قاعده ربع', issue: '719-723', source: 'https://www.sistani.org/persian/book/26576/6391/', decide: function (m) {
            var settled = Number(m.recon_settled_amount) || 0;
            var remaining = Number(m.recon_remaining_debt) || 0;
            var paid = Number(m.recon_paid_current_year_amount) || 0;
            if (m.recon_authorized_person !== true)
                return { status: 'review', reason: 'طرف مصالحه/دستگردان باید حاکم شرع یا نماینده مجاز باشد؛ صرف ثبت بدهی کافی نیست.' };
            if (m.recon_agreement_completed !== true)
                return { status: 'review', reason: 'تحقق واقعی مصالحه/دستگردان احراز نشده است.' };
            if (!Number.isFinite(settled) || settled <= 0 || !Number.isFinite(remaining) || remaining < 0 || remaining > settled)
                return { status: 'review', reason: 'مبلغ توافق یا مانده بدهی نامعتبر است؛ مانده نمی‌تواند از مبلغ توافق بیشتر باشد.' };
            if (!Number.isFinite(paid) || paid < 0 || paid > settled)
                return { status: 'review', reason: 'مبلغ پرداخت‌شده در سال جدید باید غیرمنفی و حداکثر به اندازه مبلغ توافق باشد.' };
            if (paid === 0)
                return { status: 'excluded', reason: 'در سال جدید پرداختی ثبت نشده است؛ صرف باقی‌ماندن بدهی مصالحه‌شده، درآمد جدید ایجاد نمی‌کند (مسئله ۷۲۰).' };
            if (!m.recon_payment_source)
                return { status: 'review', reason: 'منشأ پرداخت قسط/بدهی در سال جدید مشخص نشده است.' };
            if (m.recon_payment_source !== 'current_income')
                return { status: 'excluded', reason: 'پرداخت از درآمد سال جدید نبوده است؛ این پرداخت به‌عنوان درآمد جدید سال جاری وارد پایه نمی‌شود.' };
            if (!m.recon_asset_disposition)
                return { status: 'review', reason: 'وضعیت اصل مال یا بدل آن مشخص نشده است؛ موجودبودن، تلف‌شدن یا مصرف در مؤونه را جداگانه تعیین کنید.' };
            if (m.recon_asset_disposition === 'used_muana' || m.recon_asset_disposition === 'lost')
                return { status: 'excluded', reason: 'اصل مال یا بدل آن در مؤونه مصرف شده یا تلف شده است؛ طبق مسئله ۷۲۰، پرداخت از درآمد جدید در این فرض مؤونه محسوب می‌شود.' };
            if (m.recon_asset_disposition !== 'exists')
                return { status: 'review', reason: 'وضعیت اصل مال یا بدل آن قابل تشخیص نیست.' };
            if (m.recon_payment_not_duplicated !== true)
                return { status: 'review', reason: 'برای جلوگیری از دوباره‌شماری، تأیید کنید مبلغ پرداختی در دفتر درآمد سال جاری جداگانه ثبت نشده است.' };
            if (!m.recon_quarter_option)
                return { status: 'review', reason: 'روش انتخابی مسئله ۷۲۱ را مشخص کنید: خمس معمول یا مخمّس‌کردن کامل مال.' };
            if (m.recon_quarter_option === 'quarter')
                return { status: 'review', reason: 'انتخاب قاعده ربع برای مخمّس‌کردن کامل مال، اختیاری و وابسته به مبنای مال و منشأ پرداخت است؛ محاسبه خودکار آن بدون ممیزی پایه کامل مسائل ۷۲۱ تا ۷۲۳ مجاز نیست.' };
            if (m.recon_quarter_option !== 'fifth')
                return { status: 'review', reason: 'روش محاسبه سهم پرداخت‌شده انتخاب نشده است.' };
            return { status: 'taxable', base: paid, reason: 'طبق مسئله ۷۲۰، مبلغ پرداخت‌شده از درآمد سال جدید، با فرض باقی‌بودن اصل مال یا بدل آن و عدم مصرف در مؤونه، درآمد سال جدید محسوب می‌شود. مبلغ فقط یک‌بار در پایه منظور شد؛ نرخ خمس درآمد سالانه در محاسبه اصلی اعمال می‌شود. مثال‌های مسائل ۷۲۲ و ۷۲۳ همچنان نیازمند تطبیق جداگانه‌اند.' };
        } },
\`;
html = html.slice(0, ruleStart) + newRule + html.slice(ruleEnd);
html = once(html,
  "'recon_settled_amount':'m_recon_settled_amount','recon_remaining_debt':'m_recon_remaining_debt','recon_asset_still_exists':'m_recon_asset_still_exists'",
  "'recon_settled_amount':'m_recon_settled_amount','recon_remaining_debt':'m_recon_remaining_debt','recon_paid_current_year_amount':'m_recon_paid_current_year_amount','recon_payment_source':'m_recon_payment_source','recon_asset_disposition':'m_recon_asset_disposition','recon_payment_not_duplicated':'m_recon_payment_not_duplicated','recon_quarter_option':'m_recon_quarter_option','recon_asset_still_exists':'m_recon_asset_still_exists'",
  'metadata mapping');
html = once(html,
  "recon_remaining_debt: +(((_86 = document.getElementById('m_recon_remaining_debt')) === null || _86 === void 0 ? void 0 : _86.value) || 0), recon_asset_still_exists:",
  "recon_remaining_debt: +(((_86 = document.getElementById('m_recon_remaining_debt')) === null || _86 === void 0 ? void 0 : _86.value) || 0), recon_paid_current_year_amount: +((document.getElementById('m_recon_paid_current_year_amount') || {}).value || 0), recon_payment_source: ((document.getElementById('m_recon_payment_source') || {}).value || ''), recon_asset_disposition: ((document.getElementById('m_recon_asset_disposition') || {}).value || ''), recon_payment_not_duplicated: !!((document.getElementById('m_recon_payment_not_duplicated') || {}).checked), recon_quarter_option: ((document.getElementById('m_recon_quarter_option') || {}).value || ''), recon_asset_still_exists:",
  'add/edit metadata capture');
const uiNeedle = '<input id=\\"m_recon_remaining_debt\\" type=\\"number\\" step=\\"any\\"></div><div class=\\"field\\"><label>\\u0645\\u0646\\u0627\\u0641\\u0639';
const uiInsert = '<input id=\\"m_recon_remaining_debt\\" type=\\"number\\" step=\\"any\\"></div><div class=\\"field\\"><label>\\u0645\\u0628\\u0644\\u063A \\u067E\\u0631\\u062F\\u0627\\u062E\\u062A\\u200C\\u0634\\u062F\\u0647 \\u0627\\u0632 \\u062F\\u0631\\u0622\\u0645\\u062F \\u0633\\u0627\\u0644 \\u062C\\u062F\\u06CC\\u062F</label><input id=\\"m_recon_paid_current_year_amount\\" type=\\"number\\" min=\\"0\\" step=\\"any\\"></div><div class=\\"field\\"><label>\\u0645\\u0646\\u0634\\u0623 \\u067E\\u0631\\u062F\\u0627\\u062E\\u062A \\u0628\\u062F\\u0647\\u06CC</label><select id=\\"m_recon_payment_source\\"><option value=\\"\\">\\u0627\\u0646\\u062A\\u062E\\u0627\\u0628 \\u06A9\\u0646\\u06CC\\u062F</option><option value=\\"current_income\\">\\u062F\\u0631\\u0622\\u0645\\u062F \\u0633\\u0627\\u0644 \\u062C\\u062F\\u06CC\\u062F</option><option value=\\"taxed_or_other\\">\\u0645\\u0627\\u0644 \\u0645\\u062E\\u0645\\u0651\\u0633 \\u06CC\\u0627 \\u0645\\u0646\\u0628\\u0639 \\u062F\\u06CC\\u06AF\\u0631</option></select></div><div class=\\"field\\"><label>\\u0648\\u0636\\u0639\\u06CC\\u062A \\u0627\\u0635\\u0644 \\u0645\\u0627\\u0644 \\u06CC\\u0627 \\u0628\\u062F\\u0644 \\u0622\\u0646</label><select id=\\"m_recon_asset_disposition\\"><option value=\\"\\">\\u0627\\u0646\\u062A\\u062E\\u0627\\u0628 \\u06A9\\u0646\\u06CC\\u062F</option><option value=\\"exists\\">\\u0645\\u0648\\u062C\\u0648\\u062F \\u0648 \\u0645\\u0635\\u0631\\u0641\\u200C\\u0646\\u0634\\u062F\\u0647 \\u062F\\u0631 \\u0645\\u0624\\u0648\\u0646\\u0647</option><option value=\\"used_muana\\">\\u062F\\u0631 \\u0645\\u0624\\u0646\\u0647 \\u0645\\u0635\\u0631\\u0641 \\u0634\\u062F\\u0647</option><option value=\\"lost\\">\\u062A\\u0644\\u0641 \\u0634\\u062F\\u0647</option></select></div><div class=\\"field\\"><label>\\u0622\\u06CC\\u0627 \\u067E\\u0631\\u062F\\u0627\\u062E\\u062A \\u062F\\u0631 \\u062F\\u0641\\u062A\\u0631 \\u062F\\u0631\\u0622\\u0645\\u062F \\u062C\\u062F\\u0627\\u06AF\\u0627\\u0646\\u0647 \\u062B\\u0628\\u062A \\u0646\\u0634\\u062F\\u0647 \\u0627\\u0633\\u062A\\u061F</label><label><input id=\\"m_recon_payment_not_duplicated\\" type=\\"checkbox\\"> \\u062A\\u0623\\u06CC\\u06CC\\u062F \\u0645\\u06CC\\u200C\\u06AF\\u06CC\\u0631\\u0645 \\u0647\\u0645\\u06CC\\u0646 \\u0645\\u0628\\u0644\\u063A \\u0631\\u0627 \\u062C\\u062F\\u0627\\u06AF\\u0627\\u0646\\u0647 \\u062F\\u0631 \\u062F\\u0631\\u0622\\u0645\\u062F\\u0647\\u0627 \\u062B\\u0628\\u062A \\u0646\\u06A9\\u0631\\u062F\\u0647\\u200C\\u0627\\u0645</label></div><div class=\\"field\\"><label>\\u0631\\u0648\\u0634 \\u0627\\u0646\\u062A\\u062E\\u0627\\u0628\\u06CC \\u0645\\u0633\\u0626\\u0644\\u0647 ۷۲۱</label><select id=\\"m_recon_quarter_option\\"><option value=\\"\\">\\u0627\\u0646\\u062A\\u062E\\u0627\\u0628 \\u06A9\\u0646\\u06CC\\u062F</option><option value=\\"fifth\\">\\u067E\\u0631\\u062F\\u0627\\u062E\\u062A \\u062E\\u0645\\u0633 \\u0645\\u0639\\u0645\\u0648\\u0644 (\\u06CC\\u06A9\\u200C\\u067E\\u0646\\u062C\\u0645)</option><option value=\\"quarter\\">\\u0645\\u062E\\u0645\\u0651\\u0633\\u200C\\u06A9\\u0631\\u062F\\u0646 \\u06A9\\u0627\\u0645\\u0644 \\u0645\\u0627\\u0644 (\\u06CC\\u06A9\\u200C\\u0686\\u0647\\u0627\\u0631\\u0645)</option></select></div><label><input id=\\"m_recon_authorized_person\\" type=\\"checkbox\\">';
html = once(html, uiNeedle, uiInsert, 'reconciliation UI controls');
html = once(html,
  "  delayed_payment:[['m_delay_original_khums','مبلغ خمس اولیه',true]],\n  expense_asset:[],",
  "  delayed_payment:[['m_delay_original_khums','مبلغ خمس اولیه',true]],\n  reconciliation:[['m_recon_settled_amount','مبلغ قطعی توافق',true]],\n  expense_asset:[],",
  'required field rules');
html = once(html,
  "var fields=byType[type]||[];\n for(var i=0;i<fields.length;i++)",
  "var fields=byType[type]||[];\n if(type==='reconciliation'){if(!needChecked('m_recon_authorized_person','طرف مجاز مصالحه/دستگردان')||!needChecked('m_recon_agreement_completed','تحقق واقعی مصالحه/دستگردان'))return false;var paidField=document.getElementById('m_recon_paid_current_year_amount');if(paidField&&String(paidField.value||'').trim()!==''&&!need('m_recon_paid_current_year_amount','مبلغ پرداخت‌شده از درآمد سال جدید','nonnegative'))return false;if(paidField&&Number(paidField.value||0)>0){if(!need('m_recon_payment_source','منشأ پرداخت')||!need('m_recon_asset_disposition','وضعیت اصل مال یا بدل آن'))return false;if(!needChecked('m_recon_payment_not_duplicated','تأیید عدم ثبت تکراری'))return false;if(!need('m_recon_quarter_option','روش انتخابی مسئله ۷۲۱'))return false;}}\n for(var i=0;i<fields.length;i++)",
  'required reconciliation validation');
html = once(html, 'نسخه ۲٫۳۸٫۱۸۰', 'نسخه ۲٫۳۸٫۱۸۱', 'in-app release label');
html = once(html, '2026-12-09-sistani-fiscal-ledger-2.38.180', '2026-12-09-sistani-fiscal-ledger-2.38.181', 'Sistani engine version identifier');
fs.writeFileSync(htmlPath, html, 'utf8');
const pkgPath=path.join(root,'package.json');
const pkg=JSON.parse(fs.readFileSync(pkgPath,'utf8'));
if(pkg.version!=='2.38.180')throw new Error('Expected package version 2.38.180 before v2.38.181 patch');
pkg.version='2.38.181';
fs.writeFileSync(pkgPath,JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle']){
 const fp=path.join(root,f);let g=fs.readFileSync(fp,'utf8');
 const old="versionCode 223; versionName '2.38.180'";
 if((g.split(old).length-1)!==1)throw new Error(f+' Android release metadata anchor missing');
 fs.writeFileSync(fp,g.replace(old,"versionCode 224; versionName '2.38.181'"));
}
const validator=path.join(root,'scripts/validate-source.cjs');
let v=fs.readFileSync(validator,'utf8');
v=v.replaceAll("versionCode 223; versionName '2.38.180'","versionCode 224; versionName '2.38.181'")
 .replaceAll("pkg.version, '2.38.180'","pkg.version, '2.38.181'")
 .replaceAll('نسخه ۲٫۳۸٫۱۸۰','نسخه ۲٫۳۸٫۱۸۱')
 .replaceAll('Khoms 2.38.180 source validation: PASS','Khoms 2.38.181 source validation: PASS');
if(!v.includes("versionCode 224; versionName '2.38.181'")||!v.includes("pkg.version, '2.38.181'"))throw new Error('Source validator release metadata was not synchronized');
fs.writeFileSync(validator,v);
const smoke=path.join(root,'.github/scripts/smoke-test-android.sh');
if(fs.existsSync(smoke))fs.writeFileSync(smoke,fs.readFileSync(smoke,'utf8').replaceAll('versionName=2.38.180','versionName=2.38.181'));
const propertyTest=path.join(root,'.github/scripts/test-property-issues-636-637-v2.38.58.cjs');
let pt=fs.readFileSync(propertyTest,'utf8');
pt=pt.replace("issue: '636-637, 652-657', when: 'property_asset'","issue: '636-637, 642-644, 652-667, 671-675'");
pt=pt.replace("issue: '636-637, 642-644, 652-657', related_source: 'https://www.sistani.org/persian/book/26576/6355/', when: 'property_asset'","issue: '636-637, 642-644, 652-667, 671-675'");
if(!pt.includes("issue: '636-637, 642-644, 652-667, 671-675'"))throw new Error('Property issue registry assertion not updated');
fs.writeFileSync(propertyTest,pt);
const productionTest=path.join(root,'.github/scripts/test-sistani-659-675-production.cjs');
let production=fs.readFileSync(productionTest,'utf8');
const oldTenantInput="tenant_675_prepaid:'yes',tenant_675_payment_source:'current_income',tenant_675_remaining_benefit_value:500";
const newTenantInput="tenant_675_prepaid:'yes',tenant_675_payment_source:'current_income',tenant_675_total_rent:1000,tenant_675_total_months:12,tenant_675_remaining_months:6,tenant_675_remaining_benefit_value:500";
if(production.includes(oldTenantInput))production=production.replace(oldTenantInput,newTenantInput);
if(!production.includes(newTenantInput))throw new Error('Issue 675 production regression fixture must include total rent and remaining lease duration');
fs.writeFileSync(productionTest,production);
for(const name of fs.readdirSync(path.join(root,'.github/scripts'))){
 if(!/^test-.*\.cjs$/.test(name))continue;
 const fp=path.join(root,'.github/scripts',name);
 let body=fs.readFileSync(fp,'utf8');
 body=body.replaceAll('2.38.180','2.38.181').replaceAll('2\\.38\\.180','2\\.38\\.181').replaceAll('versionCode 223','versionCode 224').replaceAll('نسخه ۲٫۳۸٫۱۸۰','نسخه ۲٫۳۸٫۱۸۱');
 fs.writeFileSync(fp,body);
}
console.log('Applied v2.38.181 Sistani reconciliation 719-723 and repaired stale property registry regression test.');
