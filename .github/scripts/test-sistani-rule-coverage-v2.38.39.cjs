const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const ds=html.indexOf('var DECISION_RULES = {'),de=html.indexOf('\nfunction decisionFor',ds);
assert(ds>=0&&de>ds,'DECISION_RULES object missing');
let ruleSource=html.slice(ds+'var DECISION_RULES = '.length,de).trim();if(ruleSource.endsWith(';'))ruleSource=ruleSource.slice(0,-1);
const rules=vm.runInNewContext('('+ruleSource+')');
const optionValues=[...html.matchAll(/<option value=\\?"([^"\\]+)\\?"/g)].map(m=>m[1]);
const missing=Object.keys(rules).filter(k=>!optionValues.includes(k));
assert.deepEqual(missing,[],'Every Sistani decision rule must be selectable in the app');
for(const [key,rule] of Object.entries(rules)){assert.ok(rule.issue,'missing issue number for '+key);assert.ok(rule.source,'missing official source for '+key);}
const ms=html.indexOf('var MARJA_PROFILES = ['),me=html.indexOf('];',ms);
assert(ms>=0&&me>ms,'marja profile registry missing');
const profiles=vm.runInNewContext('('+html.slice(ms+'var MARJA_PROFILES = '.length,me)+'])');
assert.equal(profiles.find(x=>x.id==='sistani').status,'verified_partial');
assert.ok(profiles.filter(x=>x.id!=='sistani').every(x=>x.status==='not_verified'),'other marjas must remain blocked until independently verified');
assert.ok(html.includes("if (profile.id !== 'sistani') return null"));
const cs=html.indexOf('function calcYear()'),ce=html.indexOf('\nfunction ',cs+15);
assert.ok(html.slice(cs,ce).includes("marjaProfileFor(y.marja).id !== 'sistani'"),'calculation must block every unverified marja');
console.log('Sistani rule coverage and marja-isolation tests: PASS ('+Object.keys(rules).length+' rules, '+profiles.length+' marjas)');
