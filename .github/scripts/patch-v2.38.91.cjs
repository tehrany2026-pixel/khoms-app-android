'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
const anchor='function saveFiscalFoundationReview(){';
if(html.split(anchor).length!==2)throw new Error('Foundation review function anchor mismatch');
const helper=`function khomsFiscalFoundationReviewReasons(a, fiscalProfile){
 var reasons=[];
 if(a.owner_capacity!=='adult')reasons.push('وضعیت مالکیت مال نابالغ یا شخص فاقد اهلیت؛ مسائل ۵۶۰ تا ۵۶۲');
 if(a.employment_status==='unclear')reasons.push('تشخیص شاغل بودن روشن نیست؛ مسئله ۵۶۴');
 if(fiscalProfile==='employed'&&a.employment_status==='non_employed'||fiscalProfile==='non_employed'&&a.employment_status==='employed')reasons.push('پاسخ وضعیت شغلی با نوع سال خمسی ثبت‌شده سازگار نیست؛ مسئله ۵۶۴');
 if(fiscalProfile==='multiple_businesses'&&a.multiple_businesses==='no')reasons.push('نوع سال چندشغلی با پاسخ این بررسی ناسازگار است؛ مسائل ۵۶۵ تا ۵۶۶');
 if(fiscalProfile!=='multiple_businesses'&&a.multiple_businesses==='yes')reasons.push('چندشغلی بودن با نوع سال ثبت‌شده تطبیق ندارد؛ مسائل ۵۶۵ تا ۵۶۶');
 ['seasonal_income','multiple_businesses','investment_or_rent','job_ended_midyear','fiscal_year_changed','doubt_year_arrival','deceased_before_year_end','early_payment','zakat_overlap'].forEach(function(k){
  if(a[k]==='no')return;
  // These cases are already resolved by the selected fiscal profile and the dedicated income-ledger paths.
  if(k==='multiple_businesses'&&a[k]==='yes'&&fiscalProfile==='multiple_businesses')return;
  if(k==='seasonal_income'&&a[k]==='yes'&&a.employment_status==='employed'&&(fiscalProfile==='employed'||fiscalProfile==='multiple_businesses'))return;
  if(k==='investment_or_rent'&&a[k]==='yes'&&((a.employment_status==='employed'&&(fiscalProfile==='employed'||fiscalProfile==='multiple_businesses'))||(a.employment_status==='non_employed'&&fiscalProfile==='non_employed')))return;
  // Under issue 580, a non-negligent person who doubts the year has arrived may presume it has not yet elapsed.
  if(k==='doubt_year_arrival'&&a[k]==='yes'&&a.doubt_culpability==='no')return;
  var labels={seasonal_income:'درآمد فصلی؛ مسئله ۵۶۷',multiple_businesses:'چند رشته کسب؛ مسائل ۵۶۵ تا ۵۶۶',investment_or_rent:'درآمد اجاره/مضاربه/سرمایه‌گذاری؛ مسئله ۵۶۸',job_ended_midyear:'ترک شغل یا بازنشستگی میان‌سال؛ مسئله ۵۷۶',fiscal_year_changed:'تغییر سال خمسی؛ مسائل ۵۷۸ تا ۵۷۹',doubt_year_arrival:'شک در رسیدن سال خمسی؛ مسئله ۵۸۰',deceased_before_year_end:'فوت صاحب درآمد؛ مسئله ۵۸۱',early_payment:'پرداخت پیش از پایان سال؛ مسئله ۵۸۲',zakat_overlap:'هم‌زمانی خمس و زکات؛ مسئله ۵۸۳'};
  reasons.push(labels[k]+' ('+a[k]+')');
 });
 if(a.doubt_year_arrival==='yes'&&a.doubt_culpability!=='no')reasons.push('وضعیت کوتاهی در شک به سررسید روشن نیست؛ مسئله ۵۸۰');
 return reasons;
}
`;
html=html.replace(anchor,helper+anchor);
const start=html.indexOf(' a.complete=true;a.reviewReasons=[];');
const endToken='a.reviewRequired=a.reviewReasons.length>0;';
const end=html.indexOf(endToken,start);
if(start<0||end<0)throw new Error('Foundation review decision block not found');
html=html.slice(0,start)+' a.complete=true;a.reviewReasons=khomsFiscalFoundationReviewReasons(a,y.fiscalProfile);a.reviewRequired=a.reviewReasons.length>0;'+html.slice(end+endToken.length);
fs.writeFileSync(path,html);
console.log('Foundation audit now avoids duplicate review blocks when covered by the Sistani ledger, and applies issue 580 non-negligence rule.');
