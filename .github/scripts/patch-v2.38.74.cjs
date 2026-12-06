const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function once(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const start=html.indexOf('<div class="brandmark" aria-hidden="true">');
 const marker='</div><div><h2>مدیریت و محاسبه خمس</h2>';
 const end=html.indexOf(marker,start);
 if(start<0||end<0)throw new Error('Header brandmark boundaries not found');
 const brand='<div class="brandmark" aria-hidden="true"><svg viewBox="0 0 48 48" width="32" height="32" fill="none" aria-hidden="true"><circle cx="24" cy="12" r="8" fill="#D8B66A"/><path d="M20 15c0-3 2-5 4-5s4 2 4 5v2H20z" fill="#124f45"/><path d="M7 24c6-4 12-4 17 0v15c-5-4-11-4-17 0z" fill="#F7EAC9" stroke="#D8B66A" stroke-width="1.4" stroke-linejoin="round"/><path d="M24 24c5-4 11-4 17 0v15c-6-4-12-4-17 0z" fill="#F7EAC9" stroke="#D8B66A" stroke-width="1.4" stroke-linejoin="round"/><path d="M23 22h2v18h-2z" fill="#D8B66A"/><path d="M11 29h8M11 33h8" stroke="#B58A3B" stroke-width="1.5" stroke-linecap="round"/><path d="M29 30l4 4 8-9" stroke="#B58A3B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
 html=html.slice(0,start)+brand+html.slice(end+6);
 html=html.replaceAll('نسخه ۲٫۳۸٫۲۰','نسخه ۲٫۳۸٫۷۴');
 return html;
});
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.73')throw new Error('Unexpected package version '+p.version);p.version='2.38.74';return JSON.stringify(p,null,2)+'\n';});
for(const file of ['app/build.gradle','android/app/build.gradle'])edit(file,s=>once(s,"versionCode 119; versionName '2.38.73'","versionCode 120; versionName '2.38.74'",'bump Android version'));
for(const file of ['README_FA.md','desktop/README_FA.md']){const p=path.join(root,file);if(fs.existsSync(p)){const before=fs.readFileSync(p,'utf8'),after=before.replaceAll('2.38.73','2.38.74').replaceAll('۲٫۳۸٫۷۳','۲٫۳۸٫۷۴');if(after!==before)fs.writeFileSync(p,after);}}
edit('BUILD_STATUS.md',s=>{let out=s.replaceAll('2.38.73','2.38.74').replace('شماره ساخت اندروید: 119','شماره ساخت اندروید: 120');if(!out.includes('لوگوی داخل برنامه'))out+='\n- نسخه 2.38.74: نشان داخل صفحه اصلی نیز با آیکون جدید کتاب/سکّه/تأیید هماهنگ شد و شماره نسخه نمایشی اصلاح شد.\n';return out;});
edit('scripts/validate-source.cjs',s=>{s=s.replaceAll("versionCode 119; versionName '2.38.73'","versionCode 120; versionName '2.38.74'").replaceAll('2.38.73','2.38.74');const anchor="assert(html.includes('goldFxReviewFieldsHtml'), 'Gold/foreign currency capital form for issues 668-669 must be rendered');";return once(s,anchor,anchor+"\nassert(html.includes('circle cx=\\\"24\\\" cy=\\\"12\\\" r=\\\"8\\\"') && html.includes('نسخه ۲٫۳۸٫۷۴'), 'Updated in-app brandmark and displayed version must be present');",'validate in-app brandmark');});
edit('.github/scripts/test-launcher-icon-v2.38.37.cjs',s=>{const anchor="assert.ok(s.includes('M54,22C60,22 64,27 64,33'),'coin motif should be present');";s=once(s,anchor,anchor+"\nconst appHtml=fs.readFileSync('app/src/main/assets/index.html','utf8');\nassert.ok(appHtml.includes('circle cx=\\\"24\\\" cy=\\\"12\\\" r=\\\"8\\\"'),'in-app header brandmark should use the new coin');\nassert.ok(appHtml.includes('نسخه ۲٫۳۸٫۷۴'),'in-app displayed version should match build');",'test in-app brandmark');return once(s,'PASS (7 checks)','PASS (9 checks)','update icon test count');});
console.log('Khoms 2.38.74 updates the in-app header brandmark and displayed version.');
