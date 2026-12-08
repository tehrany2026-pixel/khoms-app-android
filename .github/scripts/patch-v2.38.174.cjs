'use strict';
const fs=require('node:fs');
const p='engines/khamenei.js';let s=fs.readFileSync(p,'utf8');
const old="  if (input.sourceAuditComplete !== true || input.unsupportedItemCount !== 0)\n    return review('source_scope_incomplete', 'پیش از صدور نتیجه، تطبیق همه اقلام پرونده با قواعد مستقل این مرجع باید تکمیل شود؛ اقلام پشتیبانی‌نشده یا ممیزی‌نشده اجازه محاسبه قطعی نمی‌دهند.');\n  for(const key of ['capitalAssets','receivables','familyFunds','householdGoods','agriculturalProducts','specialItems','corporateEntities']) if(input[key]!==undefined&&!Array.isArray(input[key])) return review('annual_special_ledger','فهرست دارایی‌ها و اقلام ویژه باید به‌صورت فهرست معتبر ثبت شود.');";
const next="  const requiredLedgers=['debts','capitalAssets','receivables','familyFunds','householdGoods','agriculturalProducts','specialItems','corporateEntities'];\n  if (input.sourceAuditComplete !== true || input.unsupportedItemCount !== 0 || requiredLedgers.some(key=>!Array.isArray(input[key])))\n    return review('source_scope_incomplete', 'پیش از صدور نتیجه، ممیزی همه دفترهای بدهی، سرمایه، مطالبات، صندوق خانوادگی، لوازم، محصولات کشاورزی، اقلام ویژه و شرکت‌ها باید صریحاً تکمیل شود؛ فهرست خالیِ تأییدشده با فهرست ثبت‌نشده یکسان نیست.');";
if(!s.includes('requiredLedgers')){if(!s.includes(old))throw new Error('scope gate anchor mismatch');s=s.replace(old,next);fs.writeFileSync(p,s);}
const files=['engines/tests/khamenei.test.cjs','.github/scripts/test-khamenei-expanded-rules-167.cjs','.github/scripts/test-khamenei-scope-gate-173.cjs'];
for(const f of files){let t=fs.readFileSync(f,'utf8');
 if(f.endsWith('khamenei.test.cjs')){
  t=t.replace('sourceAuditComplete: true, unsupportedItemCount: 0,\n  incomes:',"sourceAuditComplete: true, unsupportedItemCount: 0,\n  debts: [], capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [],\n  incomes:");
  t=t.replace('sourceAuditComplete: true, unsupportedItemCount: 0, incomes:', 'sourceAuditComplete: true, unsupportedItemCount: 0, debts: [], capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes:');
 } else if(f.endsWith('expanded-rules-167.cjs')){
  t=t.replace('sourceAuditComplete:true,unsupportedItemCount:0,incomes:', 'sourceAuditComplete:true,unsupportedItemCount:0,debts:[],capitalAssets:[],receivables:[],familyFunds:[],householdGoods:[],agriculturalProducts:[],corporateEntities:[],incomes:');
  t=t.replace('sourceAuditComplete:true,unsupportedItemCount:0,incomes:[],expenses:[],capitalAssets:{}', 'sourceAuditComplete:true,unsupportedItemCount:0,debts:[],capitalAssets:{},receivables:[],familyFunds:[],householdGoods:[],agriculturalProducts:[],specialItems:[],corporateEntities:[],incomes:[],expenses:[]');
 } else {
  t=t.replace("const valid = { incomes:","const valid = { debts: [], capitalAssets: [], receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes:");
  t=t.replace("{ sourceAuditComplete: true, unsupportedItemCount: 0, incomes: [], expenses: [], capitalAssets: {} }","{ sourceAuditComplete: true, unsupportedItemCount: 0, debts: [], capitalAssets: {}, receivables: [], familyFunds: [], householdGoods: [], agriculturalProducts: [], specialItems: [], corporateEntities: [], incomes: [], expenses: [] }");
  t=t.replace("assert.equal(r.code, 'annual_special_ledger');","assert.equal(r.code, 'source_scope_incomplete');");
  const loop="const ledgerKeys = ['debts','capitalAssets','receivables','familyFunds','householdGoods','agriculturalProducts','specialItems','corporateEntities'];\nfor (const key of ledgerKeys) {\n  const incomplete = { ...valid, sourceAuditComplete: true, unsupportedItemCount: 0 };\n  delete incomplete[key];\n  r = calculateKhamenei(incomplete);\n  assert.equal(r.status, 'review', key + ' must be explicitly audited');\n  assert.equal(r.code, 'source_scope_incomplete');\n}\n";
  if(!t.includes('const ledgerKeys ='))t=t.replace("r = calculateKhamenei({ ...valid, sourceAuditComplete: true, unsupportedItemCount: 0 });",loop+"r = calculateKhamenei({ ...valid, sourceAuditComplete: true, unsupportedItemCount: 0 });");
  t=t.replace('PASS (10 assertions)','PASS (26 assertions)').replace('PASS (12 assertions)','PASS (26 assertions)');
 }
 fs.writeFileSync(f,t);
}
console.log('v2.38.174 required-ledger gate applied');