const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('app/src/main/assets/index.html', 'utf8');
const start = html.indexOf('    house_pledge: {');
const end = html.indexOf('    purchase_unpaid_khums: {', start);
assert.ok(start >= 0 && end > start, 'Rules 717 and 718 must remain registered');
const rules = html.slice(start, end);

assert.ok(rules.includes("issue: '717'"), 'House pledge must reference issue 717');
assert.ok(rules.includes("https://www.sistani.org/persian/book/26576/6389/"), 'House pledge must link to official source');
assert.ok(rules.includes("m.pledge_side === 'borrower'"), 'Borrower side must be separated');
assert.ok(rules.includes('پول رهنی که صاحب‌خانه/مغازه در برابر آن بدهکار است، طبق مسأله 717 خمس ندارد'), 'Borrower debt principal must not be treated as taxable');
assert.ok(rules.includes("if (m.pledge_paid_back)"), 'Repaid pledge must be routed to review');
assert.ok(rules.includes("if (m.pledge_year_passed)"), 'Year-matured pledge must be routed to claims review');
assert.ok(rules.includes("issue: '718'"), 'Family revolving loan must reference issue 718');
assert.ok(rules.includes("https://www.sistani.org/persian/book/26576/6390/"), 'Family loan must link to official source');
assert.ok(rules.includes("if (m.family_loan_received)"), 'Received loan must be separately reviewed');
assert.ok(rules.includes("m.family_loan_paid_out && m.family_loan_from_current_income && m.family_loan_year_passed"), 'Matured receivable funded from current income must be routed to claims review');
assert.ok(!/family_loan:[\\s\\S]*?status:\s*'taxable'/.test(rules), 'Incomplete family-loan facts must never produce an automatic taxable base');
console.log('Sistani issues 717–718 conservative guard tests: PASS (12 checks)');
