const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const rs=html.indexOf("    gift: { title:"),re=html.indexOf("    inheritance: {",rs);const rule=vm.runInNewContext('({'+html.slice(rs,re).trim().replace(/,$/,'')+'}).gift');
const start=html.indexOf('function decisionFor('),brace=html.indexOf('{',start);let depth=0,quote='',escape=false,end=-1;
for(let i=brace;i<html.length;i++){const c=html[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue;}if(c==='"'||c==="'"||c.charCodeAt(0)===96){quote=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0){end=i+1;break;}}
assert.ok(end>0,'decisionFor function exists');
const ctx={DECISION_RULES:{gift:rule},Object};vm.createContext(ctx);vm.runInContext(html.slice(start,end),ctx);
let r=ctx.decisionFor('gift',{received_and_owned:true,remaining_at_year_end:true,amount:2500});assert.equal(r.status,'review','legacy remaining gift type is unknown and must be reclassified');
r=ctx.decisionFor('gift',{received_and_owned:true,remaining_at_year_end:false,used_as_expense:true,amount:2500});assert.equal(r.status,'excluded','legacy gift clearly spent on muuna migrates');
r=ctx.decisionFor('gift',{received_and_owned:true,remaining_at_year_end:false,used_as_expense:false,amount:2500});assert.equal(r.status,'review','legacy non-muuna spending is not guessed');
r=ctx.decisionFor('gift',{received_and_owned:false,remaining_at_year_end:false,amount:2500});assert.equal(r.status,'review','unreceived legacy state remains unresolved');
r=ctx.decisionFor('gift',{gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',received_and_owned:false,remaining_at_year_end:false,amount:1000});assert.equal(r.status,'taxable','new explicit facts and gift type take precedence over legacy flags');
assert.ok(html.includes('m.gift_receipt_status === undefined && m.received_and_owned === true'));
assert.ok(/version: '2026-\d{2}-\d{2}-sistani-fiscal-ledger-2\.38\.\d+'/.test(html));
console.log('legacy gift migration tests: PASS (12 checks)');
