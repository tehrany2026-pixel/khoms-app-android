const fs=require('node:fs');
function once(s,a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': expected one match, got '+n);return s.replace(a,b);}
function edit(file,fn){const before=fs.readFileSync(file,'utf8'),after=fn(before);if(after===before)throw new Error('No change: '+file);fs.writeFileSync(file,after);}
edit('app/src/main/assets/index.html',s=>{
 const hits=[...s.matchAll(/function showRule\\(ruleId\\) \\{/g)].map(x=>x.index);
 if(hits.length!==2)throw new Error('Expected exactly two legacy showRule declarations; found '+hits.length);
 const end=s.indexOf('\\nvar SOURCES =',hits[1]);if(end<0)throw new Error('Missing SOURCES boundary');
 s=s.slice(0,hits[1])+s.slice(end+1);
 if((s.match(/function showRule\\(ruleId\\) \\{/g)||[]).length!==1)throw new Error('Duplicate showRule remains');
 return once(s,'نسخه ۲٫۳۸٫۷۵','نسخه ۲٫۳۸٫۷۶','in-app version');
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.75')throw new Error('Unexpected package version '+p.version);p.version='2.38.76';return JSON.stringify(p,null,2)+'\\n';});
for(const f of ['app/build.gradle','android/app/build.gradle'])edit(f,s=>once(s,"versionCode 121; versionName '2.38.75'","versionCode 122; versionName '2.38.76'",f));
edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll("versionCode 121; versionName '2.38.75'","versionCode 122; versionName '2.38.76'").replaceAll('2.38.75','2.38.76').replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶');
 const a="assert(html.includes('window.AndroidKhoms.startSpeech'), 'Android native voice bridge must be connected');";
 return once(s,a,"assert.equal((html.match(/function showRule\\\\(ruleId\\\\) \\\\{/g)||[]).length,1,'Only one rule-source dialog implementation may exist');\\nassert(html.includes('var st = ruleEngineStatus(rule);'),'Rule-source dialog must show engine status');\\n"+a,'validator');
});
edit('.github/scripts/test-launcher-icon-v2.38.37.cjs',s=>s.replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶'));
for(const f of ['README_FA.md','desktop/README_FA.md'])if(fs.existsSync(f)){const s=fs.readFileSync(f,'utf8'),n=s.replaceAll('2.38.75','2.38.76').replaceAll('۲٫۳۸٫۷۵','۲٫۳۸٫۷۶');if(n!==s)fs.writeFileSync(f,n);}
console.log('Khoms 2.38.76 patch: removed duplicate rule-source dialog override and synchronized version metadata.');
