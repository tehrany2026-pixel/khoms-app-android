const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const start=html.indexOf("    gift: { title:"),end=html.indexOf("    inheritance: {",start);assert.ok(start>=0&&end>start,'gift rule present');
const rule=vm.runInNewContext('({'+html.slice(start,end).trim().replace(/,$/,'')+'}).gift');
function d(m){return rule.decide(m);}
let r=d({gift_receipt_status:'no',gift_remaining_status:'yes',amount:1000});assert.equal(r.status,'excluded');
r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',amount:1000});assert.equal(r.status,'taxable');assert.equal(r.base,1000);
r=d({gift_receipt_status:'yes',gift_remaining_status:'no',gift_spent_as_mouna:'yes',amount:1000});assert.equal(r.status,'excluded');
r=d({gift_receipt_status:'yes',gift_remaining_status:'no',gift_spent_as_mouna:'no',amount:1000});assert.equal(r.status,'taxable');assert.equal(r.base,1000);
r=d({gift_receipt_status:'yes',gift_remaining_status:'no',gift_spent_as_mouna:'',amount:1000});assert.equal(r.status,'review');
r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',gift_use_kind:'cash_or_other',amount:0,market_value:9000});assert.equal(r.status,'review','generic market value must not replace gift value');
r=d({gift_receipt_status:'yes',gift_remaining_status:'yes',is_dowry_or_diyah:true,amount:1000});assert.equal(r.status,'excluded');
r=d({gift_receipt_status:'',gift_remaining_status:'yes',amount:1000});assert.equal(r.status,'review');
assert.ok(html.includes("when: 'gift', active: true"));
assert.ok(html.includes('giftReviewFieldsHtml()')&&html.includes('data-decision-group="gift"'));
for(const id of ['m_gift_receipt_status','m_gift_remaining_status','m_gift_spent_as_mouna'])assert.ok(html.includes(id));
assert.ok(!html.includes('base: m.market_value || m.amount'),'no market-value fallback remains in gift decision rule');
assert.ok(html.includes('فقط برای بخش باقی‌مانده یا مصرف‌شده در غیرمؤونه'));
console.log('Sistani gift issues 584–585 tests: PASS (18 checks)');
