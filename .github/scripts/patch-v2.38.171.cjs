'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,a,b){const s=read(p),n=s.split(a).length-1;if(n!==1)throw new Error(p+': expected one anchor, found '+n+' for '+a.slice(0,100));write(p,s.replace(a,b));}
function replaceHtmlOnce(a,b){const n=h.split(a).length-1;if(n!==1)throw new Error('index.html: expected one anchor, found '+n+' for '+a.slice(0,100));h=h.replace(a,b);}
const htmlPath='app/src/main/assets/index.html';let h=read(htmlPath);
const decisionAnchor="    \"کفن\": { title: 'کفن'";
if(!h.includes("livestock: { title: 'دام و طیور و حیوانات پرورشی'")){
 const entry=`    livestock: { title: 'دام و طیور و حیوانات پرورشی', issue: '643-644', source: 'https://www.sistani.org/persian/book/26576/6355/', decide: function (m) {
        var purpose=m.livestock_purpose||'',total=Number(m.livestock_total_count),family=Number(m.livestock_family_count),source=m.livestock_purchase_source||'',designated=m.livestock_designated||'',amount=Number(m.amount);
        if(purpose!=='resale'&&purpose!=='products')return {status:'review',reason:'هدف پرورش دام را مشخص کنید: فروش خود دام/گوشت یا استفاده کسبی از فرآورده‌ها.'};
        if(!Number.isInteger(total)||total<=0||!Number.isInteger(family)||family<0||family>total)return {status:'review',reason:'تعداد کل دام و تعداد مورد نیاز خانواده باید عدد صحیح معتبر باشد.'};
        if(source!=='current_income')return {status:'review',reason:'منشأ خرید غیر از درآمد بین سال است؛ حکم مال مخمّس یا در حکم آن باید جداگانه بررسی شود.'};
        if(purpose==='resale')return {status:'review',reason:'دامِ نگهداری‌شده برای فروش خود حیوان یا گوشت در حکم سرمایه کسب است؛ ارزش و فروعات سرمایه باید در موتور جامع اعمال شود.'};
        if(!Number.isFinite(amount)||amount<=0)return {status:'review',reason:'ارزش کل گله در پایان سال را ثبت کنید.'};
        if(designated!=='yes'&&designated!=='no')return {status:'review',reason:'مشخص کنید دام‌های مورد نیاز خانوادگی معیّن هستند یا خیر.'};
        if(family===0)return {status:'taxable',base:amount,reason:'دام‌های نگهداری‌شده برای تولید فرآورده‌های کسبی در حکم ابزار کسب‌اند (مسئله ۶۴۳).'};
        var raw=String(m.livestock_animal_values||'').trim(),values=raw.split(/[;؛|\\n]+/).filter(Boolean).map(function(v){return Number(normalizeNumericText(v));});
        if(values.length!==total||values.some(function(v){return !Number.isFinite(v)||v<0;}))return {status:'review',reason:'ارزش پایان سال تک‌تک دام‌ها را با نقطه‌ویرگول وارد کنید؛ تعداد مبالغ باید با تعداد دام برابر باشد.'};
        if(Math.abs(values.reduce(function(a,b){return a+b;},0)-amount)>0.5)return {status:'review',reason:'جمع ارزش تک‌تک دام‌ها با ارزش کل گله برابر نیست؛ مبالغ را اصلاح کنید.'};
        var exempt=new Set();
        if(designated==='yes'){
          var ids=String(m.livestock_family_ids||'').trim().split(/[;؛|\\n]+/).filter(Boolean).map(function(v){return Number(normalizeNumericText(v));});
          if(ids.length!==family||new Set(ids).size!==family||ids.some(function(id){return !Number.isInteger(id)||id<1||id>total;}))return {status:'review',reason:'شماره دام‌های معیّن خانوادگی باید دقیقاً به تعداد اعلام‌شده و بدون تکرار باشد.'};
          ids.forEach(function(id){exempt.add(id);});
        }else{
          values.map(function(value,index){return {id:index+1,value};}).sort(function(a,b){return a.value-b.value;}).slice(0,family).forEach(function(a){exempt.add(a.id);});
        }
        var base=values.reduce(function(sum,value,index){return sum+(exempt.has(index+1)?0:value);},0);
        return {status:'taxable',base,reason:designated==='yes'?'دام‌های معیّنِ مورد نیاز خانواده از گله استثنا شدند؛ بقیه دام‌ها ابزار کسب و مشمول خمس‌اند (مسئله ۶۴۴).':'به تعداد نیاز خانوادگی، کم‌ارزش‌ترین دام‌ها کنار گذاشته شدند؛ بقیه دام‌ها ابزار کسب و مشمول خمس‌اند (مسئله ۶۴۴).'};
    } },\n`;
 if(!h.includes(decisionAnchor))throw new Error('livestock decision insertion anchor missing');h=h.replace(decisionAnchor,entry+decisionAnchor);
}
const livestockRegistryAnchor="            { id: 'kafan_source_registry', title: 'کفن و وسایل کفن'";
if(!h.includes("id: 'livestock_643_644'")){
 const entry="            { id: 'livestock_643_644', title: 'دام و طیور و حیوانات پرورشی', source: 'https://www.sistani.org/persian/book/26576/6355/', issue: '643-644', when: 'livestock', active: true, engine: 'decision_engine_v2_guarded', desc: 'هدف پرورش، منشأ خرید، تعداد دام، نیاز خانوادگی و ارزش تک‌تک دام‌ها بررسی می‌شود؛ دام‌های مورد نیاز خانواده از ابزار کسب تفکیک می‌شوند.' },\n";
 if(!h.includes(livestockRegistryAnchor))throw new Error('livestock source registry insertion anchor missing');
 h=h.replace(livestockRegistryAnchor,entry+livestockRegistryAnchor);
}
const option='<option value=\\"personal_use_asset\\">گیاهان، حیوانات و وسایل شخصی؛ فروش یا رفع نیاز</option>';
if(!h.includes('value=\\"livestock\\"'))replaceHtmlOnce(option,option+'<option value=\\"livestock\\">دام و طیور و حیوانات پرورشی</option>');
const form=`function livestockReviewFieldsHtml(){return '<div class="item decision-extra" data-decision-group="livestock"><b>دام و طیور پرورشی ـ مسائل ۶۴۳ و ۶۴۴</b><div class="field"><label>هدف نگهداری دام</label><select id="m_livestock_purpose"><option value="">انتخاب کنید</option><option value="resale">فروش خود دام یا گوشت</option><option value="products">استفاده کسبی از شیر، پشم، تخم‌مرغ یا فرآورده‌ها</option></select></div><div class="field"><label>منبع خرید دام</label><select id="m_livestock_purchase_source"><option value="">انتخاب کنید</option><option value="current_income">درآمد بین سال جاری</option><option value="taxed">مال مخمّس یا در حکم آن</option><option value="other">منبع دیگر</option></select></div><div class="field"><label>تعداد کل دام‌ها</label><input id="m_livestock_total_count" type="number" min="1" step="1"></div><div class="field"><label>تعداد دام مورد نیاز خانواده (بدون فروش فرآورده‌ها)</label><input id="m_livestock_family_count" type="number" min="0" step="1"></div><div class="field"><label>آیا دام‌های مورد نیاز خانواده معیّن هستند؟</label><select id="m_livestock_designated"><option value="">انتخاب کنید</option><option value="yes">بله، شماره آن‌ها مشخص است</option><option value="no">خیر، دام‌ها معیّن نیستند</option></select></div><div class="field"><label>ارزش پایان سال هر رأس دام به ترتیب (با نقطه‌ویرگول جدا کنید)</label><input id="m_livestock_animal_values" type="text" placeholder="مثلاً ۱۲۰۰۰۰۰؛ ۱۵۰۰۰۰۰؛ ۱۸۰۰۰۰۰"></div><div class="field"><label>شماره دام‌های معیّن خانوادگی (از ۱ تا تعداد کل، با نقطه‌ویرگول)</label><input id="m_livestock_family_ids" type="text" placeholder="مثلاً ۱؛ ۳"></div><small class="muted">مبلغ اصلی قلم را برابر جمع ارزش کل گله در پایان سال وارد کنید. اگر تعداد دام خانوادگی صفر است، ارزش کل در محاسبه می‌آید؛ اگر دام خانوادگی وجود دارد، ارزش تک‌تک دام‌ها باید با جمع کل برابر باشد. دام‌های خریداری‌شده با مال مخمّس یا برای فروش خود دام فعلاً به بررسی جداگانه ارجاع می‌شوند.</small></div>';}`;
if(!h.includes('function livestockReviewFieldsHtml()')){
 const anchor='function bodySaleReviewFieldsHtml()';if(!h.includes(anchor))throw new Error('livestock form insertion anchor missing');h=h.replace(anchor,form+'\n'+anchor);
}
const concat='personalAssetReviewFieldsHtml() + expenseReviewFieldsHtml()';
if(h.includes(concat))replaceHtmlOnce(concat,'personalAssetReviewFieldsHtml() + livestockReviewFieldsHtml() + expenseReviewFieldsHtml()');else if(!h.includes('personalAssetReviewFieldsHtml() + livestockReviewFieldsHtml() + expenseReviewFieldsHtml()'))throw new Error('livestock form composition anchor missing');
const typeAnchor="personal_use_asset: 'گیاهان، حیوانات و وسایل شخصی؛ فروش یا رفع نیاز',";
if(!h.includes("livestock: 'دام و طیور و حیوانات پرورشی'"))replaceHtmlOnce(typeAnchor,typeAnchor+" livestock: 'دام و طیور و حیوانات پرورشی',");
const groupAnchor="personal_use_asset: ['personal-use-asset'], expense:";
if(!h.includes("livestock: ['livestock']"))replaceHtmlOnce(groupAnchor,"personal_use_asset: ['personal-use-asset'], livestock: ['livestock'], expense:");
const byTypeAnchor="  expense_asset:[],\n  annual_saving:[],";
if(!h.includes("  livestock:[['m_livestock_purpose'"))replaceHtmlOnce(byTypeAnchor,byTypeAnchor+"\n  livestock:[['m_livestock_purpose','هدف پرورش دام'],['m_livestock_purchase_source','منبع خرید دام'],['m_livestock_total_count','تعداد کل دام',true],['m_livestock_family_count','تعداد دام مورد نیاز خانواده'],['m_livestock_designated','معیّن بودن دام‌های خانوادگی']],");
const validationAnchor=" for(var i=0;i<fields.length;i++)if(!need(fields[i][0],fields[i][1],fields[i][2]||false))return false;";
if(!h.includes("if(type==='livestock')"))replaceHtmlOnce(validationAnchor,validationAnchor+"\n if(type==='livestock'&&Number(document.getElementById('m_livestock_family_count').value)>0){if(!need('m_livestock_animal_values','ارزش تک‌تک دام‌ها'))return false;if(document.getElementById('m_livestock_designated').value==='yes'&&!need('m_livestock_family_ids','شماره دام‌های معیّن خانوادگی'))return false;}");
const metaAnchor="'body_sale_spent_mouna':'m_body_sale_spent_mouna',";
if(!h.includes("'livestock_purpose':'m_livestock_purpose'"))replaceHtmlOnce(metaAnchor,metaAnchor+"'livestock_purpose':'m_livestock_purpose','livestock_purchase_source':'m_livestock_purchase_source','livestock_total_count':'m_livestock_total_count','livestock_family_count':'m_livestock_family_count','livestock_designated':'m_livestock_designated','livestock_animal_values':'m_livestock_animal_values','livestock_family_ids':'m_livestock_family_ids',");
replaceHtmlOnce("version: '2026-12-07-sistani-fiscal-ledger-2.38.170'","version: '2026-12-07-sistani-fiscal-ledger-2.38.171'");
write(htmlPath,h);
const selectedEnginePath='engines/sistani-selected.js';
let selectedEngine=read(selectedEnginePath);
selectedEngine=selectedEngine.replace('// Isolated conservative rules for selected Sistani issues 642-645.\n// NOT connected to the production calculator. Cross-referenced rules return review.','// Reference rules for selected Sistani issues 642-645.\n// Livestock 643-644 has a production mirror and parity tests; goodwill 642 and trade appreciation 645 remain isolated.');
write(selectedEnginePath,selectedEngine);
replaceOnce('package.json','"version": "2.38.170"','"version": "2.38.171"');
replaceOnce('app/build.gradle',"versionCode 216; versionName '2.38.170'","versionCode 217; versionName '2.38.171'");
replaceOnce('android/app/build.gradle',"versionCode 216; versionName '2.38.170'","versionCode 217; versionName '2.38.171'");
let v=read('scripts/validate-source.cjs');const old="versionCode 216; versionName '2.38.170'";if(v.split(old).length-1!==2)throw new Error('validator Android version assertions mismatch');v=v.replaceAll(old,"versionCode 217; versionName '2.38.171'").replace("'2.38.170'","'2.38.171'").replace('Khoms 2.38.170 source validation: PASS','Khoms 2.38.171 source validation: PASS');write('scripts/validate-source.cjs',v);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+name;let t=read(p);t=t.replaceAll('2\\.38\\.170','2\\.38\\.171').replaceAll('2.38.170','2.38.171').replaceAll('versionCode 216','versionCode 217').replaceAll('2026-12-07-sistani-fiscal-ledger-2.38.170','2026-12-07-sistani-fiscal-ledger-2.38.171');write(p,t);}
replaceOnce('.github/scripts/smoke-test-android.sh','versionName=2.38.170','versionName=2.38.171');
const enginePath='engines/sistani-selected.js';let engine=read(enginePath);
engine=engine.replace('// NOT connected to the production calculator. Cross-referenced rules return review.','// Production integration: livestock issues 643-644 are wired; goodwill and trade-appreciation remain isolated.');
write(enginePath,engine);
const scopePath='engines/VALIDATION_SCOPE.md';let scope=read(scopePath);
if(!scope.includes('## Sistani livestock 643-644 — v2.38.171'))scope+="\n\n## Sistani livestock 643-644 — v2.38.171\n\n- The production calculator now routes the livestock/farming item through a dedicated rule and Persian data-entry form.\n- For dairy/produce use, it separates family-use animals from business tools; it reconciles per-animal values with the herd total and blocks malformed or incomplete inputs.\n- When the family animals are not designated, the conservative lowest-value-first exclusion is applied; resale herds and non-current-income funding remain in review until the comprehensive capital rules are connected.\n- The official source is https://www.sistani.org/persian/book/26576/6355/ (issues 643-644).\n- The separate goodwill 642 and trade-appreciation 645 branches remain isolated pending their production input mapping and integration tests.\n";
write(scopePath,scope);
console.log('v2.38.171 livestock integration patch: PASS');
