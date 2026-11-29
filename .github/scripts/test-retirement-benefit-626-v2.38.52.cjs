const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function get(k,next,ctx={}){const a=html.indexOf('    '+k+': { title:'),b=html.indexOf('    '+next+': {',a);assert.ok(a>=0&&b>a,'missing '+k);return vm.runInNewContext('({'+html.slice(a,b).trim().replace(/,$/,'')+'}).'+k,ctx);}
const insurance=get('insurance','retirement_benefit'),ctx={decisionFor:(type,m)=>insurance.decide(m)},rule=get('retirement_benefit','second_home',ctx);
function d(m){return rule.decide(m);}
let r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'yes',retirement_withdrawn:'no',retirement_credit_used_for_purchase:'no',amount:6000});assert.equal(r.status,'excluded');
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'no',retirement_remaining:'yes',amount:6000});assert.equal(r.status,'taxable');assert.equal(r.base,6000);
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'yes',retirement_credit_transfer:'no',retirement_remaining:'yes',amount:6000});assert.equal(r.status,'taxable');assert.ok(r.reason.includes('ارث نیست'));
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'no',retirement_remaining:'no',retirement_spent_mouna:'yes',amount:6000});assert.equal(r.status,'excluded');
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'no',retirement_remaining:'no',retirement_spent_mouna:'no',amount:6000});assert.equal(r.status,'taxable','retirement income spent outside muuna remains taxable');
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'yes',retirement_withdrawn:'yes',retirement_credit_used_for_purchase:'yes',retirement_purchase_remaining:'no',retirement_purchase_mouna:'no',amount:6000});assert.equal(r.status,'taxable');
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'yes',retirement_withdrawn:'yes',retirement_credit_used_for_purchase:'yes',retirement_purchase_remaining:'yes',amount:6000});assert.equal(r.status,'taxable');
r=d({retirement_contract_type:'insurance',retirement_beneficiary_after_death:'no',retirement_credit_transfer:'yes',retirement_withdrawn:'yes',retirement_credit_used_for_purchase:'yes',retirement_purchase_remaining:'no',retirement_purchase_mouna:'yes',amount:6000});assert.equal(r.status,'excluded');
r=d({retirement_contract_type:'loan'});assert.equal(r.status,'review');assert.ok(r.reason.includes('مطالبات'));
r=d({retirement_contract_type:'',amount:6000});assert.equal(r.status,'review');
assert.ok(html.includes("when: 'retirement_benefit', active: true"));
assert.ok(html.includes('retirementBenefitReviewFieldsHtml()')&&html.includes('data-decision-group="retirement-benefit"'));
for(const id of ['m_retirement_contract_type','m_retirement_credit_transfer','m_retirement_withdrawn','m_retirement_credit_used_for_purchase','m_retirement_purchase_remaining','m_retirement_purchase_mouna','m_retirement_remaining','m_retirement_beneficiary_after_death'])assert.ok(html.includes(id),'missing '+id);
assert.ok(html.includes("!need('m_retirement_credit_used_for_purchase'"));
console.log('Sistani retirement benefit issue 626 tests: PASS (20 checks)');
