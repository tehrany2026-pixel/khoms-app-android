'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
const anchor=" if(fiscalProfile==='employed'&&a.employment_status==='non_employed'||fiscalProfile==='non_employed'&&a.employment_status==='employed')reasons.push('پاسخ وضعیت شغلی با نوع سال خمسی ثبت‌شده سازگار نیست؛ مسئله ۵۶۴');\n";
if(html.split(anchor).length!==2)throw new Error('Employment consistency anchor mismatch');
html=html.replace(anchor,anchor+" if(fiscalProfile==='multiple_businesses'&&a.employment_status!=='employed')reasons.push('سال چندرشته‌کسبی با وضعیت غیرشاغل سازگار نیست؛ ابتدا وضعیت شغلی و درآمد قابل توجه را دوباره بررسی کنید (مسائل ۵۶۴ تا ۵۶۶).');\n");
fs.writeFileSync(path,html);
console.log('Multiple-business fiscal profile now requires an employed status.');
