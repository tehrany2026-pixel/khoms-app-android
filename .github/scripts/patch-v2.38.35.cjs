const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const selectOld=String.raw`<option value=\"expense\">هزینه‌های زندگی</option><option value=\"business_expense\">هزینه‌های کار و کسب</option>`;
 const selectNew=String.raw`<option value=\"expense\">هزینه‌های زندگی</option><option value=\"expense_asset\">مال خریداری‌شده با درآمد بین سال و استفاده‌نشده</option><option value=\"annual_saving\">مال باقی‌مانده به علت قناعت و صرفه‌جویی</option><option value=\"کفن\">کفن</option><option value=\"business_expense\">هزینه‌های کار و کسب</option>`;
 html=replaceOnce(html,selectOld,selectNew,'expose the verified issue 604, 606 and 611 item types in the form');
 const groupsOld="expense: ['expense-qualification'], business_expense: ['expense-qualification'],";
 const groupsNew="expense: ['expense-qualification'], business_expense: ['expense-qualification'], expense_asset: ['expense-qualification'], 'کفن': ['special-khums'],";
 html=replaceOnce(html,groupsOld,groupsNew,'show issue-specific input groups for unused goods and kafan');
 const namesOld="expense: 'هزینه‌های زندگی', business_expense: 'هزینه کسب‌وکار',";
 const namesNew="expense: 'هزینه‌های زندگی', expense_asset: 'مال خریداری‌شده و استفاده‌نشده', annual_saving: 'مال باقی‌مانده به علت قناعت', 'کفن': 'کفن', business_expense: 'هزینه کسب‌وکار',";
 html=replaceOnce(html,namesOld,namesNew,'label the newly exposed khums item types');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 80; versionName '2.38.34'","versionCode 81; versionName '2.38.35'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.34')throw new Error('Unexpected package version '+p.version);p.version='2.38.35';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.34','2.38.35').replaceAll('versionCode 80','versionCode 81');s += String.fromCharCode(10)+"assert(html.includes('value=\\\\\\\"expense_asset\\\\\\\"') && html.includes('value=\\\\\\\"annual_saving\\\\\\\"') && html.includes('value=\\\\\\\"کفن\\\\\\\"') && html.includes(\"'کفن': ['special-khums']\"), 'Issues 604, 606 and 611 must be reachable from the item selector');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.35 exposes issue 604, 606 and 611 item types');
