const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const hits=[...html.matchAll(/function showRule\\(ruleId\\) \\{/g)];
assert.equal(hits.length,1,'exactly one rule-source dialog implementation must exist');
const end=html.indexOf('\\nvar SOURCES =',hits[0].index),fn=html.slice(hits[0].index,end);
assert.ok(end>hits[0].index,'dialog boundary must exist');
for(const part of ['ruleEngineStatus(rule)','esc(rule.title)','esc(rule.issue || rule.issues ||','esc(rule.desc ||','esc(rule.source ||','st.detail'])assert.ok(fn.includes(part),'missing dialog behavior: '+part);
assert.ok(html.includes('نسخه ۲٫۳۸٫۷۶'),'in-app version mismatch');
console.log('Rule source dialog regression: PASS (8 checks)');
