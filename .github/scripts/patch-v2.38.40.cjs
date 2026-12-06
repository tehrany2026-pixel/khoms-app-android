const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const old="var trigger=due-before*86400000;if(trigger<=Date.now())trigger=Date.now()+60000;bridge.scheduleReminder(id,'یادآور قسط خمس','قسط شماره '+(i+1)+' به مبلغ '+money(x.amount)+' در تاریخ '+x.dueDate+' سررسید می‌شود.',String(trigger));";
 const next="var trigger=due-before*86400000;if(trigger<=Date.now()){bridge.cancelReminder(id);return;}bridge.scheduleReminder(id,'یادآور قسط خمس','قسط شماره '+(i+1)+' به مبلغ '+money(x.amount)+' در تاریخ '+x.dueDate+' سررسید می‌شود.',String(trigger));";
 html=replaceOnce(html,old,next,'prevent repeatedly rescheduling an already-due reminder for one minute later');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 85; versionName '2.38.39'","versionCode 86; versionName '2.38.40'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.39')throw new Error('Unexpected package version '+p.version);p.version='2.38.40';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.39','2.38.40').replaceAll('versionCode 85','versionCode 86');s += String.fromCharCode(10)+"assert(html.includes('if(trigger<=Date.now()){bridge.cancelReminder(id);return;}'), 'Past installment reminder times must not be repeatedly rescheduled');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.40 prevents repeated notifications for already-passed reminder times');
