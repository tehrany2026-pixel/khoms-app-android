'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const a=html.indexOf('var MARJA_PROFILES = ['),b=html.indexOf('];',a),p=html.slice(a,b);
for(const [id,url,label] of [
 ['sistani','https://www.sistani.org/persian/book/26576/','رساله رسمی مسائل خمس'],
 ['khamenei','https://www.leader.ir/fa/book/215/احکام-خمس','کتاب رسمی احکام خمس'],
 ['makarem','https://makarem.ir/ahkam/fa/treatise/index','رساله و استفتائات رسمی'],
 ['vahid','https://wahidkhorasani.com/','پایگاه رسمی دفتر مرجع'],
 ['shobeyri','https://shobeyrizanjani.com/','پایگاه رسمی آثار و استفتائات'],
 ['noori','https://www.noorihamedani.com/','پایگاه رسمی دفتر مرجع'],
 ['javadi','https://javadi.esra.ir/fa/-/categories/384791','آرشیو رسمی استفتائات خمس'],
 ['fayyaz','https://www.alfayadh.org/','پایگاه رسمی دفتر مرجع'],
 ['bashir_najafi','https://www.alnajafy.com/','پایگاه رسمی دفتر مرجع'],
 ['hakim','https://alhakeem.com/','پایگاه رسمی دفتر مرجع'],
 ['behjat','https://bahjat.ir/','پایگاه رسمی آثار و استفتائات'],
 ['sadeq_shirazi','https://alshirazi.org/library-item/180?langs=AR','کتاب رسمی جامع المسائل الشرعية'],
 ['imam_khomeini','https://qom.icpikw.ir/fa/c3_4287/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%D8%A7-%D8%A7%D9%85%D8%A7%D9%85/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%DB%8C%D8%B3%D8%AA-%D9%88%D8%AF%D9%88%D9%85-%D8%AF%DB%8C','سند رسمی مؤسسه تنظیم و نشر آثار امام خمینی']
]){assert(p.includes("id: '"+id+"'"),'profile '+id);assert(p.includes("source: '"+url+"'"),'source '+id);assert(p.includes("sourceLabel: '"+label+"'"),'label '+id);}
assert(html.includes("esc(baseProfile.sourceLabel||'منبع رسمی احکام خمس این مرجع')"),'profile page must use accurate source label');
console.log('Marja source links and labels: PASS (13 profiles)');
