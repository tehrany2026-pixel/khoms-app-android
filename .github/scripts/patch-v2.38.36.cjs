const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const helperOld="  return true;\n }\n var amount=document.getElementById('ia');";
 const helperNew="  return true;\n }\n function needChecked(id,label){var el=document.getElementById(id);if(!el||!el.checked)return invalid(el,label,'برای ثبت این مورد، گزینه «'+label+'» باید تأیید شود.');return true;}\n var amount=document.getElementById('ia');";
 html=replaceOnce(html,helperOld,helperNew,'add explicit required checkbox validation');
 const blockOld=String.raw` var byType={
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
 var fields=byType[type]||[];
 for(var i=0;i<fields.length;i++)if(!need(fields[i][0],fields[i][1],fields[i][2]||false))return false;
 return true;`;
 const blockNew=String.raw` var byType={
    debt:[['m_debt_expense','نوع مصرف بدهی']],
  property_asset:[['m_property_mode','وضعیت ملک']],capital:[['m_capital_type','نوع سرمایه']],
  share:[['m_share_method','وضعیت سهام']],claim:[['m_claim_method','وضعیت طلب']],
  house_pledge:[['m_pledge_side','سمت شما در پول پیش خانه']],
  family_loan:[['m_family_loan_direction','جهت وام صندوق']],
  purchase_unpaid_khums:[['m_purchase_method','روش خرید']],
  partner_nonpayer:[['m_partner_tax_status','وضعیت خمس سهم شما']],
  agent_unpaid_khums:[['m_agent_authority_status','وضعیت اجازه و نمایندگی']],
  jabr:[['m_jabr_mode','نوع جبران خسارت'],['m_jabr_loss','مبلغ خسارت',true]],
  bank_investment:[['m_bank_principal','اصل سرمایه',true],['m_bank_profit','مبلغ سود','nonnegative']],
  delayed_payment:[['m_delay_original_khums','مبلغ خمس اولیه',true]],
  expense_asset:[],
  annual_saving:[],
  'کفن':[['m_kafan_social_status','وضعیت شأن عرفی']]
 };
 var fields=byType[type]||[];
 for(var i=0;i<fields.length;i++)if(!need(fields[i][0],fields[i][1],fields[i][2]||false))return false;
 if(type==='expense_asset'&&!document.getElementById('m_used').checked){if(!needChecked('m_current','خرید با درآمد همین سال')||!needChecked('m_remaining','باقی‌ماندن در پایان سال')||!need('m_expense_asset_year_end_value','قیمت پایان سال مال استفاده‌نشده',true))return false;}
 if(type==='annual_saving'){if(!needChecked('m_frugal','باقی‌ماندن به علت قناعت')||!needChecked('m_remaining','باقی‌ماندن در پایان سال'))return false;}
 if(type==='کفن'&&document.getElementById('m_kafan_social_status').value==='no'){if(!needChecked('m_remaining','باقی‌ماندن کفن در پایان سال')||!need('m_kafan_year_end_value','ارزش کفن در پایان سال',true))return false;}

 return true;`;
 html=replaceOnce(html,blockOld,blockNew,'require all critical inputs before saving items');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 81; versionName '2.38.35'","versionCode 82; versionName '2.38.36'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.35')throw new Error('Unexpected package version '+p.version);p.version='2.38.36';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.35','2.38.36').replaceAll('versionCode 81','versionCode 82');s += String.fromCharCode(10)+"assert(html.includes('needChecked') && html.includes(\"type==='expense_asset'\") && html.includes(\"type==='annual_saving'\") && html.includes(\"type==='کفن'\"), 'New Sistani item types must validate required answers before saving');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.36 required-field validation expanded for all recently added Sistani items');
