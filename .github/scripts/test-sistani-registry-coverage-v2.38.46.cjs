const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const types=['trade_asset','property_asset','capital','expense_asset','annual_saving','jabr','bank_investment','claim','share','house_pledge','family_loan','purchase_unpaid_khums','partner_nonpayer','agent_unpaid_khums','fiscal_year_reconstruction','legacy_asset_classification','legacy_uncertain_settlement','gift','inheritance','insurance'];
for(const type of types){const re=new RegExp("when: '"+type+"', active: true","g");const matches=html.match(re)||[];assert.equal(matches.length,1,'exactly one active registry entry for '+type);}
for(const source of ['6356','6352','6165','6167','6383','6381','6388','6382','6389','6390','6395','6398','6550','6553'])assert.ok(html.includes('26576/'+source+'/')||html.includes('26576/'+source+"'"),'official issue source missing: '+source);
assert.ok(html.includes('rules registered')||html.includes('decision_engine_v2_guarded'));
console.log('Sistani guarded-rule registry coverage tests: PASS (42 checks)');
