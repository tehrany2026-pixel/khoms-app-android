'use strict';
const assert=require('node:assert/strict'),pkg=require('../../package.json');
assert.equal(pkg.version,'2.38.167');
assert.equal(pkg.build.artifactName,'khoms-desktop-\${version}.\${ext}');
assert.equal(pkg.build.nsis.artifactName,'khoms-desktop-setup-\${version}.\${ext}');
assert.equal(pkg.build.portable.artifactName,'khoms-desktop-portable-\${version}.\${ext}');
console.log('Windows installer and portable artifact names: PASS (4 checks)');
