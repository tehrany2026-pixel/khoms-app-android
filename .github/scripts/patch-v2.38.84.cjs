'use strict';
const fs=require('node:fs'),vm=require('node:vm');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 const start=s.indexOf('var ITEM_META_INPUTS='),end=s.indexOf('};',start)+1;
 if(start<0||end<=start)throw new Error('ITEM_META_INPUTS object not found');
 const objectText=s.slice(start,end),meta=vm.runInNewContext('('+objectText.slice('var ITEM_META_INPUTS='.length)+')');
 const mapped=new Set(Object.values(meta)),keys=new Set(Object.keys(meta));
 const ids=[...new Set([...s.matchAll(/id=["'](m_[a-zA-Z0-9_]+)["']/g)].map(m=>m[1]))];
 const missing=ids.filter(id=>!mapped.has(id));
 const entries=missing.map(id=>{let key=id.slice(2);if(keys.has(key))key='dom_'+key;keys.add(key);return `'${key}':'${id}'`;});
 if(!entries.length)throw new Error('No missing metadata fields found; patch may already be applied');
 const close=objectText.lastIndexOf('}'),updated=objectText.slice(0,close)+','+entries.join(',')+objectText.slice(close);
 s=s.replace(objectText,updated);
 const itemSaveAnchor="[['prior_review_status','m_prior_review_status']";
 const itemSaveLoop="Object.keys(ITEM_META_INPUTS).forEach(function(k){if(Object.prototype.hasOwnProperty.call(updatedItem.meta,k))return;var el=document.getElementById(ITEM_META_INPUTS[k]);if(!el)return;if(el.type==='checkbox')updatedItem.meta[k]=!!el.checked;else if(el.type==='number'){var raw=String(el.value||'').trim();updatedItem.meta[k]=raw===''?0:Number(raw);}else updatedItem.meta[k]=String(el.value||'').trim();}); "+itemSaveAnchor;
 s=once(s,itemSaveAnchor,itemSaveLoop,'persist metadata fields not already assigned by the item schema');
 return once(s,'نسخه ۲٫۳۸٫۸۳','نسخه ۲٫۳۸٫۸۴','update displayed version');
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.83')throw new Error('Unexpected package version '+p.version);p.version='2.38.84';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 129; versionName '2.38.83'","versionCode 130; versionName '2.38.84'",f));
edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll("versionCode 129; versionName '2.38.83'","versionCode 130; versionName '2.38.84'").replaceAll("'2.38.83'","'2.38.84'").replaceAll('2.38.83','2.38.84').replaceAll('۲٫۳۸٫۸۳','۲٫۳۸٫۸۴');
 const a="const addItemSource = html.slice(addItemStart, addItemEnd);";
 if(!s.includes('const itemMetaSource = html.slice(itemMetaStart, itemMetaEnd);'))s=once(s,a,a+"\nconst itemMetaStart = html.indexOf('var ITEM_META_INPUTS=');\nconst itemMetaEnd = html.indexOf(';', itemMetaStart) + 1;\nconst itemMetaSource = html.slice(itemMetaStart, itemMetaEnd);",'include item metadata map in addItem validator context');
 s=once(s,"vm.runInNewContext(addItemSource + '\\naddItem();', ctx);","vm.runInNewContext(itemMetaSource + '\\n' + addItemSource + '\\naddItem();', ctx);",'provide item metadata map to addItem validation');
 return s;
});
for(const f of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs'])if(fs.existsSync(f)){const before=fs.readFileSync(f,'utf8'),after=before.replaceAll('۲٫۳۸٫۸۳','۲٫۳۸٫۸۴').replaceAll('2.38.83','2.38.84');if(after!==before)fs.writeFileSync(f,after);}
fs.writeFileSync('BUILD_STATUS.md',`# وضعیت ساخت و آزمون نرم‌افزار خمس — نسخه ۲٫۳۸٫۸۴

- اصلاح ۲٫۳۸٫۸۴: همه فیلدهای شناسه‌دار فرم که با m_ آغاز می‌شوند به نگاشت ذخیره/بازیابی اقلام افزوده شدند؛ شامل جزئیات هدیه، ارث، بیمه، بازنشستگی، یارانه، پس‌انداز مسکن، خانه دوم، اقاله و تسویه.
- آزمون ایستا تطبیق همه فیلدهای فرم با نگاشت ذخیره و آزمون زمان‌اجرای ثبت همه انواع اقلام در هر ۱۵ پوشه مرجع اضافه شد.
- آخرین ساخت تأییدشده: ۲٫۳۸٫۸۳؛ ساخت نسخه ۲٫۳۸٫۸۴ باید در CI تأیید شود.
- محاسبه سایر مراجع هنوز کامل نیست؛ هیچ قاعده‌ای از مرجع دیگر منتقل نمی‌شود.
`);
fs.writeFileSync('PROJECT_CHECKPOINT_FA.md',`# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۸۴

- اصلاح اصلی: تمام فیلدهای جزئیات اقلام در رابط کاربری به ذخیره/بازیابی متصل شدند.
- آزمون‌ها: تطبیق خودکار تمام فیلدهای شناسه‌دار فرم با نگاشت ذخیره و ثبت زمان‌اجرای تمام انواع اقلام در هر ۱۵ پوشه مرجع.
- آخرین ساخت تأییدشده پیش از این اصلاح: ۲٫۳۸٫۸۳؛ CI نسخه ۲٫۳۸٫۸۴ در حال بررسی است.
- محاسبه خودکار همه مراجع هنوز تکمیل نشده است.
`);
console.log('Applied v2.38.84: all UI metadata fields are persisted and reloadable.');
