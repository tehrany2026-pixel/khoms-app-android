const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
for(const name of ['installmentSection','updateInstallmentReminder','createInstallments'])new Function(extract(name));
assert.ok(html.includes('reminderDaysBefore:3'));
assert.ok(html.includes('reminderDaysBefore'));
assert.ok(html.includes('updateInstallmentReminder'));
assert.ok(html.includes('upcoming=pl.installments.filter'));
assert.ok(html.includes('یادآور نزدیک سررسید'));
assert.ok(html.includes('در برنامه نمایش داده می‌شود'));
assert.ok(html.includes('Number(pl.reminderDaysBefore)>30'));
console.log('installment reminder tests: PASS (10 checks)');
