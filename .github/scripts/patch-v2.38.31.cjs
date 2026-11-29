const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 html=replaceOnce(html,"function addBusinessPeriod(key,label,items,startISO,startTime){","function addBusinessPeriod(key,label,items,startISO,startTime,separateAccounting){",'track separate business accounting');
 html=html.replaceAll("expenseItems:[],expenseTotal:0,deductionTotal:0,remaining:0","expenseItems:[],expenseTotal:0,deductionTotal:0,debtDeductionTotal:0,remaining:0");
 html=replaceOnce(html,"exactTimeRequired:true};items.forEach(function(it){var owned=day(it.incomeOwnedDateISO);","exactTimeRequired:true,separateAccounting:!!separateAccounting};items.forEach(function(it){var owned=day(it.incomeOwnedDateISO);",'mark independent business accounting units');
 const independentOld="else if(independent){groupRows.forEach(function(g){addBusinessPeriod('business:'+g.name,'سال مستقل کسب: '+g.name,g.items,g.startISO,g.startTime);});}";
 const independentNew="else if(independent){groupRows.forEach(function(g){addBusinessPeriod('business:'+g.name,'سال مستقل کسب: '+g.name,g.items,g.startISO,g.startTime,true);});}";
 html=replaceOnce(html,independentOld,independentNew,'mark independent business years as separate accounting units');
 const mainOld="else if(significant.length===1){var main=significant[0],merged=[];groupRows.forEach(function(g){merged=merged.concat(g.items);});addBusinessPeriod('business:merged','سال کسب اصلی و درآمدهای فرعی ('+main.name+')',merged,main.startISO,main.startTime);}";
 const mainNew=String.raw`else if(significant.length===1){
      var main=significant[0],mainItems=main.items.slice(),sideGroups=[];
      groupRows.filter(function(g){return g.name!==main.name;}).forEach(function(g){
        if(main.different==='no'&&main.books==='no'&&g.different==='no'&&g.books==='no')mainItems=mainItems.concat(g.items);
        else sideGroups.push(g);
      });
      addBusinessPeriod('business:main','سال کسب اصلی و فعالیت‌های هم‌نوع با حساب مشترک ('+main.name+')',mainItems,main.startISO,main.startTime,sideGroups.length>0);
      sideGroups.forEach(function(g,index){addBusinessPeriod('business:side:'+index,'درآمد فرعی با حساب جدا یا نوع متفاوت ('+g.name+')',g.items,main.startISO,main.startTime,true);});
    }`;
 html=replaceOnce(html,mainOld,mainNew,'keep small businesses in the main year without offsetting unrelated business losses');
 const unitOld="accountingUnits.forEach(function(u,index){\n        addBusinessPeriod('business:shared:'+index,'سال مشترک مستقل از نظر حساب سود و زیان: '+u.name,u.items,y.startISO,y.workStartTime);\n      });";
 const unitNew="accountingUnits.forEach(function(u,index){\n        addBusinessPeriod('business:shared:'+index,'سال مشترک مستقل از نظر حساب سود و زیان: '+u.name,u.items,y.startISO,y.workStartTime,accountingUnits.length>1);\n      });";
 html=replaceOnce(html,unitOld,unitNew,'mark separate accounting units for loss isolation');
 const expenseAddOld="period.expenseItems.push(ex);period.expenseTotal+=Number(audit.deductionAmount)||0;period.deductionTotal+=Number(audit.deductionAmount)||0;linkedIds[ex.id]=true;";
 const expenseAddNew="period.expenseItems.push(ex);period.expenseTotal+=Number(audit.deductionAmount)||0;period.deductionTotal+=Number(audit.deductionAmount)||0;if(ex.type==='debt')period.debtDeductionTotal=(Number(period.debtDeductionTotal)||0)+(Number(audit.deductionAmount)||0);linkedIds[ex.id]=true;";
 html=replaceOnce(html,expenseAddOld,expenseAddNew,'track debt deductions separately from ordinary expenses');
 const lossOld="if(pr.deductionTotal>pr.incomeTotal){addUnresolved(null,'مجموع هزینه‌های تأییدشده از درآمد همان دوره بیشتر است؛ مازاد هزینه به دوره دیگر منتقل نمی‌شود.');pr.remaining=0;}";
 const lossNew="if(pr.deductionTotal>pr.incomeTotal){pr.nonOffsetLoss=pr.deductionTotal-pr.incomeTotal;pr.remaining=0;}var availableForDebt=Math.max(0,pr.incomeTotal-Math.max(0,pr.deductionTotal-(Number(pr.debtDeductionTotal)||0)));if((Number(pr.debtDeductionTotal)||0)>availableForDebt)addUnresolved(null,'مبلغ بدهیِ قابل کسر از درآمد باقی‌مانده این دوره بیشتر است؛ مانده بدهی باید جداگانه برای دوره بعد پیگیری شود و فعلاً نتیجه قطعی صادر نمی‌شود.');";
 html=replaceOnce(html,lossOld,lossNew,'record business losses without cross-offsetting and block unallocated debt');
 const groupOld="deductionApplied:pr.deductionTotal,remaining:pr.remaining,matured:pr.matured,reviewRequired:!pr.matured";
 const groupNew="deductionApplied:pr.deductionTotal,remaining:pr.remaining,lossNotOffset:pr.nonOffsetLoss||0,separateAccounting:!!pr.separateAccounting,matured:pr.matured,reviewRequired:!pr.matured";
 html=replaceOnce(html,groupOld,groupNew,'expose non-offset business losses in the calculation ledger');
 const calcLineOld="lines.push({text:pr.label+' — درآمد: '+money(pr.incomeTotal)+'، هزینه تأییدشده: '+money(pr.deductionTotal)+'، مانده دوره: '+money(pr.remaining)+(pr.matured?' (سررسیدشده)':' (هنوز سررسید نشده)'),value:pr.matured?pr.remaining:0,rule:ruleFor(y.marja,'income')});";
 const calcLineNew="lines.push({text:pr.label+' — درآمد: '+money(pr.incomeTotal)+'، هزینه تأییدشده: '+money(pr.deductionTotal)+(pr.nonOffsetLoss?'، زیان ثبت‌شده و غیرقابل انتقال: '+money(pr.nonOffsetLoss):'')+'، مانده دوره: '+money(pr.remaining)+(pr.matured?' (سررسیدشده)':' (هنوز سررسید نشده)'),value:pr.matured?pr.remaining:0,rule:ruleFor(y.marja,'income')});";
 html=replaceOnce(html,calcLineOld,calcLineNew,'show non-offset business losses to the user');
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 76; versionName '2.38.30'","versionCode 77; versionName '2.38.31'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.30')throw new Error('Unexpected package version '+p.version);p.version='2.38.31';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.30','2.38.31').replaceAll('versionCode 76','versionCode 77');s += String.fromCharCode(10)+"assert(html.includes('business:side:') && html.includes('lossNotOffset') && html.includes('debtDeductionTotal'), 'Side-business losses must not offset the main business and unpaid debt excess must remain blocked');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.31 non-offset business loss handling applied');
