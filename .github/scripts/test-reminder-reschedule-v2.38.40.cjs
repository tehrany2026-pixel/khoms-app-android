const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const marker='function syncInstallmentReminders(';
const start=html.indexOf(marker);assert.ok(start>=0,'sync function exists');
const brace=html.indexOf('{',start);let depth=0,quote='',escape=false,end=-1;
for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0){end=i+1;break;}}
assert.ok(end>0,'sync function is balanced');const fn=html.slice(start,end);new Function(fn);
assert.ok(fn.includes('if(trigger<=Date.now()){bridge.cancelReminder(id);return;}'));
assert.ok(!fn.includes('Date.now()+60000'));
assert.ok(fn.includes('bridge.cancelReminder(id)'));
assert.ok(fn.includes('bridge.scheduleReminder'));
assert.ok(fn.includes('if(paid){bridge.cancelReminder(id);return;}'));
assert.ok(fn.includes('due<=Date.now()'));
console.log('installment reminder scheduling edge-case tests: PASS (8 checks)');
