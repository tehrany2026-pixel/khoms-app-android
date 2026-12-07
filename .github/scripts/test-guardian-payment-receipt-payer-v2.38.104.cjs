'use strict';
const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){const marker='function '+name+'(';const start=html.indexOf(marker);assert(start>=0,'missing '+name);const brace=html.indexOf('{',start);let depth=0,q='',esc=false;for(let i=brace;i<html.length;i++){const c=html[i];if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===q)q='';continue;}if(c==='"'||c==="'"||c==='\x60'){q=c;continue;}if(c==='{')depth++;else if(c==='}'&&--depth===0)return html.slice(start,i+1);}throw new Error('unclosed '+name);}
function run(guardian){
 const y={id:'y1',result:{khoms:100,audit:{paymentBlocked:false,unresolvedReviewCount:0}},fiscalFoundationAudit:{paymentResponsibility:guardian?'guardian':'owner'},cashPayments:[],installmentPlan:{total:100,installments:[{id:'i1',amount:100,paidAmount:0,paidDate:null,paymentHistory:[]}]}};
 const p={id:'p1',name:guardian?'Child owner':'Adult owner',years:[y]};
 const prompts=guardian?['100','2026-12-07','Legal guardian','Office','Bank transfer','TRX-1','receipt']:['100','2026-12-07','Office','Bank transfer','TRX-1','receipt'];
 let shown='';
 const c={db:{people:[p]},state:{personId:'p1',yearId:'y1'},prompt:(m,d)=>prompts.shift()??d,alert:m=>{throw new Error(m)},localDateString:()=> '2026-12-07',normalizeNumericText:x=>x,save:()=>true,app(){},showPaymentReceipt:id=>shown=id,Date,Math,Number,String,Array,JSON};
 vm.createContext(c);vm.runInContext(extract('payInstallment'),c);c.payInstallment('i1');
 assert.equal(y.installmentPlan.installments[0].paymentHistory[0].payer,guardian?'Legal guardian':'Adult owner');assert(shown,'installment receipt opens');
 const y2={id:'y2',result:{khoms:100,audit:{paymentBlocked:false,unresolvedReviewCount:0}},fiscalFoundationAudit:{paymentResponsibility:guardian?'guardian':'owner'},cashPayments:[]};
 p.years=[y2];c.state.yearId='y2';
 const prompts2=guardian?['2026-12-07','Legal guardian','Office','Bank transfer','TRX-2','receipt']:['2026-12-07','Office','Bank transfer','TRX-2','receipt'];
 c.prompt=(m,d)=>prompts2.shift()??d;vm.runInContext(extract('registerCashPayment'),c);c.registerCashPayment();
 assert.equal(y2.cashPayments[0].payer,guardian?'Legal guardian':'Adult owner');assert(shown,'cash receipt opens');
}
run(true);run(false);
console.log('Guardian payment receipt payer: PASS (cash and installments; adult receipts unchanged)');
