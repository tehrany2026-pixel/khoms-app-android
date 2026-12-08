'use strict';
const fs = require('node:fs');
const p = 'engines/khamenei.js';
let s = fs.readFileSync(p, 'utf8');
const old = "function calculateKhamenei(input) {\n  if (!input || !Array.isArray(input.incomes) || !Array.isArray(input.expenses) || (input.debts !== undefined && !Array.isArray(input.debts)))\n    return review('annual_ledger', 'دفتر درآمد و هزینه کامل نیست.');";
const next = old + "\n  // Fail closed until the UI adapter has explicitly audited every source item.\n  // Empty arrays alone are not evidence that assets/receivables were reviewed.\n  if (input.sourceAuditComplete !== true || input.unsupportedItemCount !== 0)\n    return review('source_scope_incomplete', 'پیش از صدور نتیجه، تطبیق همه اقلام پرونده با قواعد مستقل این مرجع باید تکمیل شود؛ اقلام پشتیبانی‌نشده یا ممیزی‌نشده اجازه محاسبه قطعی نمی‌دهند.');";
if (s.includes("source_scope_incomplete")) { console.log('v2.38.173 Khamenei scope gate already present'); process.exit(0); }
if (!s.includes(old)) throw new Error('Khamenei calculateKhamenei anchor mismatch');
fs.writeFileSync(p, s.replace(old, next));
for (const file of ['engines/tests/khamenei.test.cjs', '.github/scripts/test-khamenei-expanded-rules-167.cjs']) {
  let t = fs.readFileSync(file, 'utf8');
  if (file.endsWith('khamenei.test.cjs')) {
    t = t.replace('let r = calculateKhamenei({\n  incomes:', 'let r = calculateKhamenei({\n  sourceAuditComplete: true, unsupportedItemCount: 0,\n  incomes:');
    t = t.replace('calculateKhamenei({ incomes: [{ amount: 1, periodValid: false }], expenses: [] })', 'calculateKhamenei({ sourceAuditComplete: true, unsupportedItemCount: 0, incomes: [{ amount: 1, periodValid: false }], expenses: [] })');
    t = t.replace('calculateKhamenei({ incomes: [], expenses: [], debts: {} })', 'calculateKhamenei({ sourceAuditComplete: true, unsupportedItemCount: 0, incomes: [], expenses: [], debts: {} })');
  } else {
    t = t.replace('K.calculateKhamenei({incomes:[{amount:1000,periodValid:true}]', 'K.calculateKhamenei({sourceAuditComplete:true,unsupportedItemCount:0,incomes:[{amount:1000,periodValid:true}]');
    t = t.replace('K.calculateKhamenei({incomes:[],expenses:[],capitalAssets:{}})', 'K.calculateKhamenei({sourceAuditComplete:true,unsupportedItemCount:0,incomes:[],expenses:[],capitalAssets:{}})');
  }
  fs.writeFileSync(file, t);
}
console.log('v2.38.173 Khamenei scope gate applied');
