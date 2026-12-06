'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const ms=html.indexOf('var MARJA_PROFILES = ['),me=html.indexOf('];',ms);
assert(ms>=0&&me>ms,'marja profile registry missing');
const profiles=vm.runInNewContext('('+html.slice(ms+'var MARJA_PROFILES = '.length,me)+'])');
const expected={behjat:'آیت‌الله بهجت',sadeq_shirazi:'آیت‌الله سید صادق حسینی شیرازی',fazel_lankarani:'آیت‌الله فاضل لنکرانی',imam_khomeini:'امام خمینی'};
for(const [id,name] of Object.entries(expected)) {
 const p=profiles.find(x=>x.id===id);
 assert.ok(p,'missing requested marja '+id);
 assert.equal(p.name,name,'unexpected displayed name for '+id);
 assert.equal(p.status,'not_verified','unverified marja must remain blocked: '+id);
}
assert.notEqual(profiles.find(x=>x.id==='sadeq_shirazi').id,profiles.find(x=>x.id==='makarem').id,'Sadeq Shirazi must not be conflated with Makarem Shirazi');
assert.ok(profiles.filter(x=>x.id!=='sistani').every(x=>x.status==='not_verified'),'no other marja may be accidentally activated');
assert.ok(html.includes("if (profile.id !== 'sistani') return null"),'rule lookup must remain isolated');
const cs=html.indexOf('function calcYear()'),ce=html.indexOf('\nfunction ',cs+15);
assert.ok(html.slice(cs,ce).includes("marjaProfileFor(y.marja).id !== 'sistani'"),'calculation must remain blocked for unverified marjas');
console.log('Khoms v2.38.78 requested marja profile tests: PASS (4 explicit profiles; all remain safely blocked)');
