const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function walk(dir){if(!fs.existsSync(dir))return [];var out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const q=path.join(dir,e.name);if(e.isDirectory()&&!['node_modules','.git','build'].includes(e.name))out=out.concat(walk(q));else if(e.isFile())out.push(q);}return out;}
const java=walk('app/src/main/java').concat(walk('android/app/src/main/java'));
const main=java.find(p=>path.basename(p)==='MainActivity.java');assert.ok(main);
const bridge=java.find(p=>path.basename(p)==='ReminderBridge.java');assert.ok(bridge);
const receiver=java.find(p=>path.basename(p)==='ReminderReceiver.java');assert.ok(receiver);
const mainText=fs.readFileSync(main,'utf8'),bridgeText=fs.readFileSync(bridge,'utf8'),receiverText=fs.readFileSync(receiver,'utf8');
assert.ok(mainText.includes('new ReminderBridge(this), "AndroidReminder"'));
assert.ok(bridgeText.includes('@JavascriptInterface')&&bridgeText.includes('scheduleReminder')&&bridgeText.includes('requestNotificationPermission')&&bridgeText.includes('requestPermissions'));
assert.ok(receiverText.includes('setAndAllowWhileIdle')&&receiverText.includes('NotificationChannel')&&receiverText.includes('manager.notify'));
const manifests=walk('app/src/main').concat(walk('android/app/src/main')).filter(p=>path.basename(p)==='AndroidManifest.xml');
assert.ok(manifests.length>0);
const manifest=fs.readFileSync(manifests[0],'utf8');assert.ok(manifest.includes('android.permission.POST_NOTIFICATIONS')&&manifest.includes('ReminderReceiver'));
const html=fs.readFileSync('app/src/main/assets/index.html','utf8');assert.ok(html.includes('syncInstallmentReminders')&&html.includes('AndroidReminder')&&html.includes('syncAllInstallmentReminders')&&html.includes('requestInstallmentNotifications')&&html.includes('فعال‌سازی اعلان‌های گوشی')&&html.includes('حتی هنگام بسته بودن برنامه نیز ارسال می‌شود'));
console.log('native installment notification tests: PASS (10 checks)');
