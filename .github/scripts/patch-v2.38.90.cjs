'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
const anchor="  function addUnresolved(item,reason){unresolved.push({itemId:item&&item.id||'',reason:reason});}\n";
if(html.split(anchor).length!==2)throw new Error('Income ledger unresolved helper anchor must occur exactly once');
const addition=anchor+`  // Invalid amounts must never be silently converted to zero in the fiscal ledger.
  var rawIncomeItems=incomes.slice();
  incomes=[];
  rawIncomeItems.forEach(function(it){
    var raw=it.amount, amount=Number(raw);
    if(raw===undefined||raw===null||String(raw).trim()===''||!Number.isFinite(amount)||amount<=0){
      addUnresolved(it,'مبلغ درآمد ثبت‌شده معتبر نیست؛ مبلغ باید عددی و بیشتر از صفر باشد. این درآمد تا اصلاح مبلغ وارد محاسبه نمی‌شود.');
      return;
    }
    incomes.push(it);
  });
`;
html=html.replace(anchor,addition);
fs.writeFileSync(path,html);
console.log('Fiscal ledger now blocks missing, non-numeric, zero and negative income amounts.');
