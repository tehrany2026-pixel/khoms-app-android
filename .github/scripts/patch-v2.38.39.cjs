const fs=require('node:fs'),path=require('node:path'),root=process.cwd();
function walk(dir){if(!fs.existsSync(dir))return [];var out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const q=path.join(dir,e.name);if(e.isDirectory()&&!['node_modules','.git','build'].includes(e.name))out=out.concat(walk(q));else if(e.isFile())out.push(q);}return out;}
function edit(file,fn){const p=path.join(root,file),before=fs.readFileSync(p,'utf8'),after=fn(before);if(after===before)throw new Error('Patch made no change: '+file);fs.writeFileSync(p,after);}
function replaceOnce(s,from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error(label+': expected one match, found '+n);return s.replace(from,to);}
const javaFiles=walk('app/src/main/java').concat(walk('android/app/src/main/java'));
const mainFile=javaFiles.find(p=>path.basename(p)==='MainActivity.java');
if(!mainFile)throw new Error('MainActivity.java not found in Android source tree');
const mainSource=fs.readFileSync(mainFile,'utf8');
const packageMatch=mainSource.match(/^\s*package\s+([A-Za-z0-9_.]+)\s*;/m);
if(!packageMatch)throw new Error('Android package declaration missing in '+mainFile);
const packageName=packageMatch[1];
const bridgePattern=/([A-Za-z_$][A-Za-z0-9_$]*)\.addJavascriptInterface\([\s\S]*?,\s*"AndroidKhoms"\s*\);/;
const bridgeMatch=mainSource.match(bridgePattern);
if(!bridgeMatch)throw new Error('AndroidKhoms JavascriptInterface registration not found in '+mainFile);
if(!mainSource.includes('"AndroidReminder"')){
 const webViewName=bridgeMatch[1];
 const next=mainSource.replace(bridgeMatch[0],bridgeMatch[0]+'\n        '+webViewName+'.addJavascriptInterface(new ReminderBridge(this), "AndroidReminder");');
 fs.writeFileSync(mainFile,next);
}
const javaDir=path.dirname(mainFile);
const reminderBridge=String.raw`package __PACKAGE__;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.JavascriptInterface;

public final class ReminderBridge {
    private final Activity activity;
    private static final int REQUEST_POST_NOTIFICATIONS = 7391;

    public ReminderBridge(Activity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public void scheduleReminder(String id, String title, String message, String triggerAtMillis) {
        if (id == null || id.trim().isEmpty()) return;
        long triggerAt;
        try { triggerAt = Long.parseLong(triggerAtMillis); }
        catch (Exception e) { return; }
        if (triggerAt <= System.currentTimeMillis()) return;

        ReminderReceiver.schedule(activity, id, title, message, triggerAt);
    }

    @JavascriptInterface
    public void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 &&
            activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            activity.runOnUiThread(() ->
                activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQUEST_POST_NOTIFICATIONS));
        }
    }

    @JavascriptInterface
    public void cancelReminder(String id) {
        if (id == null || id.trim().isEmpty()) return;
        ReminderReceiver.cancel(activity, id);
    }
}
`.replace("__PACKAGE__",packageName);
fs.writeFileSync(path.join(javaDir,'ReminderBridge.java'),reminderBridge);
const reminderReceiver=String.raw`package __PACKAGE__;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

public final class ReminderReceiver extends BroadcastReceiver {
    private static final String CHANNEL_ID = "khoms_installment_reminders";
    private static final String ACTION_PREFIX = "ir.khoms.app.INSTALLMENT_REMINDER.";

    public static void schedule(Context context, String id, String title, String message, long triggerAt) {
        if (triggerAt <= System.currentTimeMillis()) return;
        Intent intent = new Intent(context, ReminderReceiver.class);
        intent.setAction(ACTION_PREFIX + id);
        intent.putExtra("reminder_id", id);
        intent.putExtra("reminder_title", title);
        intent.putExtra("reminder_message", message);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getBroadcast(context, id.hashCode(), intent, flags);
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm == null) return;
        if (Build.VERSION.SDK_INT >= 23) alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pending);
        else alarm.set(AlarmManager.RTC_WAKEUP, triggerAt, pending);
    }

    public static void cancel(Context context, String id) {
        Intent intent = new Intent(context, ReminderReceiver.class);
        intent.setAction(ACTION_PREFIX + id);
        int flags = PendingIntent.FLAG_NO_CREATE;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getBroadcast(context, id.hashCode(), intent, flags);
        if (pending == null) return;
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm != null) alarm.cancel(pending);
        pending.cancel();
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "یادآور اقساط خمس", NotificationManager.IMPORTANCE_DEFAULT);
            manager.createNotificationChannel(channel);
        }
        String id = intent.getStringExtra("reminder_id");
        String title = intent.getStringExtra("reminder_title");
        String message = intent.getStringExtra("reminder_message");
        if (id == null) id = "khoms-installment";
        if (title == null) title = "یادآور قسط خمس";
        if (message == null) message = "موعد پرداخت یکی از اقساط خمس نزدیک است.";
        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        PendingIntent content = null;
        if (launch != null) {
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
            content = PendingIntent.getActivity(context, id.hashCode(), launch, flags);
        }
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(context, CHANNEL_ID)
            : new Notification.Builder(context);
        int icon = context.getApplicationInfo().icon;
        builder.setSmallIcon(icon != 0 ? icon : android.R.drawable.ic_dialog_info)
            .setContentTitle(title).setContentText(message).setAutoCancel(true);
        if (content != null) builder.setContentIntent(content);
        try { manager.notify(id.hashCode(), builder.build()); }
        catch (SecurityException ignored) { }
    }
}
`.replace("__PACKAGE__",packageName);
fs.writeFileSync(path.join(javaDir,'ReminderReceiver.java'),reminderReceiver);
const manifests=walk('app/src/main').concat(walk('android/app/src/main')).filter(p=>path.basename(p)==='AndroidManifest.xml');
const manifestPath=manifests[0];
if(!manifestPath)throw new Error('AndroidManifest.xml not found');
edit(manifestPath,manifest=>{
 if(!manifest.includes('android.permission.POST_NOTIFICATIONS'))manifest=manifest.replace('<application','<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application');
 if(!manifest.includes('ReminderReceiver'))manifest=manifest.replace('</application>','    <receiver android:name="'+packageName+'.ReminderReceiver" android:enabled="true" android:exported="false" />\n    </application>');
 return manifest;
});
edit('app/src/main/assets/index.html',html=>{
 const reminderNoteOld='یادآور هنگام بازکردن برنامه و مشاهده سال خمسی نمایش داده می‌شود.';
 const reminderNoteNew='یادآور در برنامه نمایش داده می‌شود و در اندروید با فعال‌سازی اعلان گوشی، حتی هنگام بسته بودن برنامه نیز ارسال می‌شود.';
 html=replaceOnce(html,reminderNoteOld,reminderNoteNew,'explain native Android notifications and in-app reminders');
 const sectionOld="var reminderEnd=localDateString(reminderEndDate),upcoming=pl.installments.filter(function(x){return (Number(x.paidAmount)||0)<Number(x.amount||0)&&x.dueDate>=today&&x.dueDate<=reminderEnd;}),overdue=";
 const sectionNew="var reminderEnd=localDateString(reminderEndDate),upcoming=pl.installments.filter(function(x){return (Number(x.paidAmount)||0)<Number(x.amount||0)&&x.dueDate>=today&&x.dueDate<=reminderEnd;});syncInstallmentReminders(pl,y,reminderDays);var overdue=";
 html=replaceOnce(html,sectionOld,sectionNew,'schedule Android notifications while rendering an installment plan');
 const permissionButtonOld='<button class="btn gray" onclick="updateInstallmentReminder()">ذخیره یادآور</button>';
 const permissionButtonNew=permissionButtonOld+'<button class="btn" onclick="requestInstallmentNotifications()">فعال‌سازی اعلان‌های گوشی</button>';
 html=replaceOnce(html,permissionButtonOld,permissionButtonNew,'add an explicit Android notification permission button');
 const fnMarker="function updateInstallmentReminder(){";
 const fn=String.raw`function syncInstallmentReminders(pl,y,days){var bridge=window.AndroidReminder;if(!bridge||!pl||!Array.isArray(pl.installments))return;var before=Math.max(0,Math.min(30,Number(days)||0));pl.installments.forEach(function(x,i){var id=String(y.id||state.yearId)+'_'+String(x.id||i),paid=(Number(x.paidAmount)||0)>=Number(x.amount||0);if(paid){bridge.cancelReminder(id);return;}var due=Date.parse(String(x.dueDate||'')+'T09:00:00');if(!Number.isFinite(due)||due<=Date.now()){bridge.cancelReminder(id);return;}var trigger=due-before*86400000;if(trigger<=Date.now())trigger=Date.now()+60000;bridge.scheduleReminder(id,'یادآور قسط خمس','قسط شماره '+(i+1)+' به مبلغ '+money(x.amount)+' در تاریخ '+x.dueDate+' سررسید می‌شود.',String(trigger));});}
function requestInstallmentNotifications(){if(window.AndroidReminder&&window.AndroidReminder.requestNotificationPermission)window.AndroidReminder.requestNotificationPermission();else alert('اعلان گوشی فقط در نسخه اندروید پشتیبانی می‌شود.');}
function syncAllInstallmentReminders(){if(!window.AndroidReminder||!db||!Array.isArray(db.people))return;db.people.forEach(function(p){(p.years||[]).forEach(function(y){if(y.installmentPlan)syncInstallmentReminders(y.installmentPlan,y,y.installmentPlan.reminderDaysBefore===undefined?3:y.installmentPlan.reminderDaysBefore);});});}
`;
 html=replaceOnce(html,fnMarker,fn+fnMarker,'add native Android alarm scheduling and profile-wide reminder synchronization');
 const appEnd=html.lastIndexOf('app();');
 if(appEnd<0)throw new Error('Initial app() call not found for reminder scheduling');
 html=html.slice(0,appEnd)+'app();\nsyncAllInstallmentReminders();'+html.slice(appEnd+6);
 return html;
});
for(const gradle of ['app/build.gradle','android/app/build.gradle']){const p=path.join(root,gradle);if(fs.existsSync(p))edit(gradle,s=>replaceOnce(s,"versionCode 84; versionName '2.38.38'","versionCode 85; versionName '2.38.39'",'bump Android version'));}
edit('package.json',s=>{const p=JSON.parse(s);if(p.version!=='2.38.38')throw new Error('Unexpected package version '+p.version);p.version='2.38.39';return JSON.stringify(p,null,2)+'\n';});
const validator=path.join(root,'scripts/validate-source.cjs');
if(fs.existsSync(validator))edit('scripts/validate-source.cjs',s=>{s=s.replaceAll('2.38.38','2.38.39').replaceAll('versionCode 84','versionCode 85');s += String.fromCharCode(10)+"assert(html.includes('AndroidReminder') && html.includes('syncInstallmentReminders') && html.includes('scheduleReminder'), 'Installment reminders must schedule Android notifications');"+String.fromCharCode(10);return s;});
console.log('Khoms 2.38.39 native Android installment notifications applied');
