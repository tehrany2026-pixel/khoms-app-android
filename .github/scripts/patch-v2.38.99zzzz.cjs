'use strict';
const fs=require('node:fs');
const path='app/src/main/assets/index.html';
let html=fs.readFileSync(path,'utf8');
const malformed="'job_return_intent','fiscal_year_changed',,'doubt_year_arrival'";
const corrected="'job_return_intent','fiscal_year_changed','doubt_year_arrival'";
if(html.split(malformed).length===2){
  html=html.replace(malformed,corrected);
}else if(!html.includes(corrected)){
  throw new Error('Issue 576 fiscal foundation persistence key list is missing or ambiguous');
}
fs.writeFileSync(path,html);
console.log('Fixed the sparse key in Sistani fiscal foundation audit; all required answers can now be saved.');
