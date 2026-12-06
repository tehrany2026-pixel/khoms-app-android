const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8'),token='function showRule(ruleId) {';
assert.equal(html.split(token).length-1,1,'exactly one rule-source dialog implementation must exist');
const start=html.indexOf(token),end=html.indexOf('\nvar SOURCES =',start),fn=html.slice(start,end);
assert.ok(end>start,'dialog boundary must exist');
for(const part of ['ruleEngineStatus(rule)','esc(rule.title)','esc(rule.issue || rule.issues ||','esc(rule.desc ||','esc(rule.source ||','st.detail'])assert.ok(fn.includes(part),'missing dialog behavior: '+part);
assert.ok(html.includes('نسخه ۲٫۳۸٫۷۶'),'in-app version mismatch');
console.log('Rule source dialog regression: PASS (9 checks)');
