const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"version: '2026-11-29-sistani-fiscal-ledger-2.38.43'","version: '2026-11-29-sistani-fiscal-ledger-2.38.44'",'update the Sistani rule-pack version');
 const anchor="    if (type === 'capital' && m.capital_payability !== undefined) m.capital_can_pay_tax_without_hardship = m.capital_payability === 'yes';";
 const add=anchor+"\n    if (type === 'gift') { if (m.gift_receipt_status === undefined && m.received_and_owned === true) m.gift_receipt_status = 'yes'; if (m.gift_remaining_status === undefined && m.remaining_at_year_end === true) m.gift_remaining_status = 'yes'; if (m.gift_remaining_status === undefined && m.remaining_at_year_end === false && m.used_as_expense === true) { m.gift_remaining_status = 'no'; m.gift_spent_as_mouna = 'yes'; } }";
 html=replaceOnce(html,anchor,add,'migrate unambiguous legacy gift receipt and muuna facts without guessing');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 89; versionName '2.38.43'","versionCode 90; versionName '2.38.44'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.43')throw new Error('Unexpected package version '+p.version);p.version='2.38.44';return JSON.stringify(p,null,2)+'\n';});
const validator='scripts/validate-source.cjs';
if(fs.existsSync(path.join(root,validator)))edit(validator,s=>{s=s.replaceAll('2.38.43','2.38.44').replaceAll('versionCode 89','versionCode 90');s += String.fromCharCode(10)+"assert(html.includes(\"m.gift_receipt_status === undefined && m.received_and_owned === true\") && html.includes(\"m.used_as_expense === true\"), 'Legacy gift entries must migrate only from unambiguous saved facts');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.44 migrates unambiguous legacy gift records');
