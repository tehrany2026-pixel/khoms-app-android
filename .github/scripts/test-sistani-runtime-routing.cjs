'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(process.cwd(),'app/src/main/assets/index.html'),'utf8');
function extract(start,end){const a=html.indexOf(start);assert(a>=0,'missing source anchor '+start);const b=html.indexOf(end,a);assert(b>a,'missing source end '+end);return html.slice(a,b);}
const rulesSource=extract('var DECISION_RULES = {','\n};')+'\n};';
const decisionSource=extract('function decisionFor(type, meta, amount)','\n// Independent marja profiles');
const context={Object,Number,Math,String,Array,Set};
vm.runInNewContext(rulesSource+'\n'+decisionSource+'\nthis.decide=decisionFor;this.decisionTypes=Object.keys(DECISION_RULES);',context);
const decide=(type,meta,amount)=>context.decide(type,meta,amount);
const independent=require(path.join(process.cwd(),'engines/sistani-special-717-718.js'));
function parity(name,ui,ref,status,base){
 assert.equal(ui.status,status,name+' production status');
 assert.equal(ref.status,status,name+' independent status');
 if(base!==undefined){assert.equal(ui.base,base,name+' production base');assert.equal(ref.base,base,name+' independent base');}
}
parity('717 collectible pledge',decide('house_pledge',{pledge_side:'payer',pledge_source:'current_income',pledge_year_passed:'yes',pledge_paid_back:'no',pledge_collectible_now:'yes'},2500000),independent.housePledge717({side:'payer',source:'current_income',yearPassed:'yes',returned:'no',collectibleNow:'yes',amount:2500000}),'taxable',2500000);
parity('717 deferred pledge',decide('house_pledge',{pledge_side:'payer',pledge_source:'current_income',pledge_year_passed:'yes',pledge_paid_back:'no',pledge_collectible_now:'no',pledge_claim_method:'defer'},2500000),independent.housePledge717({side:'payer',source:'current_income',yearPassed:'yes',returned:'no',collectibleNow:'no',claimMethod:'defer',amount:2500000}),'deferred_receivable');
parity('717 cash-valued pledge',decide('house_pledge',{pledge_side:'payer',pledge_source:'current_income',pledge_year_passed:'yes',pledge_paid_back:'no',pledge_collectible_now:'no',pledge_claim_method:'cash',pledge_claim_cash_value:1800000},2500000),independent.housePledge717({side:'payer',source:'current_income',yearPassed:'yes',returned:'no',collectibleNow:'no',claimMethod:'cash',cashValue:1800000,amount:2500000}),'taxable',1800000);
parity('717 returned pledge',decide('house_pledge',{pledge_side:'payer',pledge_source:'current_income',pledge_year_passed:'yes',pledge_paid_back:'yes',pledge_returned_spent_mouna:'no',pledge_returned_remaining:200000,pledge_returned_spent_nonmouna_amount:100000},2500000),independent.housePledge717({side:'payer',source:'current_income',yearPassed:'yes',returned:'yes',spentOnMouna:'no',returnedRemaining:200000,spentNonMouna:100000,amount:2500000}),'taxable',300000);
parity('717 landlord profit',decide('house_pledge',{pledge_side:'borrower',pledge_profit_earned:'yes',pledge_profit_remaining:400000},2500000),independent.housePledge717({side:'borrower',profitEarned:'yes',profitRemaining:400000}),'taxable',400000);
parity('717 landlord no profit',decide('house_pledge',{pledge_side:'borrower',pledge_profit_earned:'no'},2500000),independent.housePledge717({side:'borrower',profitEarned:'no'}),'excluded');
parity('718 previous-year share',decide('family_loan',{family_loan_direction:'received',family_loan_contribution_source:'current_income',family_loan_prior_year_claim:1200000,family_loan_current_year_claim:600000,family_loan_actual_loan:8200000},10000000),independent.familyLoan718({direction:'received',source:'current_income',priorYearClaim:1200000,currentYearClaim:600000,actualLoan:8200000,amount:10000000}),'taxable',1200000);
parity('718 current-year share and loan only',decide('family_loan',{family_loan_direction:'received',family_loan_contribution_source:'current_income',family_loan_prior_year_claim:0,family_loan_current_year_claim:600000,family_loan_actual_loan:9400000},10000000),independent.familyLoan718({direction:'received',source:'current_income',priorYearClaim:0,currentYearClaim:600000,actualLoan:9400000,amount:10000000}),'excluded');
parity('718 paid-out claim collectible',decide('family_loan',{family_loan_direction:'paid_out',family_loan_contribution_source:'current_income',family_loan_year_passed:'yes',family_loan_collectible_now:'yes'},900000),independent.familyLoan718({direction:'paid_out',source:'current_income',yearPassed:'yes',collectibleNow:'yes',amount:900000}),'taxable',900000);
const mismatch=decide('family_loan',{family_loan_direction:'received',family_loan_contribution_source:'current_income',family_loan_prior_year_claim:1200000,family_loan_current_year_claim:600000,family_loan_actual_loan:8000000},10000000);
assert.equal(mismatch.status,'review','718 total mismatch must block calculation');
const metaStart=html.indexOf('var ITEM_META_INPUTS=');
assert(metaStart>=0,'metadata persistence map missing');
const metaEnd=html.indexOf(';',metaStart);
const metaCtx={};
vm.runInNewContext(html.slice(metaStart,metaEnd+1)+'\nthis.keys=Object.keys(ITEM_META_INPUTS);',metaCtx);
['pledge_side','pledge_source','pledge_year_passed','pledge_paid_back','pledge_collectible_now','pledge_claim_cash_value','pledge_claim_method','pledge_profit_earned','pledge_profit_remaining','family_loan_direction','family_loan_contribution_source','family_loan_year_passed','family_loan_prior_year_claim','family_loan_current_year_claim','family_loan_actual_loan','family_loan_collectible_now','family_loan_claim_cash_value','family_loan_claim_method'].forEach(k=>assert(metaCtx.keys.includes(k),'metadata key must persist: '+k));
const profilesSource=extract('var MARJA_PROFILES = [','\nfunction marjaProfileFor');
const profileFnSource=extract('function marjaProfileFor','\nfunction marjaOptions');
const ruleFnSource=extract('function ruleFor(marja, type)','\nfunction sourceRegistry');
const calcSource=extract('function calcYear()','\nfunction createInstallments');
function runProductionCalculation(item) {
 const year={id:'y1',marja:'آیت‌الله سیستانی',items:[item],fiscalFoundationAudit:{complete:true},result:null,status:'new',calendar:'شمسی'};
 const person={id:'p1',name:'آزمون',years:[year]};
 const c={Object,Number,Math,String,Array,Set,Date,JSON,db:{people:[person]},state:{personId:'p1',yearId:'y1'},
  RULES:{sistani:{rate:0.2,version:'test',rules:[{when:'family_loan',active:true},{when:'house_pledge',active:true}]}},
  khomsBuildIncomeLedger:()=>({unresolved:[],periods:[],expenseAudits:[],taxableBase:0,calculationApplied:false,complete:true,heirsPaymentNotObligated:false}),
  khomsFiscalFoundationCurrentReview:()=>({required:false,reasons:[]}),khomsAuditPriorYearLinks:()=>({unresolved:[]}),
  khomsBuildTimelineAudit:()=>({errors:[],rows:[]}),khomsIssue580DeferAnnualItem:()=>false,
  typeName:t=>t,money:n=>String(n),save:()=>true,app:()=>{},alert:m=>{c.alertMessage=m;},__values:a=>a[Symbol.iterator]()};
 vm.runInNewContext(profilesSource+'\n'+profileFnSource+'\n'+ruleFnSource+'\n'+rulesSource+'\n'+decisionSource+'\n'+calcSource+'\ncalcYear();',c);
 return {year,c};
}
const production718=runProductionCalculation({id:'loan',type:'family_loan',amount:10000000,meta:{family_loan_direction:'received',family_loan_contribution_source:'current_income',family_loan_prior_year_claim:1200000,family_loan_current_year_claim:600000,family_loan_actual_loan:8200000}});
assert.equal(production718.year.result.base,1200000,'full calculator must include only the matured prior-year claim for issue 718');
assert.equal(production718.year.result.khoms,240000,'full calculator must calculate 20 percent of the issue 718 taxable base');
assert.equal(production718.year.result.audit.paymentBlocked,false,'complete issue 718 facts must permit payment workflow');
const blocked718=runProductionCalculation({id:'loan',type:'family_loan',amount:10000000,meta:{family_loan_direction:'received',family_loan_contribution_source:'current_income',family_loan_prior_year_claim:1200000,family_loan_current_year_claim:600000,family_loan_actual_loan:8000000}});
assert.equal(blocked718.year.result.khoms,0,'unreconciled issue 718 amounts must not create a payable result');
assert.equal(blocked718.year.result.audit.paymentBlocked,true,'unreconciled issue 718 amounts must block payment');
const production717=runProductionCalculation({id:'pledge',type:'house_pledge',amount:2500000,meta:{pledge_side:'payer',pledge_source:'current_income',pledge_year_passed:'yes',pledge_paid_back:'no',pledge_collectible_now:'yes'}});
assert.equal(production717.year.result.base,2500000,'full calculator must route issue 717 through its own production rule');
assert.equal(production717.year.result.khoms,500000,'full calculator must calculate the issue 717 result');
const profileCtx={RULES:{sistani:{rules:[{when:'income',active:true}]}},String,Array};
vm.runInNewContext(profilesSource+'\n'+profileFnSource+'\n'+ruleFnSource,profileCtx);
for(const profile of profileCtx.MARJA_PROFILES){
 if(profile.id==='sistani')continue;
 assert.equal(profileCtx.ruleFor(profile.name,'income'),null,profile.id+' must not inherit Sistani rules');
 const year={id:'y1',marja:profile.name,result:{sentinel:true},status:'preserved',items:[]};
 const alerts=[];
 const calcCtx={...profileCtx,db:{people:[{id:'p1',years:[year]}]},state:{personId:'p1',yearId:'y1'},alert:m=>alerts.push(m),window:{KhomsKhameneiRuntime:{calculate(){alerts.push('موتور مستقل خامنه‌ای در آزمون بارگذاری نشده است.');}},KhomsJavadiAmoliRuntime:{calculate(){alerts.push('موتور مستقل جوادی آملی در آزمون بارگذاری نشده است.');}}}};
 vm.runInNewContext(calcSource+'\ncalcYear();',calcCtx);
 assert.equal(year.result.sentinel,true,profile.id+' must not overwrite previous result');
 assert.equal(year.status,'preserved',profile.id+' must preserve previous status');
 assert.equal(alerts.length,1,profile.id+' must explain blocked calculation');
}
const registryStart=html.indexOf('var RULES = {');
const registryEnd=html.indexOf('\nfunction ruleFor',registryStart);
assert(registryStart>=0&&registryEnd>registryStart,'Sistani source-rule registry must exist');
const registryContext={SOURCES:{annual:'annual',business:'business',debt:'debt',general:'general',income:'income'}};
vm.runInNewContext(html.slice(registryStart,registryEnd)+'\nthis.registeredTypes=RULES.sistani.rules.map(x=>x.when);',registryContext);
const unregistered=context.decisionTypes.filter(type=>type!=='income'&&type!=='expense'&&!registryContext.registeredTypes.includes(type));
assert.deepEqual(unregistered,[],'Every Sistani decision rule must have a matching source-registry entry; missing: '+unregistered.join(', '));
console.log('Sistani production calculator integration and 717-718 parity: PASS (10 scenario checks, end-to-end calculator, persistence and marja isolation)');
