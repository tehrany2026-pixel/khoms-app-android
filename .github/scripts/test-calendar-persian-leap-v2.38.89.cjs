'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
function extract(name){
 const marker='function '+name+'(';
 const start=html.indexOf(marker);
 assert(start>=0,'missing '+name);
 const brace=html.indexOf('{',start);
 let depth=0,quote='',escape=false;
 for(let i=brace;i<html.length;i++){
  const c=html[i];
  if(quote){if(escape)escape=false;else if(c==='\\\\')escape=true;else if(c===quote)quote='';continue;}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}
  if(c==='{')depth++;
  else if(c==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('unclosed '+name);
}
const context={Date,Intl,Number,String,Math};
vm.createContext(context);
for(const name of ['khomsCalendarParts','khomsCalendarPartsFromISO','khomsCalendarAnniversary','khomsParseCalendarDate'])vm.runInContext(extract(name),context);
const leapDay=context.khomsParseCalendarDate('۱۴۰۳/۱۲/۳۰','شمسی');
assert.equal(leapDay.ok,true,'valid final day of leap Persian year 1403 must parse');
assert.equal(leapDay.iso,'2025-03-20','Persian leap day must normalize to the correct Gregorian date');
const invalidDay=context.khomsParseCalendarDate('۱۴۰۲/۱۲/۳۰','شمسی');
assert.equal(invalidDay.ok,false,'invalid final day of non-leap Persian year 1402 must be rejected');
const firstDay=context.khomsParseCalendarDate('۱۴۰۴/۰۱/۰۱','شمسی');
assert.equal(firstDay.ok,true);
const anniversary=context.khomsCalendarAnniversary(firstDay.iso,'شمسی');
assert.equal(anniversary.ok,true);
assert.equal(anniversary.iso,'2026-03-21','Persian anniversary must preserve the calendar date');
const lunar=context.khomsParseCalendarDate('۱۴۴۶/۰۹/۰۱','قمری');
assert.equal(lunar.ok,true,'valid Hijri dates must remain supported');
console.log('Sistani calendar regression: PASS (Persian leap day, invalid date, Persian anniversary, Hijri parsing)');
