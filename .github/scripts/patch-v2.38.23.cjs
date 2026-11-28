const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const file = path.join(root, 'app/src/main/assets/index.html');
let html = fs.readFileSync(file, 'utf8');
const start = html.indexOf('function validateRequiredItemFields(type){');
if (start < 0) throw new Error('Required-field validator not found');
const end = html.indexOf('\nfunction addItem()', start);
if (end < 0) throw new Error('addItem boundary not found');
const replacement = String.raw`function validateRequiredItemFields(type){
 var appRoot=document.getElementById('app'),root=appRoot||document;
 if(root.querySelectorAll){
  root.querySelectorAll('.field-invalid').forEach(function(el){el.classList.remove('field-invalid');if(el.removeAttribute)el.removeAttribute('aria-invalid');});
  root.querySelectorAll('.field-error').forEach(function(el){el.remove();});
 }
 function invalid(el,label,reason){
  if(el){if(el.classList&&el.classList.add)el.classList.add('field-invalid');if(el.setAttribute)el.setAttribute('aria-invalid','true');var wrap=el.closest?el.closest('.field'):null;if(wrap&&document.createElement){var msg=document.createElement('small');msg.className='field-error';msg.style.cssText='display:block;color:#b42318;font-weight:700;margin-top:5px';msg.textContent=reason||('لطفاً «'+label+'» را کامل وارد کنید.');wrap.appendChild(msg);}if(el.focus)el.focus();if(el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'center'});}
  alert(reason||('برای ثبت این مورد، «'+label+'» الزامی است.'));return false;
 }
 function need(id,label,positive){
  var el=document.getElementById(id),v=el?String(el.value==null?'':el.value).trim():'';
  if(!v)return invalid(el,label,'فیلد «'+label+'» خالی است؛ آن را کامل کنید.');
  if(positive===true){var n=Number(v.replace(/,/g,''));if(!Number.isFinite(n)||n<=0)return invalid(el,label,'«'+label+'» باید عددی معتبر و بزرگ‌تر از صفر باشد.');}else if(positive==='nonnegative'){var n0=Number(v.replace(/,/g,''));if(!Number.isFinite(n0)||n0<0)return invalid(el,label,'«'+label+'» باید عددی معتبر و غیرمنفی باشد.');}
  return true;
 }
 var amount=document.getElementById('ia');
 if(appRoot&&!need('ia','مبلغ مورد نظر',true))return false;
 if(type==='income'){
  if(!need('incomeOwnedDate','تاریخ دریافت درآمد'))return false;
  var dateEl=document.getElementById('incomeOwnedDate'),dateText=String(dateEl.value||'').trim();
  if(dateEl.type==='date' && !/^\d{4}-\d{2}-\d{2}$/.test(dateText))return invalid(dateEl,'تاریخ دریافت درآمد','تاریخ دریافت درآمد معتبر نیست.');
  var person=typeof db!=='undefined'&&db.people?db.people.find(function(p){return p.id===state.personId;}):null;
  var yr=person&&person.years?person.years.find(function(y){return y.id===state.yearId;}):null;
  var kind=document.getElementById('incomeKind'),line=document.getElementById('incomeBusinessLine');
  if(yr&&yr.fiscalProfile==='multiple_businesses'&&kind&&kind.value==='business'&&line&&!String(line.value||'').trim())return invalid(line,'نام شغل یا رشته فعالیت','برای سال دارای چند شغل، نام این درآمد را مشخص کنید.');
 }
 var byType={
  debt:[['m_debt_expense','نوع مصرف بدهی',false]],
  property_asset:[['m_property_mode','وضعیت ملک']],capital:[['m_capital_type','نوع سرمایه']],
  share:[['m_share_method','وضعیت سهام']],claim:[['m_claim_method','وضعیت طلب']],
  house_pledge:[['m_pledge_side','سمت شما در پول پیش خانه']],
  family_loan:[['m_family_loan_direction','جهت وام صندوق']],
  purchase_unpaid_khums:[['m_purchase_method','روش خرید']],
  partner_nonpayer:[['m_partner_tax_status','وضعیت خمس سهم شما']],
  agent_unpaid_khums:[['m_agent_authority_status','وضعیت اجازه و نمایندگی']],
  jabr:[['m_jabr_mode','نوع جبران خسارت'],['m_jabr_loss','مبلغ خسارت',true]],
  bank_investment:[['m_bank_principal','اصل سرمایه',true],['m_bank_profit','مبلغ سود','nonnegative']],
  delayed_payment:[['m_delay_original_khums','مبلغ خمس اولیه',true]]
 };
 if(!appRoot&&type==='debt'&&typeof console!=='undefined'&&console.log)console.log('QA_DEBT_FIELDS',JSON.stringify({expense:document.getElementById('m_debt_expense'),amount:document.getElementById('ia'),debtAmount:document.getElementById('m_debt_amount')}));
 var fields=byType[type]||[];
 for(var i=0;i<fields.length;i++)if(!need(fields[i][0],fields[i][1],fields[i][2]||false))return false;
 return true;
}
if(document.addEventListener){
 document.addEventListener('input',function(e){var el=e.target;if(el&&el.classList&&el.classList.contains('field-invalid')){el.classList.remove('field-invalid');el.removeAttribute('aria-invalid');var w=el.closest('.field'),m=w&&w.querySelector('.field-error');if(m)m.remove();}});
 document.addEventListener('change',function(e){var el=e.target;if(el&&el.classList&&el.classList.contains('field-invalid')){el.classList.remove('field-invalid');el.removeAttribute('aria-invalid');var w=el.closest('.field'),m=w&&w.querySelector('.field-error');if(m)m.remove();}});
}
`;
html = html.slice(0,start) + replacement + html.slice(end);
if (!html.includes('.field-invalid')) throw new Error('Validation styling hooks missing');
fs.writeFileSync(file,html);
for (const gradle of ['app/build.gradle','android/app/build.gradle']) {
 const p=path.join(root,gradle);
 if(fs.existsSync(p)){let s=fs.readFileSync(p,'utf8');s=s.replace(/versionCode\s+68\s*;\s*versionName\s+'2\.38\.22'/,"versionCode 69; versionName '2.38.23'");fs.writeFileSync(p,s);}
}
const pkg=path.join(root,'package.json');
if(fs.existsSync(pkg)){const j=JSON.parse(fs.readFileSync(pkg,'utf8'));j.version='2.38.23';fs.writeFileSync(pkg,JSON.stringify(j,null,2)+'\n');}
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator)){let v=fs.readFileSync(validator,'utf8');v=v.replaceAll('versionCode 68','versionCode 69').replaceAll('2.38.22','2.38.23');fs.writeFileSync(validator,v);}
console.log('Khoms 2.38.23 required-field validation patch applied');
