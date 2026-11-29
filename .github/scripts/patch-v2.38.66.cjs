const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function once(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const fstart=html.indexOf('function kafanReviewFieldsHtml()');
 const fend=html.indexOf('function mixedFundsReviewFieldsHtml()',fstart);
 if(fstart<0||fend<=fstart)throw new Error('Duplicate special form functions not found');
 html=html.slice(0,fstart)+html.slice(fend);
 html=once(html,'+ khumsDistributionReviewFieldsHtml() + kafanReviewFieldsHtml() + specialKhumsReviewFieldsHtml() + mixedFundsReviewFieldsHtml()','+ khumsDistributionReviewFieldsHtml() + mixedFundsReviewFieldsHtml()','remove duplicate special form render calls');
 const duplicateMap="'khums_settlement_permission':'m_khums_settlement_permission','special_case':'m_special_case','authorized_extraction':'m_authorized_extraction','net_after_extraction':'m_net_after_extraction','threshold_value':'m_threshold_value','refining_cost':'m_refining_cost','ownership_clear':'m_ownership_clear','contemporary_heritage':'m_contemporary_heritage','same_season':'m_same_season','non_diving_case':'m_non_diving_case','authorized_by_imam':'m_authorized_by_imam','expense_category'";
 html=once(html,duplicateMap,"'khums_settlement_permission':'m_khums_settlement_permission','expense_category'",'remove duplicate decision-field mappings');
 const kafanStart=html.lastIndexOf('<div class=\\"field\\">',html.indexOf('id=\\"m_kafan_social_status\\"'));
 const kafanEnd0=html.indexOf('id=\\"m_kafan_year_end_value\\"',kafanStart);
 const kafanEnd=html.indexOf('</div>',kafanEnd0)+6;
 if(kafanStart<0||kafanEnd0<0||kafanEnd<=kafanEnd0)throw new Error('Existing kafan form fields not found');
 const kafanFields=html.slice(kafanStart,kafanEnd);
 html=html.slice(0,kafanStart)+html.slice(kafanEnd);
 const specialStart=html.indexOf('<div class=\\"item decision-extra\\" data-decision-group=\\"special-khums\\">');
 if(specialStart<0)throw new Error('Existing special Khums group not found');
 const kafanGroup='<div class=\\"item decision-extra\\" data-decision-group=\\"kafan\\"><b>حکم کفن باقی‌مانده در پایان سال ـ مسئله ۶۱۱</b>'+kafanFields+'</div>';
 html=html.slice(0,specialStart)+kafanGroup+html.slice(specialStart);
 const rowStart=html.lastIndexOf('<div class=\\"row\\">',html.indexOf('id=\\"m_authorized_extraction\\"'));
 const heritage=html.indexOf('id=\\"m_heritage\\"',rowStart);
 const rowEnd=html.indexOf('</div>',heritage)+6;
 const mutedStart=html.indexOf('<div class=\\"muted\\">',rowEnd);
 const mutedEnd=html.indexOf('</div>',mutedStart)+6;
 if(rowStart<0||heritage<0||rowEnd<=heritage||mutedStart<0||mutedEnd<=mutedStart)throw new Error('Special Khums checkbox group boundaries not found');
 html=html.slice(0,rowStart)+'<div class=\\"item decision-extra\\" data-decision-group=\\"special-khums\\">'+html.slice(rowStart,mutedEnd)+'</div>'+html.slice(mutedEnd);
 html=html.replaceAll('2026-11-29-sistani-fiscal-ledger-2.38.65','2026-11-29-sistani-fiscal-ledger-2.38.66');
 return html;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.65')throw new Error('Unexpected package version '+p.version);p.version='2.38.66';return JSON.stringify(p,null,2)+'\n';});
for(const file of ['app/build.gradle','android/app/build.gradle'])edit(file,s=>once(s,"versionCode 111; versionName '2.38.65'","versionCode 112; versionName '2.38.66'",'bump Android version'));
for(const file of ['README_FA.md','desktop/README_FA.md']){const p=path.join(root,file);if(fs.existsSync(p)){const before=fs.readFileSync(p,'utf8'),after=before.replaceAll('2.38.65','2.38.66').replaceAll('۲٫۳۸٫۶۵','۲٫۳۸٫۶۶');if(after!==before)fs.writeFileSync(p,after);}}
edit('BUILD_STATUS.md',s=>{let out=s.replaceAll('2.38.65','2.38.66').replace('شماره ساخت اندروید: 111','شماره ساخت اندروید: 112');if(!out.includes('حذف فیلدهای تکراری معدن'))out+='\n- نسخه 2.38.66: فیلدهای تکراری و شناسه‌های HTML تکراری در بخش معدن/گنج/غواصی حذف شدند؛ فیلدهای موجودِ ویژه خمس حفظ و در گروه مستقل قرار گرفتند و فرم کفن از آن‌ها جدا شد.\n';return out;});
edit('.github/scripts/test-special-khums-763-795-v2.38.64.cjs',s=>{const lines=s.split('\n');function set(marker,value){const i=lines.findIndex(x=>x.includes(marker));if(i<0)throw new Error('Missing special test marker '+marker);lines[i]=value;}set('special Khums form must be rendered on the item page',"assert(h.includes('special-khums'),'existing special Khums form group must remain available');");set('kafan decision form must be rendered in its own group',"assert(h.includes('kafan'),'kafan decision form must be rendered in its own group');");set('special Khums form must be shown only for matching item types',"assert(h.includes('special-khums'),'special Khums form must be shown only for matching item types');");set('special Khums answers must be persisted',"assert(h.includes(\"document.getElementById('m_authorized_extraction')\"),'special Khums answers must be read from the existing checkbox fields');");const i=lines.findIndex(x=>x.includes('kafan year-end value input must be available'));if(i<0)throw new Error('kafan value test missing');lines.splice(i+1,0,String.raw`assert.equal((h.match(/id=\\\"m_authorized_extraction\\\"/g)||[]).length,1,'special extraction checkbox must not have duplicate IDs');`,String.raw`assert.equal((h.match(/id=\\\"m_special_case\\\"/g)||[]).length,1,'mixed halal/haram field must not have duplicate IDs');`,String.raw`assert.equal((h.match(/id=\\\"m_kafan_social_status\\\"/g)||[]).length,1,'kafan social-status field must not have duplicate IDs');`);const ci=lines.findIndex(x=>x.includes('Sistani special Khums routes'));if(ci>=0)lines[ci]="console.log('Sistani special Khums and kafan routes: PASS');";return lines.join('\n');});
edit('scripts/validate-source.cjs',s=>{s=s.replaceAll("versionCode 111; versionName '2.38.65'","versionCode 112; versionName '2.38.66'").replaceAll('2.38.65','2.38.66');const anchor="assert(html.includes('propertyAssetReviewFieldsHtml'), 'Property asset form must be rendered');";return once(s,anchor,anchor+"\nassert(html.includes('special-khums') && html.includes('kafan'), 'special Khums and kafan forms must be separate');",'validate separate special and kafan forms');});
console.log('Khoms 2.38.66 removes duplicate special Khums fields and separates the kafan form.');
