const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
function edit(file, fn) {
  const full = path.join(root, file);
  const before = fs.readFileSync(full, 'utf8');
  const after = fn(before);
  if (after === before) throw new Error(`Patch made no change to ${file}`);
  fs.writeFileSync(full, after);
}
function replaceOnce(s, from, to, label) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: expected one match, found ${n}`);
  return s.replace(from, to);
}
edit('app/src/main/assets/index.html', s => {
  const marketField = String.raw`<div class=\"field\"><label>ارزش ثبت‌شده پایان سال (ریال؛ فقط در صورت نیاز)</label><input id=\"iv\" type=\"number\" step=\"any\"></div>`;
  s = replaceOnce(s, marketField, '', 'remove generic market-value field');
  s = replaceOnce(s,
    "function syncDecisionSections(){var selector=document.getElementById('it');if(!selector)return;var visible=new Set(decisionGroupsForType(selector.value));document.querySelectorAll('[data-decision-group]').forEach(function(section){var show=visible.has(section.getAttribute('data-decision-group'));section.hidden=!show;section.style.display=show?'':'none';});var valueInput=document.getElementById('iv');if(valueInput){var field=valueInput.closest('.field');var types=new Set(['trade_asset','property_asset','capital','share','claim','bank_investment','gold_fx_trade','gold_fx_business','house_saving','dowry_saving','house_rent','insurance','delayed_payment']);var showValue=types.has(selector.value);if(field){field.hidden=!showValue;field.style.display=showValue?'':'none';}}}",
    "function syncDecisionSections(){var selector=document.getElementById('it');if(!selector)return;var visible=new Set(decisionGroupsForType(selector.value));document.querySelectorAll('[data-decision-group]').forEach(function(section){var show=visible.has(section.getAttribute('data-decision-group'));section.hidden=!show;section.style.display=show?'':'none';});}", 'remove market field visibility logic');
  s = replaceOnce(s,
    "type = document.getElementById('it').value, amount = +document.getElementById('ia').value || 0, marketValue = +document.getElementById('iv').value || 0; if(!validateRequiredItemFields(type))return; if(!Number.isFinite(amount)||!Number.isFinite(marketValue)||amount<0||marketValue<0)return alert('مبلغ یا ارزش باید عدد معتبر و غیرمنفی باشد.'); if (!amount && !marketValue)\n    return alert('مبلغ یا ارزش ثبت‌شده را وارد کنید');",
    "type = document.getElementById('it').value, amount = +document.getElementById('ia').value || 0; if(!validateRequiredItemFields(type))return; if(!Number.isFinite(amount)||amount<0)return alert('مبلغ باید عدد معتبر و غیرمنفی باشد.'); if (!amount)\n    return alert('مبلغ را وارد کنید');", 'remove market amount dependency');
  s = replaceOnce(s, 'amount: amount, marketValue: marketValue, incomeOwnedDate:', 'amount: amount, incomeOwnedDate:', 'remove generic marketValue storage');
  s = replaceOnce(s, "document.getElementById('ia').value=item.amount||0;document.getElementById('iv').value=item.marketValue||0;document.getElementById('in').value=item.note||'';", "document.getElementById('ia').value=item.amount||0;document.getElementById('in').value=item.note||'';", 'remove market field from item editing');
  s = replaceOnce(s, "<div>مبلغ: ${money(x.amount)} ${x.marketValue?`| ارزش پایان سال: ${money(x.marketValue)}`:''}</div>", "<div>مبلغ: ${money(x.amount)}</div>", 'remove market value from item listing');
  s = replaceOnce(s, 'market_value: marketValue || amount, amount: amount,', 'amount: amount,', 'remove generic market_value metadata');
  s = replaceOnce(s, 'var amount = Number(x.amount) || 0, market = Number(x.marketValue) || 0;\n            if (amount < 0 || market < 0)', 'var amount = Number(x.amount) || 0;\n            if (amount < 0)', 'remove calculation market value read');
  s = replaceOnce(s, 'Number(d.base) || market || amount', 'Number(d.base) || amount', 'remove calculation market fallback');
  s = replaceOnce(s, "var db = loadLocalJson(KEY, { people: [] }, 'پرونده‌ها');", "var db = loadLocalJson(KEY, { people: [] }, 'پرونده‌ها');\n// Legacy generic marketValue is intentionally ignored; specialized documented fields remain intact.\n(db.people || []).forEach(function(person){(person.years || []).forEach(function(year){(year.items || []).forEach(function(item){if(item && Object.prototype.hasOwnProperty.call(item,'marketValue')) delete item.marketValue; if(item && item.meta && Object.prototype.hasOwnProperty.call(item.meta,'market_value')) delete item.meta.market_value;});});});", 'ignore legacy generic market values');
  return s;
});
for (const f of ['app/build.gradle', 'android/app/build.gradle']) edit(f, s => replaceOnce(s, "versionCode 66; versionName '2.38.20'", "versionCode 68; versionName '2.38.22'", 'bump Android version'));
edit('package.json', s => { const p = JSON.parse(s); p.version = '2.38.22'; return JSON.stringify(p, null, 2) + '\n'; });
edit('app/src/main/res/drawable/ic_launcher.xml', () => `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#06452F" android:pathData="M0,0h108v108h-108z"/>
    <path android:fillColor="#0B6B43" android:pathData="M8,8h92v92h-92z"/>
    <path android:strokeColor="#DDAE36" android:strokeWidth="3" android:fillColor="#00000000" android:pathData="M54,8 L94,43 L94,93 L14,93 L14,43 Z"/>
    <path android:fillColor="#E8B93E" android:pathData="M52,18h4v51h-4zM27,31h54v4h-54zM54,13a6,6 0,1 1,0 12a6,6 0,1 1,0 -12"/>
    <path android:strokeColor="#F5D77A" android:strokeWidth="2.5" android:strokeLineCap="round" android:fillColor="#00000000" android:pathData="M29,35L17,58M29,35L41,58M79,35L67,58M79,35L91,58"/>
    <path android:fillColor="#D99B25" android:pathData="M13,58h32c-2,10 -8,15 -16,15s-14,-5 -16,-15zM63,58h32c-2,10 -8,15 -16,15s-14,-5 -16,-15z"/>
    <path android:fillColor="#F8E9BC" android:pathData="M22,81h64v5h-64zM17,88h74v5h-74z"/>
    <path android:strokeColor="#F5D77A" android:strokeWidth="1.5" android:fillColor="#00000000" android:pathData="M54,80l5,5 -5,5 -5,-5zM54,82l-8,3 8,3 8,-3z"/>
</vector>`);

