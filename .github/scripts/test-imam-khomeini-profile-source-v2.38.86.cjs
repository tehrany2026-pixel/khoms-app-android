'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');
const profiles=html.slice(html.indexOf('var MARJA_PROFILES = ['),html.indexOf('];',html.indexOf('var MARJA_PROFILES = [')));
assert(profiles.includes("id: 'imam_khomeini', name: 'امام خمینی', status: 'not_verified'"),'Imam Khomeini must remain blocked until independent rules are verified');
assert(profiles.includes("source: 'https://qom.icpikw.ir/fa/c3_4287/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%D8%A7-%D8%A7%D9%85%D8%A7%D9%85/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%DB%8C%D8%B3%D8%AA-%D9%88%D8%AF%D9%88%D9%85-%D8%AF%DB%8C'"),'official Institute source must be linked');
assert(profiles.includes('منابع اولیه رسمی مؤسسه تنظیم و نشر آثار امام خمینی'),'profile must describe audit as preliminary');
console.log('Imam Khomeini official source link and independent profile: PASS');
