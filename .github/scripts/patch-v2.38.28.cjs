const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const old="    else if(significant.length>1&&y.startISO&&y.workStartTime){var mergedAll=[];groupRows.forEach(function(g){mergedAll=mergedAll.concat(g.items);});addBusinessPeriod('business:shared','سال مشترک کسب‌های دارای حساب مشترک',mergedAll,y.startISO,y.workStartTime);}";
 const next=String.raw`    else if(significant.length>1&&y.startISO&&y.workStartTime){
      // چند کسبِ مهم که شرایط سال‌های مستقل را ندارند، سالِ زمانی مشترک دارند؛
      // اما فقط کسب‌های هم‌نوع با حساب مشترک می‌توانند سود و زیان را در یک دفتر جمع کنند (مسائل 565، 566 و 701).
      var accountingUnits=[];
      significant.forEach(function(g){
        var mergeable=g.different==='no'&&g.books==='no';
        var unit=mergeable?accountingUnits.find(function(u){return u.mergeable&&u.different==='no'&&u.books==='no';}):null;
        if(!unit){unit={name:g.name,items:[],mergeable:mergeable,different:g.different,books:g.books};accountingUnits.push(unit);}
        unit.items=unit.items.concat(g.items);
      });
      groupRows.filter(function(g){return g.significant!=='yes';}).forEach(function(g){
        var target=accountingUnits.find(function(u){return u.mergeable;});
        if(!target){addUnresolved(g.items[0],'این کسب درآمد قابل توجه ندارد و بیش از یک کسب اصلی وجود دارد؛ مشخص کردن اینکه درآمد فرعی به کدام سال اصلی ملحق شود، لازم است.');return;}
        target.items=target.items.concat(g.items);
      });
      accountingUnits.forEach(function(u,index){
        addBusinessPeriod('business:shared:'+index,'سال مشترک مستقل از نظر حساب سود و زیان: '+u.name,u.items,y.startISO,y.workStartTime);
      });
    }`;
 html=replaceOnce(html,old,next,'separate same-year accounting units without impermissible loss offset');
 const profileOld="status: 'verified_partial', version: '2026-10-09-marja-separated-profiles-2.29'";
 const profileNew="status: 'verified_partial', version: '2026-11-29-sistani-fiscal-ledger-2.38.28'";
 html=replaceOnce(html,profileOld,profileNew,'version the Sistani fiscal ledger rules');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 73; versionName '2.38.27'","versionCode 74; versionName '2.38.28'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.27')throw new Error('Unexpected package version '+p.version);p.version='2.38.28';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll('2.38.27','2.38.28').replaceAll('versionCode 73','versionCode 74');
 const assertion=`assert(html.includes("'business:shared:'") && html.includes('accountingUnits') && html.includes("g.different==='no'&&g.books==='no'"), 'Same-year businesses must keep separate accounting units unless same type and same books');`;
 s+=String.fromCharCode(10)+assertion+String.fromCharCode(10);
 return s;
});
console.log('Khoms 2.38.28 business accounting separation patch applied');
