const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,quote='',escape=false;for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw Error('unclosed '+name);}
const ctx={Set};vm.createContext(ctx);vm.runInContext(extract('decisionGroupsForType'),ctx);vm.runInContext(extract('typeName'),ctx);
assert.deepEqual(Array.from(ctx.decisionGroupsForType('expense_asset')),['expense-qualification']);
assert.deepEqual(Array.from(ctx.decisionGroupsForType('کفن')),['special-khums']);
assert.equal(ctx.typeName('expense_asset'),'مال خریداری‌شده و استفاده‌نشده');
assert.equal(ctx.typeName('annual_saving'),'مال باقی‌مانده به علت قناعت');
assert.equal(ctx.typeName('کفن'),'کفن');
assert.ok(html.includes('value=\\\"expense_asset\\\"'));
assert.ok(html.includes('value=\\\"annual_saving\\\"'));
assert.ok(html.includes('value=\\\"کفن\\\"'));
assert.ok(html.includes('expense_asset_year_end_value')&&html.includes('kafan_year_end_value')&&html.includes('kafan_social_status'));
console.log('issue 604/606/611 item-selector and form reachability tests: PASS (10 checks)');
