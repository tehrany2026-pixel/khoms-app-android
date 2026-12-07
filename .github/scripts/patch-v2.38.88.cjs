'use strict';
const fs=require('node:fs');
const path='scripts/validate-source.cjs';
let s=fs.readFileSync(path,'utf8');
const anchor="console.log('Khoms 2.38.87 source validation: PASS');";
if(s.split(anchor).length!==2)throw new Error('Expected exactly one source validation success marker');
const test=`
/* Independent-marja isolation regression: a source link or saved profile must never
   route another marja through the Sistani rules or calculator. */
const marjaProfilesStart=html.indexOf('var MARJA_PROFILES = [');
const marjaProfilesEnd=html.indexOf('\\nfunction marjaProfileFor',marjaProfilesStart);
const marjaProfileFnStart=marjaProfilesEnd+'\\nfunction '.length;
const marjaProfileFnEnd=html.indexOf('\\nfunction marjaOptions',marjaProfileFnStart);
const ruleFnStart=html.indexOf('function ruleFor(marja, type)');
const ruleFnEnd=html.indexOf('\\nfunction sourceRegistry',ruleFnStart);
const calcFnStart=html.indexOf('function calcYear()');
const calcFnEnd=html.indexOf('\\nfunction ',calcFnStart+10);
assert(marjaProfilesStart>=0&&marjaProfilesEnd>marjaProfilesStart,'Marja profile registry must exist');
assert(ruleFnStart>=0&&ruleFnEnd>ruleFnStart,'Independent rule lookup must exist');
assert(calcFnStart>=0&&calcFnEnd>calcFnStart,'Main calculation entry point must exist');
const registrySource=html.slice(marjaProfilesStart,marjaProfilesEnd);
const profileFnSource=html.slice(marjaProfilesEnd,marjaProfileFnEnd);
const ruleFnSource=html.slice(ruleFnStart,ruleFnEnd);
const calcFnSource=html.slice(calcFnStart,calcFnEnd);
const isolationContext={RULES:{sistani:{rules:[{when:'income',active:true}]}},String,Array};
vm.runInNewContext(registrySource+'\\n'+profileFnSource+'\\n'+ruleFnSource, isolationContext);
for(const profile of isolationContext.MARJA_PROFILES){
  if(profile.id==='sistani')continue;
  assert.equal(isolationContext.ruleFor(profile.name,'income'),null,
    profile.name+' must not inherit Sistani income rules');
  const year={id:'year-1',marja:profile.name,result:{sentinel:true},status:'unchanged',items:[]};
  const calcContext={...isolationContext,db:{people:[{id:'person-1',years:[year]}]},
    state:{personId:'person-1',yearId:'year-1'},alerts:[],alert(m){this.alerts.push(m);}};
  vm.runInNewContext(calcFnSource+'\\ncalcYear();',calcContext);
  assert.equal(year.result.sentinel,true,profile.name+' calculation must not overwrite data when its engine is unverified');
  assert.equal(year.status,'unchanged',profile.name+' calculation must preserve prior status when blocked');
  assert(calcContext.alerts.length===1&&calcContext.alerts[0].includes('موتور مستقل'),
    profile.name+' must receive an explicit independent-engine block');
}
`;
s=s.replace(anchor,test+'\\n'+anchor);
fs.writeFileSync(path,s);
console.log('Added independent-marja isolation regression tests.');