edit('.github/workflows/build-from-archive.yml', s => s.replaceAll('khoms-v2.38.20-source.zip', 'khoms-v2.38.20-source(1).zip').replaceAll('khoms-android-debug-v2.38.20', 'khoms-android-debug-v2.38.22').replaceAll('khoms-windows-v2.38.20', 'khoms-windows-v2.38.22'));
edit('scripts/validate-source.cjs', s => {
  s = s.replaceAll("versionCode 66; versionName '2.38.20'", "versionCode 68; versionName '2.38.22'")
    .replaceAll("'2.38.20'", "'2.38.22'")
    .replaceAll('khoms-v2.38.20-source.zip', 'khoms-v2.38.20-source(1).zip')
    .replaceAll("paths:\\n      - 'khoms-v2.38.20-source(1).zip'", "paths:\\n      - 'khoms-v2.38.20-source(1).zip'")
    .replaceAll('Khoms 2.38.20 source validation: PASS', 'Khoms 2.38.22 source validation: PASS');
  const marker = "assert(!html.includes('<input <div'), 'Malformed ownership-time input markup remains');";
  const marketAssertions = String.raw`assert(!/id=\\\\\"iv\\\\\"/.test(html), 'Generic market-value field must be removed');
assert(!html.includes('marketValue = +document.getElementById'), 'New item entry must not require market value');
assert(html.includes('Legacy generic marketValue is intentionally ignored'), 'Legacy generic market values must be ignored safely');`;
  s = replaceOnce(s, marker, marker + '\n' + marketAssertions, 'add market-removal regression tests');
  return s;
});
for (const f of ['README_FA.md', 'desktop/README_FA.md']) {
  if (fs.existsSync(path.join(root, f)) && fs.readFileSync(path.join(root, f), 'utf8').includes('2.38.20')) edit(f, s => s.replaceAll('2.38.20', '2.38.22'));
}
