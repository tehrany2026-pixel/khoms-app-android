const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.53'","version: '2026-11-29-sistani-fiscal-ledger-2.38.54'",'update rule pack version');
 const start=html.indexOf("    share: { title:");
 const end=html.indexOf("    house_pledge: {",start);
 if(start<0||end<=start)throw new Error('share rule boundaries missing');
 let rule=html.slice(start,end);
 const count=(rule.match(/m\.trade_intent/g)||[]).length;
 if(count!==2)throw new Error('expected 2 share-specific trade intent reads, found '+count);
 rule=rule.replaceAll('m.trade_intent','m.share_trade_intent');
 html=html.slice(0,start)+rule+html.slice(end);
 html=replaceOnce(html,"'share_profit_cash_value':'m_share_profit_cash_value'","'share_profit_cash_value':'m_share_profit_cash_value','share_trade_intent':'m_share_trade'",'persist share-specific trade intention');
 html=replaceOnce(html,"'trade_intent':'m_share_trade',",'', 'remove obsolete duplicate generic trade-intent mapping');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){
 const p=path.join(root,gradle);
 if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 99; versionName '2.38.53'","versionCode 100; versionName '2.38.54'",'bump Android version'));
}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.53')throw new Error('Unexpected package version '+p.version);p.version='2.38.54';return JSON.stringify(p,null,2)+'\n';});
edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll("versionCode 99; versionName '2.38.53'","versionCode 100; versionName '2.38.54'").replaceAll("'2.38.53'","'2.38.54'");
 s=s.replace('Khoms 2.38.53 source validation: PASS','Khoms 2.38.54 source validation: PASS');
 const anchor="assert(html.includes('AndroidKhoms.printHtml'), 'Receipt printing must use the native Android print bridge when available');";
 const test="assert(html.includes(\"'share_trade_intent':'m_share_trade'\"), 'Share trade intention must be persisted independently from generic trade-asset intention');\nassert(!html.includes(\"'trade_intent':'m_share_trade'\"), 'Obsolete duplicate generic trade-intent mapping must be removed');\nassert(html.includes('m.share_trade_intent'), 'Share rule must use the share-specific trade intention');";
 return replaceOnce(s,anchor,anchor+'\n'+test,'add share trade intention validation');
});
for(const file of ['README_FA.md','desktop/README_FA.md']){
 const p=path.join(root,file);
 if(fs.existsSync(p)){const before=fs.readFileSync(p,'utf8'),tick=String.fromCharCode(96);const after=before.replaceAll('2.38.53','2.38.54').replaceAll('۲٫۳۸٫۵۳','۲٫۳۸٫۵۴').replace('شماره ساخت اندروید: '+tick+'99'+tick,'شماره ساخت اندروید: '+tick+'100'+tick);if(after!==before)fs.writeFileSync(p,after);}
}
console.log('Khoms 2.38.54 fixes independent persistence of share trade intention (issues 679-683).');
