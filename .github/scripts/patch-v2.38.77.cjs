'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
if(html.includes('function fiscalFoundationReviewHtml(y)')){console.log('v2.38.77 fiscal foundation review already applied');process.exit(0);}
const helper = String.raw`
function fiscalFoundationReviewHtml(y){
 var a=y&&y.fiscalFoundationAudit||{}, fields=[
  ['owner_capacity','وضعیت صاحب مال'],
  ['employment_status','وضعیت شغلی برای تعیین سال'],
  ['seasonal_income','درآمد کسبی فقط در فصل یا زمان خاصی از سال دارید؟'],
  ['multiple_businesses','بیش از یک رشته کسب یا شغل دارید؟'],
  ['investment_or_rent','درآمد از اجاره، مضاربه یا سرمایه‌گذاری دارید؟'],
  ['job_ended_midyear','در میانه سال بازنشسته شده‌اید یا شغل را رها کرده‌اید؟'],
  ['fiscal_year_changed','در این دوره سال خمسی را تغییر داده‌اید یا قصد تغییر دارید؟'],
  ['doubt_year_arrival','در رسیدن زمان سال خمسی شک دارید؟'],
  ['doubt_culpability','اگر در رسیدن سال خمسی شک دارید، آیا در یادگیری/رعایت حکم کوتاهی شده؟'],
  ['deceased_before_year_end','صاحب درآمد پیش از پایان سال خمسی فوت کرده است؟'],
  ['early_payment','خمس درآمدی را پیش از پایان سال پرداخت کرده‌اید یا می‌خواهید پرداخت کنید؟'],
  ['zakat_overlap','مالی دارید که احتمال می‌دهید هم‌زمان موضوع خمس و زکات باشد؟']
 ];
 var options=function(f){var choices=f[0]==='owner_capacity'?[['adult','صاحب مال بالغ و دارای اهلیت'],['minor','صاحب مال نابالغ'],['restricted','محجور/فاقد اهلیت یا وضعیت نامعلوم']]:f[0]==='employment_status'?[['employed','شاغل'],['non_employed','غیرشاغل'],['unclear','تشخیص روشن نیست']]:[['no','خیر'],['yes','بله'],['unsure','مطمئن نیستم']];return '<option value="">انتخاب کنید</option>'+choices.map(function(x){return '<option value="'+x[0]+'" '+(a[f[0]]===x[0]?'selected':'')+'>'+x[1]+'</option>';}).join('');};
 return '<div class="card" id="fiscalFoundationReview"><h3>بررسی وضعیت سال خمسی و شرایط ویژه</h3><p class="muted">این پرسش‌ها برای کنترل مسائل ۵۶۰ تا ۵۸۳ است. پاسخ‌ها به‌تنهایی حکم شرعی صادر نمی‌کنند؛ موارد ویژه یا نامعلوم به بررسی انسانی ارجاع می‌شوند.</p>'+fields.map(function(f){return '<div class="field"><label for="ffa_'+f[0]+'">'+f[1]+'</label><select id="ffa_'+f[0]+'">'+options(f)+'</select></div>';}).join('')+'<div class="field"><label for="ffa_note">توضیح تکمیلی (اختیاری)</label><textarea id="ffa_note" rows="2">'+esc(a.note||'')+'</textarea></div><button class="btn" onclick="saveFiscalFoundationReview()">ذخیره بررسی وضعیت سال</button><div class="muted">وضعیت فعلی: '+(a.complete?(a.reviewRequired?'نیازمند بررسی انسانی':'پرسش‌ها تکمیل شده؛ بدون مورد ویژه اعلام‌شده'):'هنوز تکمیل نشده')+'</div></div>';
}
function saveFiscalFoundationReview(){
 var p=db.people.find(function(x){return x.id===state.personId;}),y=p&&p.years.find(function(x){return x.id===state.yearId;});if(!y)return alert('پرونده سال خمسی پیدا نشد.');
 var keys=['owner_capacity','employment_status','seasonal_income','multiple_businesses','investment_or_rent','job_ended_midyear','fiscal_year_changed','doubt_year_arrival','doubt_culpability','deceased_before_year_end','early_payment','zakat_overlap'],a={};
 for(var i=0;i<keys.length;i++){var el=document.getElementById('ffa_'+keys[i]),v=el&&String(el.value||'').trim();if(!v){if(el){el.classList.add('field-invalid');el.focus();el.scrollIntoView({behavior:'smooth',block:'center'});}return alert('همه پرسش‌های بررسی وضعیت سال را پاسخ دهید.');}a[keys[i]]=v;}
 a.note=String((document.getElementById('ffa_note')||{}).value||'').trim();a.complete=true;a.reviewReasons=[];
 if(a.owner_capacity!=='adult')a.reviewReasons.push('وضعیت مالکیت مال نابالغ یا شخص فاقد اهلیت؛ مسائل ۵۶۰ تا ۵۶۲');
 if(a.employment_status==='unclear')a.reviewReasons.push('تشخیص شاغل بودن روشن نیست؛ مسئله ۵۶۴');
 if(y.fiscalProfile==='employed'&&a.employment_status==='non_employed'||y.fiscalProfile==='non_employed'&&a.employment_status==='employed')a.reviewReasons.push('پاسخ وضعیت شغلی با نوع سال خمسی ثبت‌شده سازگار نیست؛ مسئله ۵۶۴');
 if(y.fiscalProfile==='multiple_businesses'&&a.multiple_businesses==='no')a.reviewReasons.push('نوع سال چندشغلی با پاسخ این بررسی ناسازگار است؛ مسائل ۵۶۵ تا ۵۶۶');
 if(y.fiscalProfile!=='multiple_businesses'&&a.multiple_businesses==='yes')a.reviewReasons.push('چندشغلی بودن با نوع سال ثبت‌شده تطبیق ندارد؛ مسائل ۵۶۵ تا ۵۶۶');
 ['seasonal_income','multiple_businesses','investment_or_rent','job_ended_midyear','fiscal_year_changed','doubt_year_arrival','deceased_before_year_end','early_payment','zakat_overlap'].forEach(function(k){if(a[k]!=='no')a.reviewReasons.push(({seasonal_income:'درآمد فصلی؛ مسئله ۵۶۷',multiple_businesses:'چند رشته کسب؛ مسائل ۵۶۵ تا ۵۶۶',investment_or_rent:'درآمد اجاره/مضاربه/سرمایه‌گذاری؛ مسئله ۵۶۸',job_ended_midyear:'ترک شغل یا بازنشستگی میان‌سال؛ مسئله ۵۷۶',fiscal_year_changed:'تغییر سال خمسی؛ مسائل ۵۷۸ تا ۵۷۹',doubt_year_arrival:'شک در رسیدن سال خمسی؛ مسئله ۵۸۰',deceased_before_year_end:'فوت صاحب درآمد؛ مسئله ۵۸۱',early_payment:'پرداخت پیش از پایان سال؛ مسئله ۵۸۲',zakat_overlap:'هم‌زمانی خمس و زکات؛ مسئله ۵۸۳'})[k]+' ('+a[k]+')');});
 if(a.doubt_year_arrival==='yes'&&a.doubt_culpability!=='no')a.reviewReasons.push('وضعیت کوتاهی در شک به سررسید روشن نیست؛ مسئله ۵۸۰');
 a.reviewRequired=a.reviewReasons.length>0;a.completedAt=new Date().toISOString();a.ruleRange='560-583';
 var old=y.fiscalFoundationAudit,oldResult=y.result,oldStatus=y.status;y.fiscalFoundationAudit=a;y.result=null;y.status=a.reviewRequired?'نیازمند بررسی شرایط سال خمسی (مسائل ۵۶۰ تا ۵۸۳)':'بررسی اولیه شرایط سال تکمیل شد؛ محاسبه مجاز به ادامه با کنترل‌های دیگر';
 if(!save()){y.fiscalFoundationAudit=old;y.result=oldResult;y.status=oldStatus;return;}app();
}
`;
const anchor='function year(el) {';
if(!html.includes(anchor))throw new Error('year() anchor not found');
html=html.replace(anchor,helper+'\n'+anchor);
const renderAnchor="    var incomeDateEl=document.getElementById('incomeOwnedDate');";
if(!html.includes(renderAnchor))throw new Error('year render anchor not found');
html=html.replace(renderAnchor,"    if(marjaProfileFor(y.marja).id==='sistani')el.insertAdjacentHTML('afterbegin', fiscalFoundationReviewHtml(y));\n"+renderAnchor);
const calcAnchor='    var priorYearAudit=khomsAuditPriorYearLinks(p,y);';
if(!html.includes(calcAnchor))throw new Error('calc audit anchor not found');
const calcInsert=`    var foundationAudit=y&&y.fiscalFoundationAudit;
    if(!foundationAudit||foundationAudit.complete!==true){unresolvedReviews.push({itemId:'',type:'fiscal_foundation_560_583',reason:'بررسی وضعیت پایه سال خمسی (مسائل ۵۶۰ تا ۵۸۳) تکمیل نشده است؛ نتیجه فقط مقدماتی است.'});warnings.push('پیش از اتکا به نتیجه، بررسی وضعیت مالک، شاغل بودن، تغییرات سال، فوت، پرداخت زودهنگام و هم‌زمانی زکات را تکمیل کنید.');}
    else if(foundationAudit.reviewRequired){unresolvedReviews.push({itemId:'',type:'fiscal_foundation_560_583',reason:foundationAudit.reviewReasons.join('؛ ')});warnings.push('در بررسی وضعیت سال خمسی موارد ویژه ثبت شده است و باید پیش از پرداخت توسط کارشناس/دفتر مرجع بررسی شود: '+foundationAudit.reviewReasons.join('؛ '));}
`;
html=html.replace(calcAnchor,calcInsert+calcAnchor);
const paymentAnchor='paymentBlocked: unresolvedReviews.length > 0 || incomeLedger.unresolved.length > 0,';
if(!html.includes(paymentAnchor))throw new Error('paymentBlocked anchor not found');
html=html.replace(paymentAnchor,paymentAnchor+' fiscalFoundationAudit: foundationAudit || null,');
fs.writeFileSync(path,html);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));if(pkg.version!=='2.38.76')throw new Error('Unexpected package version '+pkg.version);pkg.version='2.38.77';fs.writeFileSync('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const f of ['app/build.gradle','android/app/build.gradle']){let g=fs.readFileSync(f,'utf8');if(!g.includes("versionCode 122; versionName '2.38.76'"))throw new Error('Unexpected Android version metadata '+f);g=g.replace("versionCode 122; versionName '2.38.76'","versionCode 123; versionName '2.38.77'");fs.writeFileSync(f,g);}
let v=fs.readFileSync('scripts/validate-source.cjs','utf8').replaceAll('2.38.76','2.38.77').replaceAll('۲٫۳۸٫۷۶','۲٫۳۸٫۷۷').replaceAll('versionCode 122','versionCode 123');fs.writeFileSync('scripts/validate-source.cjs',v);
let app=fs.readFileSync(path,'utf8').replaceAll('۲٫۳۸٫۷۶','۲٫۳۸٫۷۷');fs.writeFileSync(path,app);
for(const testFile of ['.github/scripts/test-launcher-icon-v2.38.37.cjs','.github/scripts/test-rule-source-dialog-v2.38.76.cjs']){if(fs.existsSync(testFile)){let t=fs.readFileSync(testFile,'utf8').replaceAll('2.38.76','2.38.77').replaceAll('۲٫۳۸٫۷۶','۲٫۳۸٫۷۷');fs.writeFileSync(testFile,t);}}
console.log('Applied v2.38.77 fiscal foundation review and payment safety gate');
