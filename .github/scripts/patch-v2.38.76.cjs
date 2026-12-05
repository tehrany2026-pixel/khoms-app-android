const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, got '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 const token='function showRule(ruleId) {',first=s.indexOf(token),second=s.indexOf(token,first+token.length);
 if(first<0||second<0||s.indexOf(token,second+token.length)>=0)throw new Error('Expected exactly two legacy showRule declarations');
 const end=s.indexOf('\nvar SOURCES =',second);if(end<0)throw new Error('Missing SOURCES boundary');
 s=s.slice(0,second)+s.slice(end+1);
 if(s.split(token).length-1!==1)throw new Error('Duplicate showRule remains');
 return once(s,'نسخه ۲٫۳۸٫۷۵','نسخه ۲٫۳۸٫۷۶','in-app version');
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.75')throw new Error('Unexpected package version '+p.version);p.version='2.38.76';return JSON.stringify(p,null,2)+'\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 121; versionName '2.38.75'","versionCode 122; versionName '2.38.76'",f));
edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll("versionCode 121; versionName '2.38.75'","versionCode 122; versionName '2.38.76'").replaceAll('2.38.75','2.38.76').replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶');
 const a="assert(html.includes('window.AndroidKhoms.startSpeech'), 'Android native voice bridge must be connected');";
 const checks=["assert.equal(html.split('function showRule(ruleId) {').length-1,1,'Only one rule-source dialog implementation may exist');","assert(html.includes('var st = ruleEngineStatus(rule);'),'Rule-source dialog must show engine status');"].join('\n')+'\n';
 return once(s,a,checks+a,'validator');
});
edit('.github/scripts/test-launcher-icon-v2.38.37.cjs',s=>s.replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶'));
for(const f of ['README_FA.md','desktop/README_FA.md'])if(fs.existsSync(f)){const s=fs.readFileSync(f,'utf8'),n=s.replaceAll('2.38.75','2.38.76').replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶');if(n!==s)fs.writeFileSync(f,n);}
console.log('Khoms 2.38.76 patch: removed duplicate rule-source dialog override and synchronized version metadata.');
