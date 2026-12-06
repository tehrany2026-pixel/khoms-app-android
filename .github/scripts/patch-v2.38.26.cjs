const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
edit('app/src/main/assets/index.html',html=>{
 const marker="  return {itemId:item&&item.id||'',status:status,reason:reason,missing:missing,checks:checks,source:";
 const add="  if(category==='business_depreciation'&&status==='candidate_taxed_or_inherited_tool_depreciation'&&assetSource&&(assetSource==='taxed'||assetSource==='inheritance')&&assetUse==='yes'&&depreciationCause==='use'&&Number.isFinite(depreciation)&&depreciation>0&&String(evidence||'').trim()&&useScope==='business_only'&&shareNumber===100&&activityCount===1&&activityName&&allocationBasis&&used==='yes'&&lawful==='yes'&&shan==='yes'&&m.expense_date){deductionApplied=true;deductionAmount=depreciation;status='deductible';reason='استهلاک واقعی ناشی از استفاده ابزار مخمّس یا ارثی، صرفاً برای کسب و یک فعالیت، با مبلغ و مدرک ثبت‌شده تأیید اولیه شد؛ مبلغ مستند طبق مسئله ۵۹۷ از درآمد همان دوره کسر می‌شود.';issues='۵۹۷';}\n";
 html=replaceOnce(html,marker,add+marker,'qualify documented business-only depreciation under issue 597');
 return html;
});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{
 s=s.replaceAll('2.38.25','2.38.26').replaceAll('versionCode 71','versionCode 72');
 s=s.split(/\r?\n/).map(line=>{
  if(line.includes('597 depreciation of taxed business tool with use evidence')||line.includes('597 depreciation of inherited business tool')||line.includes('597 depreciation asset is itself taxed property')||line.includes('597 business-only single activity remains candidate')) return line.replace("expected:'candidate_taxed_or_inherited_tool_depreciation'","expected:'deductible'").replace('597 business-only single activity remains candidate, never deduction','597 business-only single activity with documented amount is deductible');
  if(line.includes('Depreciation must remain a candidate and never be auto-deducted')) return "assert(html.includes('candidate_taxed_or_inherited_tool_depreciation') && html.includes('shareNumber===100') && html.includes('activityCount===1') && html.includes('deductionApplied=true'), 'Only fully documented, business-only, single-activity depreciation may be deducted');";
  return line;
 }).join('\n');
 return s;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 71; versionName '2.38.25'","versionCode 72; versionName '2.38.26'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.25')throw new Error('Unexpected package version '+p.version);p.version='2.38.26';return JSON.stringify(p,null,2)+'\n';});
console.log('Khoms 2.38.26 documented business depreciation patch applied');
