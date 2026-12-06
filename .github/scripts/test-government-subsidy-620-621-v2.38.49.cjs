const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const a=html.indexOf("    government_subsidy: { title:"),b=html.indexOf("    khul_compensation: {",a);assert.ok(a>=0&&b>a);
const rule=vm.runInNewContext('({'+html.slice(a,b).trim().replace(/,$/,'')+'}).government_subsidy');
function d(m){return rule.decide(m);}
let r=d({subsidy_account_kind:'ordinary',subsidy_withdrawn:'no',subsidy_credit_used_for_purchase:'no'});assert.equal(r.status,'excluded');
r=d({subsidy_account_kind:'ordinary',subsidy_credit_used_for_purchase:'yes',subsidy_purchase_mouna:'yes',amount:5000});assert.equal(r.status,'excluded');
r=d({subsidy_account_kind:'ordinary',subsidy_credit_used_for_purchase:'yes',subsidy_purchase_mouna:'no',amount:5000});assert.equal(r.status,'taxable');assert.equal(r.base,5000);
r=d({subsidy_account_kind:'ordinary',subsidy_credit_used_for_purchase:'no',subsidy_withdrawn:'yes',subsidy_remaining:'yes',amount:5000});assert.equal(r.status,'taxable');assert.equal(r.base,5000);
r=d({subsidy_account_kind:'ordinary',subsidy_credit_used_for_purchase:'no',subsidy_withdrawn:'yes',subsidy_remaining:'no',subsidy_spent_mouna:'yes',amount:5000});assert.equal(r.status,'excluded');
r=d({subsidy_account_kind:'ordinary',subsidy_credit_used_for_purchase:'no',subsidy_withdrawn:'yes',subsidy_remaining:'no',subsidy_spent_mouna:'no',amount:5000});assert.equal(r.status,'taxable');
r=d({subsidy_account_kind:'investment',subsidy_bank_agency:'yes',subsidy_valid_contracts:'yes',subsidy_invested_same_year:'yes',subsidy_split_recorded:'yes'});assert.equal(r.status,'excluded');
r=d({subsidy_account_kind:'investment',subsidy_bank_agency:'yes',subsidy_valid_contracts:'yes',subsidy_invested_same_year:'yes',subsidy_split_recorded:'no'});assert.equal(r.status,'review');
r=d({subsidy_account_kind:'investment',subsidy_bank_agency:'no',subsidy_credit_used_for_purchase:'no',subsidy_withdrawn:'no'});assert.equal(r.status,'excluded');
r=d({subsidy_account_kind:'ordinary',subsidy_credit_used_for_purchase:'no',subsidy_withdrawn:'yes',subsidy_remaining:'',amount:5000});assert.equal(r.status,'review');
assert.ok(html.includes("when: 'government_subsidy', active: true"));
assert.ok(html.includes('governmentSubsidyReviewFieldsHtml()')&&html.includes('data-decision-group="government-subsidy"'));
for(const id of ['m_subsidy_account_kind','m_subsidy_bank_agency','m_subsidy_valid_contracts','m_subsidy_invested_same_year','m_subsidy_split_recorded','m_subsidy_withdrawn','m_subsidy_credit_used_for_purchase','m_subsidy_purchase_mouna','m_subsidy_remaining','m_subsidy_spent_mouna'])assert.ok(html.includes(id),'missing '+id);
console.log('Sistani government subsidy issues 620–621 tests: PASS (24 checks)');
