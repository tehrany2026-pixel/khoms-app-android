'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
function once(oldText,newText,label){const n=html.split(oldText).length-1;if(n!==1)throw new Error(label+' anchor count '+n);html=html.replace(oldText,newText);}
once("  ['owner_capacity','وضعیت صاحب مال'],\n","  ['owner_capacity','وضعیت صاحب مال (بالغ، نابالغ، مجنون یا ناتوان در اداره مال)'],\n  ['guardian_authority','آیا سرپرست دارای اختیار شرعی و قانونی برای اداره مال صاحب مال مشخص است؟'],\n  ['owner_follows_selected_marja','آیا صاحب مال از همین مرجع انتخاب‌شده پیروی می‌کند؟'],\n",'owner capacity fields');
once("f[0]==='owner_capacity'?[['adult','صاحب مال بالغ و دارای اهلیت'],['minor','صاحب مال نابالغ'],['restricted','محجور/فاقد اهلیت یا وضعیت نامعلوم']]:f[0]==='employment_status'",
"f[0]==='owner_capacity'?[['adult','صاحب مال بالغ و دارای اهلیت'],['minor','صاحب مال نابالغ'],['insane','صاحب مال مجنون یا فاقد عقل'],['safih','صاحب مال ناتوان در اداره مستقل اموال (سفیه)'],['restricted','وضعیت نامعلوم یا فاقد اهلیت']]:f[0]==='guardian_authority'?[['not_applicable','صاحب مال بالغ است'],['yes','بله، سرپرست دارای اختیار مشخص است'],['no','خیر'],['unsure','مطمئن نیستم']]:f[0]==='owner_follows_selected_marja'?[['not_applicable','برای این وضعیت لازم نیست'],['yes','بله'],['no','خیر، مرجع دیگری دارد'],['unsure','مطمئن نیستم']]:f[0]==='employment_status'",
'owner/guardian options');
once("(a[f[0]]===x[0]||(f[0]==='job_return_intent'&&a.job_ended_midyear!=='yes'&&x[0]==='not_applicable')||(f[0]==='lunar_calendar_verified'&&y.calendar!=='قمری'&&x[0]==='not_applicable')?'selected':'')",
"(a[f[0]]===x[0]||(f[0]==='job_return_intent'&&a.job_ended_midyear!=='yes'&&x[0]==='not_applicable')||(f[0]==='lunar_calendar_verified'&&y.calendar!=='قمری'&&x[0]==='not_applicable')||(f[0]==='guardian_authority'&&a.owner_capacity==='adult'&&x[0]==='not_applicable')||(f[0]==='owner_follows_selected_marja'&&['adult','insane'].includes(a.owner_capacity)&&x[0]==='not_applicable')?'selected':'')",
'owner/guardian default selections');
once("}).join('')+'<p class=\"muted\">طبق مسئله ۵۷۶",
"}).join('')+(a.paymentExplanation?'<p class=\"muted\">'+esc(a.paymentExplanation)+'</p>':'')+'<p class=\"muted\">طبق مسئله ۵۷۶",
'guardian explanation display');
once(" if(a.owner_capacity!=='adult')reasons.push('وضعیت مالکیت مال نابالغ یا شخص فاقد اهلیت؛ مسائل ۵۶۰ تا ۵۶۲');",
" if(!['adult','minor','insane','safih'].includes(a.owner_capacity))reasons.push('وضعیت صاحب مال روشن نیست؛ مسائل ۵۶۰ تا ۵۶۲');\n else if(a.owner_capacity!=='adult'){\n  if(a.guardian_authority!=='yes')reasons.push('اختیار سرپرست شرعی برای پرداخت خمس از مال صاحب مال احراز نشده است؛ مسائل ۵۶۰ و ۵۶۲');\n  if(['minor','safih'].includes(a.owner_capacity)&&a.owner_follows_selected_marja!=='yes')reasons.push('برای نابالغ ممیز یا سفیه، تطبیق مرجع صاحب مال با مرجع انتخاب‌شده احراز نشده؛ استثنای مسائل ۵۶۱ و ۵۶۲ نیازمند بررسی است.');\n }",
'guardian responsibility gate');
once("var keys=['owner_capacity','employment_status'","var keys=['owner_capacity','guardian_authority','owner_follows_selected_marja','employment_status'",'guardian persistence keys');
once("if(keys[i]==='job_return_intent'&&a.job_ended_midyear==='no'){a[keys[i]]='not_applicable';continue;}if(keys[i]==='lunar_calendar_verified'&&y.calendar!=='قمری')",
"if(keys[i]==='guardian_authority'&&a.owner_capacity==='adult'){a[keys[i]]='not_applicable';continue;}if(keys[i]==='owner_follows_selected_marja'&&['adult','insane'].includes(a.owner_capacity)){a[keys[i]]='not_applicable';continue;}if(keys[i]==='job_return_intent'&&a.job_ended_midyear==='no'){a[keys[i]]='not_applicable';continue;}if(keys[i]==='lunar_calendar_verified'&&y.calendar!=='قمری')",
'guardian automatic non-applicable fields');
once("a.note=String((document.getElementById('ffa_note')||{}).value||'').trim(); a.complete=true;a.reviewReasons=khomsFiscalFoundationReviewReasons(a,y.fiscalProfile,y.calendar);a.reviewRequired=a.reviewReasons.length>0;a.completedAt=new Date().toISOString();a.ruleRange='560-583';",
"a.note=String((document.getElementById('ffa_note')||{}).value||'').trim(); a.complete=true;a.reviewReasons=khomsFiscalFoundationReviewReasons(a,y.fiscalProfile,y.calendar);a.reviewRequired=a.reviewReasons.length>0;a.paymentResponsibility='owner';a.paymentExplanation='';if(!a.reviewRequired&&a.owner_capacity!=='adult'){a.paymentResponsibility='guardian';if(a.owner_capacity==='minor')a.paymentExplanation='طبق مسائل ۵۶۰ و ۵۶۱، سرپرست شرعی باید خمس مال صاحب نابالغ را از مال خود او بپردازد؛ اگر نپردازد، پس از بلوغ خود او مکلف به پرداخت است.';else if(a.owner_capacity==='insane')a.paymentExplanation='طبق مسئله ۵۶۰، سرپرست شرعی باید خمس مال صاحب مجنون را از مال او بپردازد؛ اگر نپردازد، پس از هوشیاری و سلامت، خود او مکلف به پرداخت است.';else if(a.owner_capacity==='safih')a.paymentExplanation='طبق مسئله ۵۶۲، سرپرست شرعی باید خمس مال صاحب محجور را از مال او بپردازد؛ این مسیر فقط با تطبیق مرجع صاحب مال با مرجع انتخاب‌شده معتبر است.';}a.completedAt=new Date().toISOString();a.ruleRange='560-583';",
'guardian payment responsibility audit');
once("    else if(foundationAudit.reviewRequired){unresolvedReviews.push({itemId:'',type:'fiscal_foundation_560_583',reason:foundationAudit.reviewReasons.join('؛ ')});warnings.push('در بررسی وضعیت سال خمسی موارد ویژه ثبت شده است و باید پیش از پرداخت توسط کارشناس/دفتر مرجع بررسی شود: '+foundationAudit.reviewReasons.join('؛ '));}\n",
"    else if(foundationAudit.reviewRequired){unresolvedReviews.push({itemId:'',type:'fiscal_foundation_560_583',reason:foundationAudit.reviewReasons.join('؛ ')});warnings.push('در بررسی وضعیت سال خمسی موارد ویژه ثبت شده است و باید پیش از پرداخت توسط کارشناس/دفتر مرجع بررسی شود: '+foundationAudit.reviewReasons.join('؛ '));}\n    if(foundationAudit&&foundationAudit.paymentExplanation)warnings.push(foundationAudit.paymentExplanation);\n",
'guardian payment warning');
once("version: '2026-12-07-sistani-fiscal-ledger-2.38.102'","version: '2026-12-07-sistani-fiscal-ledger-2.38.103'",'Sistani rule version');
fs.writeFileSync(path,html);
const gaps='AUDIT_GAPS_FA.md';
if(fs.existsSync(gaps)){
 let g=fs.readFileSync(gaps,'utf8');
 const old='| 560–562 | خمس مال نابالغ، مجنون و سفیه و نقش ولی | استخراج دقیق فروعات و فرم اختصاصی مالک/ولی؛ فعلاً ارجاع انسانی |';
 const next='| 560–562 | خمس مال نابالغ، مجنون و سفیه و نقش ولی | مسیر سرپرست برای مرجع سیستانی با تأیید اختیار و تطبیق مرجع پیاده‌سازی شد؛ موارد اختلاف/ابهام همچنان ارجاع می‌شوند |';
 if(g.includes(old))g=g.replace(old,next);
 fs.writeFileSync(gaps,g);
}
console.log('Sistani issues 560–562: guardian payment path added for minor, insane and legally restricted owner; other-marja exceptions remain safely routed to review.');
