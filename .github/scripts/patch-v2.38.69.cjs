const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function once(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=once(html,"var method=m.gold_fx_method||'',converted=m.gold_fx_valid_conversion||'',prior=m.gold_fx_method2_prior_year||'',inflation=m.gold_fx_inflation_only||'';\n        if(inflation", "var method=m.gold_fx_method||'',converted=m.gold_fx_valid_conversion||'',prior=m.gold_fx_method2_prior_year||'',inflation=m.gold_fx_inflation_only||'';\n        if(m.gold_fx_business_capital!=='yes')return {status:'review',reason:'این حکم فقط درباره سرمایه کسب است؛ ابتدا مشخص کنید مال جزء سرمایه کسب‌وکار است.'};\n        if(inflation",'require actual business capital for issue 669');
 html=html.replaceAll('2026-11-29-sistani-fiscal-ledger-2.38.68','2026-11-29-sistani-fiscal-ledger-2.38.69');
 return html;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.68')throw new Error('Unexpected package version '+p.version);p.version='2.38.69';return JSON.stringify(p,null,2)+'\n';});
for(const file of ['app/build.gradle','android/app/build.gradle'])edit(file,s=>once(s,"versionCode 114; versionName '2.38.68'","versionCode 115; versionName '2.38.69'",'bump Android version'));
for(const file of ['README_FA.md','desktop/README_FA.md']){const p=path.join(root,file);if(fs.existsSync(p)){const before=fs.readFileSync(p,'utf8'),after=before.replaceAll('2.38.68','2.38.69').replaceAll('۲٫۳۸٫۶۸','۲٫۳۸٫۶۹');if(after!==before)fs.writeFileSync(p,after);}}
edit('BUILD_STATUS.md',s=>{let out=s.replaceAll('2.38.68','2.38.69').replace('شماره ساخت اندروید: 114','شماره ساخت اندروید: 115');if(!out.includes('تفکیک سرمایه طلا از وجه نقد'))out+='\n- نسخه 2.38.69: در روش وزن/تعداد فروشنده طلا و ارز، سرمایه واقعی طلا/ارز از وجه نقدی که در کسب به طلا/ارز تبدیل می‌شود تفکیک شد؛ روش غیر فروشنده نیز فقط برای سرمایه کسب فعال است.\n';return out;});
edit('scripts/validate-source.cjs',s=>s.replaceAll("versionCode 114; versionName '2.38.68'","versionCode 115; versionName '2.38.69'").replaceAll('2.38.68','2.38.69'));
edit('.github/scripts/test-gold-fx-668-669-v2.38.68.cjs',s=>{
 s=once(s,"m={...m,gold_fx_quantity_change:5,gold_fx_extra_quantity_value:500};r=d('gold_fx_trade',m);","m={...m,gold_fx_cash_converted:'no',gold_fx_quantity_change:5,gold_fx_extra_quantity_value:500};r=d('gold_fx_trade',m);",'test actual gold capital not requiring cash conversion');
 s=once(s,"m={...m,gold_fx_cash_converted:'no'};assert.equal(d('gold_fx_trade',m).status,'review');","m={...m,gold_fx_capital_source:'cash',gold_fx_cash_converted:'no'};assert.equal(d('gold_fx_trade',m).status,'review');",'test cash capital must convert to gold or currency');
 s=once(s,"m={gold_fx_method:'quantity',gold_fx_asset_type:'currency',gold_fx_inflation_only:'no',gold_fx_valid_conversion:'yes'","m={gold_fx_method:'quantity',gold_fx_asset_type:'currency',gold_fx_business_capital:'yes',gold_fx_inflation_only:'no',gold_fx_valid_conversion:'yes'",'test business capital on issue 669');
 s=once(s,"m={gold_fx_method:'cash_value',gold_fx_inflation_only:'no',gold_fx_net_local_gain:100};","m={gold_fx_method:'cash_value',gold_fx_business_capital:'yes',gold_fx_inflation_only:'no',gold_fx_net_local_gain:100};",'test method one business capital');
 s=once(s,"m={gold_fx_method:'quantity',gold_fx_inflation_only:'no',gold_fx_valid_conversion:'yes',gold_fx_method2_prior_year:'yes'};assert.equal(d('gold_fx_business',m).status,'review');","m={gold_fx_method:'quantity',gold_fx_business_capital:'yes',gold_fx_inflation_only:'no',gold_fx_valid_conversion:'yes',gold_fx_method2_prior_year:'yes'};assert.equal(d('gold_fx_business',m).status,'review');\nassert.equal(d('gold_fx_business',{gold_fx_method:'cash_value',gold_fx_inflation_only:'no',gold_fx_net_local_gain:100}).status,'review');",'test issue 669 requires business capital');
 return s;
});
console.log('Khoms 2.38.69 corrects gold/currency capital-source conditions.');
