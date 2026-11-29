const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.44'","version: '2026-11-29-sistani-fiscal-ledger-2.38.45'",'update the Sistani rule-pack version');
 const old="{ id: 'inheritance_conditional', title: 'ارث', source: SOURCES.income, issue: '588', when: 'inheritance', active: false, desc: 'ارث شرعی در شرایط مقرر خمس ندارد؛ برخی موارد استثنا و احتیاط واجب دارد.' }";
 const next="{ id: 'inheritance_conditional', title: 'ارث', source: 'https://www.sistani.org/persian/book/26576/6154/', issue: '588-591', when: 'inheritance', active: true, engine: 'decision_engine_v41_guarded', desc: 'ارث شرعی، انتظار دریافت، تعلق خمس به مال در زمان حیات متوفی، پرداخت خمس، بدهی متوفی، استثنای ترک عمدی/کوتاهی و وصیت به‌صورت جداگانه بررسی می‌شود.' }";
 html=replaceOnce(html,old,next,'activate the tested Sistani inheritance rule in the source registry');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 90; versionName '2.38.44'","versionCode 91; versionName '2.38.45'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.44')throw new Error('Unexpected package version '+p.version);p.version='2.38.45';return JSON.stringify(p,null,2)+'\n';});
const validator='scripts/validate-source.cjs';
if(fs.existsSync(path.join(root,validator)))edit(validator,s=>{s=s.replaceAll('2.38.44','2.38.45').replaceAll('versionCode 90','versionCode 91');s += String.fromCharCode(10)+"assert(html.includes(\"when: 'inheritance', active: true\") && html.includes(\"engine: 'decision_engine_v41_guarded'\"), 'The tested inheritance engine must be active in the Sistani rule registry');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.45 activates the tested Sistani inheritance rule in the calculation registry');
