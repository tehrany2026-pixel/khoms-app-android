'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
function once(oldText,newText,label){const n=html.split(oldText).length-1;if(n!==1)throw new Error(label+' anchor count '+n);html=html.replace(oldText,newText);}
once(" var date=prompt('تاریخ پرداخت:',localDateString(new Date()));if(date===null||!date.trim())return alert('تاریخ پرداخت الزامی است.');\n var recipient=prompt('نام شخص یا دفتر دریافت‌کننده:','');",
" var date=prompt('تاریخ پرداخت:',localDateString(new Date()));if(date===null||!date.trim())return alert('تاریخ پرداخت الزامی است.');\n var payer=p.name||'';if(y.fiscalFoundationAudit&&y.fiscalFoundationAudit.paymentResponsibility==='guardian'){payer=prompt('نام سرپرست شرعی/قانونی پرداخت‌کننده:','');if(payer===null||!payer.trim())return alert('نام سرپرست پرداخت‌کننده الزامی است.');}\n var recipient=prompt('نام شخص یا دفتر دریافت‌کننده:','');",
'installment payer prompt');
once("type:'payment',amount:a,date:date.trim(),payer:p.name||'',recipient:recipient.trim(),method:method.trim()",
"type:'payment',amount:a,date:date.trim(),payer:payer,recipient:recipient.trim(),method:method.trim()",
'installment payer field');
once("var date=prompt('تاریخ پرداخت:',localDateString(new Date()));if(date===null||!date.trim())return;var recipient=prompt('نام شخص یا دفتر دریافت‌کننده:','');",
"var date=prompt('تاریخ پرداخت:',localDateString(new Date()));if(date===null||!date.trim())return;var payer=p.name||'';if(y.fiscalFoundationAudit&&y.fiscalFoundationAudit.paymentResponsibility==='guardian'){payer=prompt('نام سرپرست شرعی/قانونی پرداخت‌کننده:','');if(payer===null||!payer.trim())return alert('نام سرپرست پرداخت‌کننده الزامی است.');}var recipient=prompt('نام شخص یا دفتر دریافت‌کننده:','');",
'cash payer prompt');
once("type:'payment',amount:amount,date:date.trim(),payer:p.name||'',recipient:recipient.trim(),method:method.trim(),tracking:tracking.trim(),note:note.trim(),signaturePayer:''",
"type:'payment',amount:amount,date:date.trim(),payer:payer,recipient:recipient.trim(),method:method.trim(),tracking:tracking.trim(),note:note.trim(),signaturePayer:''",
'cash payer field');
fs.writeFileSync(path,html);
console.log('Guardian identity is now recorded as the payer on cash and installment receipts.');
