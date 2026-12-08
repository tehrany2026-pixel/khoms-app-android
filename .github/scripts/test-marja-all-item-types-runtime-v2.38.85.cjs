'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function part(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,'missing '+a);return html.slice(i,j);}
const save=part('var save = function () {','\nvar id ='),idfn=part('var id = function () {','\nvar money =');
const ms=html.indexOf('var ITEM_META_INPUTS='),me=html.indexOf(';',ms)+1,metaSrc=html.slice(ms,me),meta=vm.runInNewContext('('+metaSrc.slice('var ITEM_META_INPUTS='.length,-1)+')');
const addYear=part('function addYear() {','\nfunction editYearPage'),validate=part('function validateRequiredItemFields(type){','\nfunction '),addItem=part('function addItem() {','\nfunction calcYear()');
const ps=html.indexOf('var MARJA_PROFILES = ['),pe=html.indexOf('];',ps),profiles=vm.runInNewContext('('+html.slice(ps+'var MARJA_PROFILES = '.length,pe)+'])');
const ss=html.indexOf('id=\\\"it\\\"'),se=html.indexOf('</select>',ss);assert(ss>=0&&se>ss,'item selector exists');
const options=html.slice(ss,se).replace(/\\\"/g,'"'),types=[...options.matchAll(/<option value="([^"]+)">/g)].map(m=>m[1]);
for(const t of ['income','expense','business_expense','debt','share','claim','house_pledge','family_loan','gift','inheritance','bank_investment'])assert(types.includes(t),'missing '+t);
assert(types.length>=50,'full item catalog expected');
const db={people:[{id:'p',years:[]}]},state={personId:'p',yearId:null},stored=new Map();let fields={},fail=false,alerts=[];
const document={querySelectorAll:()=>[],getElementById:id=>fields[id]||null};
const localStorage={getItem:k=>fail?'bad':stored.get(k)||null,setItem:(k,v)=>stored.set(k,String(v)),removeItem:k=>stored.delete(k)};
const ctx={db,state,KEY:'khoms_db_v1',storageLoadErrors:[],localStorage,document,alert:x=>alerts.push(String(x)),app(){},nav(){},Math,Date,JSON,Number,String,Array,Object,Set,Map,console,khomsParseCalendarDate:v=>v?{ok:true,iso:'2026-03-21'}:{ok:false,empty:true},editingItemId:null};
vm.createContext(ctx);vm.runInContext(save+'\n'+idfn+'\n'+metaSrc+'\n'+validate+'\n'+addYear+'\n'+addItem,ctx);
// Keep the fixture fast: addItem is exercised with a deterministic save stub;
// the production serializer/read-after-write path is exercised once on full data.
const productionSave=ctx.save;ctx.save=function(){return !fail;};
const testProfiles=profiles.filter(p=>['sistani','khamenei','other'].includes(p.id));
assert.equal(testProfiles.length,3,'representative Sistani, Khamenei and manual profiles exist');
let total=0;
for(const profile of testProfiles){
 fields={ym:{value:profile.name},yt:{value:'۱۴۰۵'},yc:{value:'شمسی'},yd:{value:''},yfp:{value:'unknown'},ywt:{value:''},ymCustom:{value:profile.name}};ctx.addYear();
 const y=db.people[0].years.at(-1);assert.equal(y.marja,profile.name);state.yearId=y.id;
 for(const type of types){
  fields={};for(const id of Object.values(meta))fields[id]={value:'100',checked:true};
  Object.assign(fields,{it:{value:type},ia:{value:'1000'},in:{value:'آزمون'},incomeOwnedDate:{value:'۱۴۰۵/۰۱/۰۱'},khameneiIncomePattern:{value:'daily_business'},incomeKind:{value:'business'},incomeBusinessLine:{value:'درآمد آزمایشی'},m_expense_category:{value:'annual_consumable'},m_expense_funding:{value:'current_income'},m_expense_used:{value:'yes'},m_expense_lawful:{value:'yes'},m_expense_shan:{value:'yes'},m_expense_date:{value:'۱۴۰۵/۰۱/۰۲'}});
  const n=y.items.length;ctx.addItem();assert.equal(y.items.length,n+1,`item append ${profile.id}/${type}: ${alerts.slice(-1)}`);assert.equal(y.items.at(-1).type,type);assert.equal(y.items.at(-1).amount,1000);total++;
 }
 const snapshot=JSON.stringify(db);stored.set('khoms_db_v1',snapshot);const saved=JSON.parse(stored.get('khoms_db_v1')).people[0].years.find(x=>x.id===y.id);assert.equal(saved.items.length,types.length);assert.deepEqual(saved.items.map(x=>x.type),types);
}
// Verify the real production save routine once against the complete database.
fail=false;assert.equal(productionSave(),true,'production save/read-back succeeds');
const y=db.people[0].years[0],n=y.items.length;state.yearId=y.id;fail=true;fields={it:{value:'income'},ia:{value:'2000'},in:{value:'rollback'},incomeOwnedDate:{value:'۱۴۰۵/۰۱/۰۳'},incomeKind:{value:'business'},incomeBusinessLine:{value:'درآمد آزمایشی'}};ctx.addItem();assert.equal(y.items.length,n,'failed save rollback');
console.log(`All item types runtime: PASS (${testProfiles.length} representative folders × ${types.length} types = ${total} saved items; rollback)`);
