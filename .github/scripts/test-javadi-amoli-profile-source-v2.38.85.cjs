'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const profiles=html.slice(html.indexOf('var MARJA_PROFILES = ['),html.indexOf('];',html.indexOf('var MARJA_PROFILES = [')));
assert(profiles.includes("id: 'javadi', name: 'آیت‌الله جوادی آملی', status: 'not_verified'"),'Javadi Amoli must remain blocked until independent rules are verified');
assert(profiles.includes("source: 'https://javadi.esra.ir/fa/-/categories/384791'"),'official Javadi Amoli khums archive link must exist');
assert(profiles.includes('آرشیو رسمی دفتر مرجعیت و استفتائات خمس شناسایی و چندین پاسخ مستقل ممیزی شده است'),'profile must describe audit as preliminary');
assert(profiles.includes("id: 'khamenei'")&&profiles.includes("id: 'sadeq_shirazi'"),'other marjas remain separate');
console.log('Javadi Amoli official source link and independent profile: PASS');
