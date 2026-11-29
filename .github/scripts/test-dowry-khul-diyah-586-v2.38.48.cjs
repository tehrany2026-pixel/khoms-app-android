const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function rule(k,next){const a=html.indexOf('    '+k+': { title:'),b=html.indexOf('    '+next+': {',a);assert.ok(a>=0&&b>a,'missing '+k);return vm.runInNewContext('({'+html.slice(a,b).trim().replace(/,$/,'')+'}).'+k);}
for(const [key,next] of [['dowry','khul_compensation'],['khul_compensation','diyah'],['diyah','expense_asset']])assert.equal(rule(key,next).decide({}).status,'excluded');
for(const type of ['dowry','khul_compensation','diyah'])assert.ok(html.includes("when: '"+type+"', active: true"));
assert.ok(html.includes('value=\\\"khul_compensation\\\"')&&html.includes("khul_compensation: 'عوض خلع'"));
assert.ok(html.includes('\\u0639\\u0648\\u0636 \\u062E\\u0644\\u0639'));
console.log('Sistani issue 586 dowry, khul and diyah tests: PASS (12 checks)');
