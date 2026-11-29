const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.47'","version: '2026-11-29-sistani-fiscal-ledger-2.38.48'",'update the Sistani rule-pack version');
 const ruleAnchor="    diyah: { title: 'دیه',";
 const khul=String.raw`    khul_compensation: { title: 'عوض خلع', issue: '586', source: 'https://www.sistani.org/persian/book/26576/6152/', decide: function () { return {status:'excluded',reason:'عوض خلع در کنار مهریه و دیه شرعی، از درآمد مشمول خمس استثنا شده است (مسأله 586).'}; } },
`;
 html=replaceOnce(html,ruleAnchor,khul+ruleAnchor,'add a dedicated rule for khul compensation under issue 586');
 const dowryOld="{ id: 'dowry_conditional', title: 'مهریه', source: SOURCES.income, issue: '586 / 1771', when: 'dowry', active: false, desc: 'مهریه دریافتی زن در اصل خمس ندارد؛ برای جلوگیری از خطای خودکار، فعلاً نیازمند بررسی شرایط پرونده است.' }";
 const dowryNew="{ id: 'dowry_conditional', title: 'مهریه', source: 'https://www.sistani.org/persian/book/26576/6152/', issue: '586', when: 'dowry', active: true, engine: 'decision_engine_v2_guarded', desc: 'مهریه دریافتی طبق مسأله 586 از خمس درآمد استثناست.' }";
 html=replaceOnce(html,dowryOld,dowryNew,'activate the tested dowry exclusion');
 const diyahOld="{ id: 'diyah_conditional', title: 'دیه', source: SOURCES.income, issue: '1771', when: 'diyah', active: false, desc: 'دیه دریافتی در اصل خمس ندارد.' }";
 const diyahNew="{ id: 'diyah_conditional', title: 'دیه', source: 'https://www.sistani.org/persian/book/26576/6152/', issue: '586', when: 'diyah', active: true, engine: 'decision_engine_v2_guarded', desc: 'دیه شرعی دریافتی طبق مسأله 586 از خمس درآمد استثناست.' }";
 html=replaceOnce(html,diyahOld,diyahNew,'activate the tested diyah exclusion');
 const regAnchor=diyahNew;
 const khulReg="{ id: 'khul_compensation_conditional', title: 'عوض خلع', source: 'https://www.sistani.org/persian/book/26576/6152/', issue: '586', when: 'khul_compensation', active: true, engine: 'decision_engine_v2_guarded', desc: 'عوض خلع طبق مسأله 586 از خمس درآمد استثناست.' },\n            ";
 html=replaceOnce(html,regAnchor,khulReg+regAnchor,'register khul compensation separately');
 const selectorOld=String.raw`<option value=\"dowry\">مهریه</option><option value=\"diyah\">دیه</option>`;
 const selectorNew=String.raw`<option value=\"dowry\">مهریه</option><option value=\"khul_compensation\">عوض خلع</option><option value=\"diyah\">دیه</option>`;
 html=replaceOnce(html,selectorOld,selectorNew,'make khul compensation selectable');
 const nameOld="dowry: 'مهریه', diyah: 'دیه',";
 const nameNew="dowry: 'مهریه', khul_compensation: 'عوض خلع', diyah: 'دیه',";
 html=replaceOnce(html,nameOld,nameNew,'label khul compensation in the item list');
 const checkboxOld=String.raw`\\u0645\\u0647\\u0631\\u06CC\\u0647/\\u062F\\u06CC\\u0647</label>`;
 const checkboxNew=String.raw`\\u0645\\u0647\\u0631\\u06CC\\u0647/\\u0639\\u0648\\u0636 \\u062E\\u0644\\u0639/\\u062F\\u06CC\\u0647</label>`;
 if(!html.includes(checkboxOld))throw new Error('gift exception checkbox label not found');
 html=html.replace(checkboxOld,checkboxNew);
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 93; versionName '2.38.47'","versionCode 94; versionName '2.38.48'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.47')throw new Error('Unexpected package version '+p.version);p.version='2.38.48';return JSON.stringify(p,null,2)+'\n';});
const validator='scripts/validate-source.cjs';
if(fs.existsSync(path.join(root,validator)))edit(validator,s=>{s=s.replaceAll('2.38.47','2.38.48').replaceAll('versionCode 93','versionCode 94');s += String.fromCharCode(10)+"assert(html.includes(\"when: 'khul_compensation', active: true\") && html.includes(\"khul_compensation: 'عوض خلع'\"), 'Issue 586 khul compensation must be selectable and excluded independently');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.48 activates the issue 586 dowry, khul compensation and diyah exemptions');
