'use strict';
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function replaceOnce(p,oldText,newText){let s=read(p);if(s.includes(newText))return;if(!s.includes(oldText))throw new Error(p+' patch anchor missing: '+oldText.slice(0,100));write(p,s.replace(oldText,newText));}
// Reject absent amounts instead of allowing Number(null) / Number('') to become zero.
const adapter='engines/khamenei-adapter.js';
let a=read(adapter);
if(!a.includes('function validAmount(')){
  const actual=a.match(/  function isoValid\(v\)\{[^\n]+\n/);
  if(!actual)throw new Error('Khamenei adapter date validation anchor missing');
  a=a.replace(actual[0],actual[0]+"  function validAmount(value){if(value===null||value===undefined||(typeof value==='string'&&value.trim()===''))return false;const n=typeof value==='number'?value:Number(value);return Number.isFinite(n)&&n>=0;}\n");
}
a=a.replace("!Number.isFinite(Number(x.amount))||Number(x.amount)<0","!validAmount(x.amount)");
a=a.replace('مبلغ یا تاریخ مالکیت یکی از درآمدها معتبر نیست.','مبلغ یا تاریخ مالکیت یکی از درآمدها معتبر نیست؛ مبلغ خالی را نمی‌توان صفر فرض کرد.');
replaceOnce(adapter,"      eligibleExpenses.push({id:item.id,amount:Number(item.amount),eligible:true,periodValid:true});","      if(!validAmount(item.amount))return review('expense_amount','مبلغ هزینه خالی یا نامعتبر است؛ محاسبه متوقف شد.',[{id:item.id}]);\n      eligibleExpenses.push({id:item.id,amount:Number(item.amount),eligible:true,periodValid:true});");
write(adapter,a);
fs.copyFileSync(adapter,'app/src/main/assets/khamenei-adapter.js');
const test='engines/tests/khamenei-adapter.test.cjs';
const needle="r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی'},[income('i1','2024-02-30','periodic_income')],helpers);\nassert.equal(r.status,'review');assert.equal(r.code,'income_data');\n";
let t=read(test);
if(!t.includes('Empty/null/whitespace amounts')){
 if(!t.includes(needle))throw new Error('Khamenei adapter test insertion anchor missing');
 t=t.replace(needle,needle+`// Empty/null/whitespace amounts must never be coerced to zero.
for(const bad of ['', '   ', null, undefined, NaN, -1]){
  r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[{...income('bad-income','2024-02-01'),amount:bad}],helpers);
  assert.equal(r.status,'review');assert.equal(r.code,'income_data');
}
for(const bad of ['', '   ', null, undefined, NaN, -1]){
  r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),{...expense('bad-expense','2024-06-01'),amount:bad}],helpers);
  assert.equal(r.status,'review');assert.equal(r.code,'expense_amount');
}
r=buildKhameneiPeriods({khameneiSourceAuditConfirmed:true,calendar:'میلادی',startISO:'2024-01-01',fiscalProfile:'employed'},[income('i1','2024-02-01'),{...expense('zero-expense','2024-06-01'),amount:0}],helpers);
assert.equal(r.status,'ready');assert.equal(r.periods[0].input.expenses[0].amount,0);
`+needle);
}
t=t.replace('Khamenei production adapter: PASS (25 assertions)','Khamenei production adapter: PASS (missing-amount fail-closed guards)');
write(test,t);
// Version and metadata bump.
let pkg=JSON.parse(read('package.json'));pkg.version='2.38.178';write('package.json',JSON.stringify(pkg,null,2)+'\n');
for(const p of ['app/build.gradle','android/app/build.gradle'])replaceOnce(p,"versionCode 220; versionName '2.38.177'","versionCode 221; versionName '2.38.178'");
replaceOnce('app/src/main/assets/index.html',"version: '2026-12-08-sistani-fiscal-ledger-2.38.177'","version: '2026-12-09-sistani-fiscal-ledger-2.38.178'");
let v=read('scripts/validate-source.cjs').replaceAll("versionCode 220; versionName '2.38.177'","versionCode 221; versionName '2.38.178'").replaceAll("'2.38.177'","'2.38.178'").replaceAll('Khoms 2.38.177 source validation: PASS','Khoms 2.38.178 source validation: PASS');write('scripts/validate-source.cjs',v);
let smoke=read('.github/scripts/smoke-test-android.sh').replaceAll('versionName=2.38.177','versionName=2.38.178');write('.github/scripts/smoke-test-android.sh',smoke);
for(const name of fs.readdirSync('.github/scripts').filter(x=>x.startsWith('test-')&&x.endsWith('.cjs'))){const p='.github/scripts/'+name;let s=read(p);s=s.replaceAll('2\\.38\\.177','2\\.38\\.178').replaceAll('2.38.177','2.38.178').replaceAll('versionCode 220','versionCode 221').replaceAll('2026-12-08-sistani-fiscal-ledger-2.38.177','2026-12-09-sistani-fiscal-ledger-2.38.178');write(p,s);}
replaceOnce('.github/scripts/test-sistani-rule-version-v2.38.96.cjs','2026-12-08-sistani-fiscal-ledger-2.38.178','2026-12-09-sistani-fiscal-ledger-2.38.178');
console.log('Khoms v2.38.178 patch applied');
