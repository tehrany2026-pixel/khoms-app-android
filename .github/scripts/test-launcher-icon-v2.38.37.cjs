const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function walk(dir){if(!fs.existsSync(dir))return [];var out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const q=path.join(dir,e.name);if(e.isDirectory())out=out.concat(walk(q));else if(/(ic_launcher|launcher_icon|app_icon)\.(xml|png|webp)$/i.test(e.name))out.push(q);}return out;}
const matches=walk('android/app/src/main/res').concat(walk('app/src/main/res'));
const p=matches.find(q=>q.endsWith('.xml')&&fs.readFileSync(q,'utf8').includes('#0B3D2E'));
assert.ok(p,'updated Android launcher vector should be found in extracted resources');
const s=fs.readFileSync(p,'utf8');
assert.ok(s.includes('#0B3D2E')&&s.includes('#D8B66A')&&s.includes('#F7EAC9'));
assert.ok(s.includes('M17,53')&&s.includes('M56,53'));
console.log('Android launcher icon source tests: PASS (5 checks)',p);
