const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('app/src/main/assets/index.html', 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x => x[1]);
assert.equal(scripts.length, 1, 'Expected one inline application script');
new vm.Script(scripts[0], { filename: 'index.html:inline-script' });
assert.equal((html.match(/id=\\"incomeOwnedTime\\"/g) || []).length, 1, 'Income ownership time input must exist exactly once');
assert.equal((html.match(/id=\\"incomeOwnedDate\\"/g) || []).length, 1, 'Income ownership date input must exist exactly once');
assert(!html.includes('<input <div'), 'Malformed ownership-time input markup remains');
assert(!/id=[\"']iv[\"']/.test(html), 'Generic market-value field must be removed');
assert(!html.includes('marketValue = +document.getElementById'), 'New item entry must not require market value');
assert(html.includes('Legacy generic marketValue is intentionally ignored'), 'Legacy generic market values must be ignored safely');
assert(html.includes('incomeLedger.taxableBase'), 'Income must be included only through the calendar-based income ledger');
assert(html.includes('if(!target){addUnresolved(ex') && html.includes('!audit.deductionApplied'), 'Unallocated expenses must not be deducted');
assert(html.includes('preliminaryIncomePeriod||y.result.audit.paymentBlocked'), 'Installments must be blocked for preliminary or unresolved results');
const gradle = fs.readFileSync('app/build.gradle', 'utf8');
assert(gradle.includes("versionCode 133; versionName '2.38.87'"), 'Android version metadata mismatch');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert.equal(pkg.version, '2.38.87');
assert.equal(pkg.main, 'desktop/main.cjs');
assert(fs.existsSync('.github/workflows/build-from-archive.yml'));
const workflow = fs.readFileSync('.github/workflows/build-from-archive.yml', 'utf8');
assert(workflow.includes('khoms-v2.38.20-source(1).zip'), 'Workflow archive name mismatch');
assert(workflow.includes('android:') && workflow.includes('windows:'), 'Canonical workflow must build both platforms');
assert(workflow.includes('workflow_dispatch:'), 'Canonical workflow must support manual start');
assert(workflow.includes("paths:\n      - 'khoms-v2.38.20-source(1).zip'"), 'Build must wait for the matching source archive');
assert(fs.readFileSync('android/app/build.gradle','utf8').includes("versionCode 133; versionName '2.38.87'"), 'Active Android Gradle project metadata mismatch');
assert(fs.readFileSync('android/app/build.gradle','utf8').includes("res.srcDirs = ['../../app/src/main/res']"), 'Android launcher resources must be included in the active module');
assert(fs.existsSync('app/src/main/res/drawable/ic_launcher.xml'), 'Android launcher icon resource missing');
assert(fs.readFileSync('app/src/main/res/drawable/ic_launcher.xml','utf8').includes('M64,69L73,78L87,61'), 'Redesigned khums launcher mark missing');
assert(fs.readFileSync('desktop/main.cjs','utf8').includes("'assets', 'index.html'"), 'Desktop app must load the shared offline interface');
assert(workflow.includes('--publish never'), 'Windows CI must not attempt automatic publishing');
assert(html.includes("calculationActive = marjaProfileFor(y.marja).id === 'sistani'"), 'Non-Sistani records must be enabled without enabling unverified calculation');
assert(html.includes("source: 'https://www.leader.ir/fa/book/215/احکام-خمس'"), 'Official Khamenei source must be linked to its own profile');
assert(html.includes("source: 'https://alshirazi.org/library-item/180?langs=AR'"), 'Official Sadeq Shirazi source must be linked to its own independent profile');
assert(html.includes("source: 'https://javadi.esra.ir/fa/-/categories/384791'"), 'Official Javadi Amoli khums archive must be linked to its own profile');
assert(html.includes("source: 'https://qom.icpikw.ir/fa/c3_4287/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%D8%A7-%D8%A7%D9%85%D8%A7%D9%85/%D8%A7%D9%85%D8%B1%D9%88%D8%B2-%D8%A8%DB%8C%D8%B3%D8%AA-%D9%88%D8%AF%D9%88%D9%85-%D8%AF%DB%8C'"), 'Official Imam Khomeini source must be linked to its own profile');
assert(html.includes('var lines = [], specialLines = [], base = 0, specialBase = 0, excluded = [], warnings = [], deductionTotal = 0, unresolvedReviews = [];'), 'Unresolved review ledger must be initialized');
assert(html.includes('paymentBlocked: unresolvedReviews.length > 0 || incomeLedger.unresolved.length > 0'), 'Calculation audit must block payment when unresolved items remain');
assert(html.includes('function khomsBuildIncomeLedger(y, items)') && html.includes('incomeLedger.taxableBase') && html.includes('calculationApplied:true'), 'Income ledger must calculate only verified fiscal periods');
assert(html.includes('function expenseIncomeLinkOptions(y,selected)') && html.includes('id=\"expenseIncomeLink\"'), 'Expense-to-income selector must be present');
assert(html.includes('linkedIncomeId:') && html.includes('item.linkedIncomeId||'), 'Expense-to-income link must persist and be editable');
assert(html.includes('period.expenseTotal+=') && html.includes('period.deductionTotal+=Number(audit.deductionAmount)'), 'Linked expenses must be grouped and only fully qualified expenses deducted');
assert(html.includes('incomeLedgerUnresolvedCount: incomeLedger.unresolved.length') && html.includes('دفتر درآمد و هزینه و دوره‌ها'), 'Income ledger must be included in audit and visible in results');
assert(html.includes("if (d.status === 'review')"), 'Review status must be tracked rather than silently ignored');
assert(html.includes('audit.paymentBlocked||Number(y.result.audit.unresolvedReviewCount)>0'), 'Cash/installment payment must be blocked for unresolved reviews');
assert(html.includes('function createInstallments()'), 'Installment creation action must exist');
assert(html.includes('function marjaProfilePage(el)') && html.includes('openNewYearForMarja'), 'Each marja profile must open a dedicated data workspace');
assert(html.includes('marjaOptions(state.newYearMarja || p.marja)'), 'New fiscal year from a marja page must default to that marja, not the person default');
assert(html.includes('debt_for_expense:') && html.includes("value) === 'yes'"), 'Debt expense condition must store an explicit yes/no answer');
assert(html.includes('function registerCashPayment()'), 'Cash payment and receipt action must exist');
assert.equal(html.split('function showRule(ruleId) {').length-1,1,'Only one rule-source dialog implementation may exist');
assert(html.includes('var st = ruleEngineStatus(rule);'),'Rule-source dialog must show engine status');
assert(html.includes('window.AndroidKhoms.startSpeech'), 'Android native voice bridge must be connected');
assert(html.includes('function currentDateInCalendar'), 'Calendar-aware date helper must exist');
assert(html.includes('localStorage.getItem(KEY)!==serialized'), 'Save operation must verify read-back persistence');
assert(html.includes('ystartToday') && html.includes('toggleYearStartMode'), 'New fiscal year date must default automatically from selected calendar');
assert(html.includes('handleYearCalendarChange') && html.includes('handleEditYearCalendarChange'), 'Changing the selected calendar must prevent misreading an old date');
assert(html.includes('ystartToday') && html.includes('toggleYearStartMode'), 'New fiscal year date must default automatically from selected calendar');
assert(html.includes("type==='business_expense'"), 'Business expense rule lookup must be handled');
assert(html.includes("l.rule ? l.rule.title : 'نیازمند بررسی'"), 'Result renderer must tolerate rule-less lines');
const manifest = fs.readFileSync('app/src/main/AndroidManifest.xml', 'utf8');
assert(manifest.includes('android.permission.RECORD_AUDIO'), 'Microphone permission missing');
assert(manifest.includes('android:icon="@drawable/ic_launcher"'), 'Custom app launcher icon missing');
assert(fs.existsSync('app/src/main/res/drawable/ic_launcher.xml'), 'Launcher icon vector missing');
const activity = fs.readFileSync('app/src/main/java/ir/khoms/app/MainActivity.java', 'utf8');
assert(activity.includes('addJavascriptInterface(new VoiceBridge(), "AndroidKhoms")'), 'Native voice bridge missing');
assert(activity.includes('SpeechRecognizer.createSpeechRecognizer(this)'), 'Android system speech recognizer must be used for Persian compatibility');
assert(activity.includes('printHtml(String html)') && activity.includes('createPrintDocumentAdapter'), 'Native Android receipt printing bridge missing');
assert(html.includes('AndroidKhoms.printHtml'), 'Receipt printing must use the native Android print bridge when available');
const desktopMain = fs.readFileSync('desktop/main.cjs', 'utf8');
assert(desktopMain.includes('setPermissionRequestHandler'), 'Desktop microphone permission handler must be registered');
assert(desktopMain.includes("details.mediaTypes.includes('audio')"), 'Desktop permission request handler must restrict access to audio only');
assert(desktopMain.includes("details.mediaType === 'audio'"), 'Desktop permission check handler must use the documented singular mediaType field');
assert(desktopMain.includes("webContents.getURL().startsWith('file://')"), 'Desktop microphone permission must be limited to the local app');
assert(html.includes('personal_use_asset'), 'Personal plants and animals decision route must be registered');
assert(html.includes('personalAssetReviewFieldsHtml'), 'Personal plants and animals form must be rendered');
assert(html.includes('propertyAssetReviewFieldsHtml'), 'Property asset form must be rendered');
assert(html.includes('special-khums') && html.includes('kafan'), 'special Khums and kafan forms must be separate');
assert(html.includes('mixedFundsReviewFieldsHtml'), 'Issues 638 and 639 mixed-funds form must be rendered');
assert(html.includes('khumsDistributionReviewFieldsHtml'), 'Khums distribution form for issues 796-798 must be rendered');
assert(html.includes('goldFxReviewFieldsHtml'), 'Gold/foreign currency capital form for issues 668-669 must be rendered');
assert(html.includes('circle cx=\"24\" cy=\"12\" r=\"8\"') && html.includes('نسخه ۲٫۳۸٫۸۷'), 'Updated in-app brandmark and displayed version must be present');
assert(html.includes('rawTaxed===undefined') && html.includes('rawIncome===undefined'), 'Mixed-funds classification must require both explicit balances');
assert(html.includes("id: 'mining_conditional'") && html.includes("id: 'treasure_conditional'"), 'Mining and treasure guarded rules must be active in the registry');
assert(html.includes("id: 'diving_jewels_conditional_v17'") && html.includes("id: 'ghanimat_conditional_v17'") && html.includes("id: 'dhimmi_land_conditional_v17'"), 'Diving, ghanimat and dhimmi-land guarded routes must be registered');
assert(html.includes('mixed_claim_creditor_authorized'), 'Issue 639 creditor authorization field must be persisted');
assert(html.includes('638-639'), 'Issues 638 and 639 must be registered');
assert(html.includes('other_support'), 'Issue 635 external support funding source must be available');
assert(html.includes('۶۳۵'), 'Issue 635 expense audit must identify its rule');
assert(html.includes('property_existing_exempt_asset_sufficient'), 'Issue 636 existing exempt asset guard must be present');
assert(html.includes('home_with_existing_taxed_asset'), 'Issue 636 property mode must be available');
assert(html.includes('631-634'), 'Personal asset issues 631 to 634 must be cited');
assert(html.includes("window.AndroidKhoms.startSpeech('fa-IR')"), 'Persian microphone action must invoke the Android speech bridge');
assert(html.includes('window.onKhomsSpeechResult'), 'Native speech result callback must be wired to the amount parser');
assert(!html.includes('PRICE_KEY') && !html.includes('priceDb'), 'Generic market-price history must be removed from active storage and backup');
assert(!/Number\(m\.market_value\)/.test(html), 'Legacy generic market-value fallbacks must not affect calculations');
assert(html.includes("localStorage.removeItem('khoms_prices_v05')"), 'Obsolete market-price history must be cleared on upgrade');
assert(html.includes('data: { db: db }'), 'New backups must contain personal records only');
assert(html.includes("'share_trade_intent':'m_share_trade'"), 'Share trade intention must be persisted independently from generic trade-asset intention');
assert(!html.includes("'trade_intent':'m_share_trade'"), 'Obsolete duplicate generic trade-intent mapping must be removed');
assert(html.includes('m.share_trade_intent'), 'Share rule must use the share-specific trade intention');

assert(html.includes('if(!save()){db.people.pop();return;}'), 'New profile must not navigate after failed persistence');
assert(html.includes('if(!save()){Object.assign(p,before);return;}'), 'Profile edit must rollback on failed persistence');
assert(html.includes('if(!save()){y.items=previousItems;y.result=previousResult;y.status=previousStatus;editingItemId=wasEditing;return;}'), 'Financial item edit/add must rollback on failed persistence');
assert(html.includes("family_loan: 'وام صندوق خانوادگی'") && html.includes("purchase_unpaid_khums: 'خرید با پولی که خمس آن پرداخت نشده'"), 'Special financial item names must be Persian');
assert(html.includes("family_loan:[['m_family_loan_direction'") && html.includes("purchase_unpaid_khums:[['m_purchase_method'"), 'Required conditions must block incomplete special-item registration');
assert(html.includes('function deleteItem(itemId)') && html.includes('if(!save()){y.items=oldItems;y.result=oldResult;y.status=oldStatus;return;}'), 'Item deletion must rollback on failed persistence');
assert(html.includes('var previousResult=y.result, previousStatus=y.status;'), 'Calculation result must not pretend to persist after a storage failure');
assert(html.includes('debt_for_expense:') && html.includes("value) === 'yes'"), 'Debt expense condition must be stored as an explicit yes/no value');


// Regression test: a Khamenei fiscal year must be stored and navigate to its own year page.
function makeElementMap(values = {}) {
  const map = new Map();
  return { getElementById(id) {
    if (!map.has(id)) map.set(id, { value: values[id] ?? '', checked: false, type: 'text', style: {}, classList: { add() {}, remove() {} }, focus() {}, closest() { return { style: {} }; } });
    return map.get(id);
  }};
}
const addYearStart = html.indexOf('function addYear()');
const addYearEnd = html.indexOf('\nfunction editYearPage', addYearStart);
const addYearSource = html.slice(addYearStart, addYearEnd);
const yearRecord = { years: [] };
const yearState = { personId: 'person-1', page: 'newyear' };
const yearContext = {
  db: { people: [{ id: 'person-1', years: yearRecord.years }] }, state: yearState,
  document: makeElementMap({ ym: 'آیت‌الله خامنه‌ای', yt: '۱۴۰۵', yc: 'شمسی', yd: '۱۴۰۵/۰۹/۰۶', yfp: 'unknown', ywt: '09:00' }),
  khomsParseCalendarDate: () => ({ ok: true, iso: '2026-11-27' }), id: () => 'year-1', save: () => true, app() {}, nav() {}
};
vm.runInNewContext(addYearSource + '\naddYear();', yearContext);
assert.equal(yearRecord.years.length, 1, 'Khamenei year must be saved');
assert.equal(yearRecord.years[0].marja, 'آیت‌الله خامنه‌ای', 'Khamenei year must retain its own marja');
assert.equal(yearContext.state.page, 'year', 'After successful year creation, the app must navigate to that year');

// Regression test: an income item can be added, and a failed save must roll back the in-memory item.
const addItemStart = html.indexOf('function addItem()');
const addItemEnd = html.indexOf('\nfunction calcYear()', addItemStart);
const addItemSource = html.slice(addItemStart, addItemEnd);
const itemMetaStart = html.indexOf('var ITEM_META_INPUTS=');
const itemMetaEnd = html.indexOf(';', itemMetaStart) + 1;
const itemMetaSource = html.slice(itemMetaStart, itemMetaEnd);
function runAddItem(saveResult) {
  const y = { id: 'year-1', calendar: 'میلادی', items: [], result: null, status: 'old' };
  const p = { id: 'person-1', years: [y] };
  const els = makeElementMap({ it: 'income', ia: '100000', iv: '0', in: 'حقوق', incomeOwnedDate: '2026/11/27', incomeKind: 'business', incomeBusinessLine: 'کارمندی' });
  const ctx = { document: els, state: { personId: p.id, yearId: y.id }, db: { people: [p] }, validateRequiredItemFields: () => true, khomsParseCalendarDate: () => ({ ok: true, iso: '2026-11-27' }), id: () => 'item-1', save: () => saveResult, app() {}, editingItemId: null, Number, Math, Date, JSON };
  vm.runInNewContext(itemMetaSource + '\n' + addItemSource + '\naddItem();', ctx);
  return y;
}
assert.equal(runAddItem(true).items.length, 1, 'Income item should be recorded');
assert.equal(runAddItem(false).items.length, 0, 'Income item must roll back if storage fails');

// Conditional-field validation must reject an unanswered debt condition, but accept explicit yes/no answers.
const validationStart = html.indexOf('function validateRequiredItemFields(type)');
const validationEnd = html.indexOf('\n\nfunction addItem()', validationStart);
const validationSource = html.slice(validationStart, validationEnd);
function checkDebtAnswer(answer) {
  const els = makeElementMap({ m_debt_amount: '250000', m_debt_expense: answer });
  const alerts = [];
  const ctx = { document: { getElementById: els.getElementById, querySelectorAll: () => [] }, alert: msg => alerts.push(msg) };
  return { result: vm.runInNewContext(validationSource + '\nvalidateRequiredItemFields(\"debt\");', ctx), alerts };
}
assert.equal(checkDebtAnswer('').result, false, 'Unanswered debt condition must block saving');
assert.equal(checkDebtAnswer('yes').result, true, 'Explicit yes must pass required-field validation');
assert.equal(checkDebtAnswer('no').result, true, 'Explicit no must pass required-field validation');

function checkRequiredChoice(type, field, answer) {
  const els = makeElementMap({ [field]: answer });
  const alerts = [];
  const ctx = { document: { getElementById: els.getElementById, querySelectorAll: () => [] }, alert: msg => alerts.push(msg) };
  return { result: vm.runInNewContext(validationSource + `\nvalidateRequiredItemFields("${type}");`, ctx), alerts };
}
for (const [type, field] of [['family_loan','m_family_loan_direction'],['purchase_unpaid_khums','m_purchase_method'],['partner_nonpayer','m_partner_tax_status'],['agent_unpaid_khums','m_agent_authority_status']]) {
  assert.equal(checkRequiredChoice(type, field, '').result, false, `${type} must not save with its required condition blank`);
  assert.equal(checkRequiredChoice(type, field, 'yes').result, true, `${type} must accept an explicit answer`);
}
assert(html.includes('جبران خسارت یعنی دریافت پول یا مال'), 'Jabr explanation must be visible to users');
assert(html.includes("family_loan_direction':'m_family_loan_direction'") && html.includes("partner_tax_status':'m_partner_tax_status'") && html.includes("agent_authority_status':'m_agent_authority_status'"), 'New required answers must persist and be restored when editing');
const normalizeDecisionStart = html.indexOf('function decisionFor(type, meta, amount)');
const normalizeDecisionEnd = html.indexOf('\n// Independent marja profiles', normalizeDecisionStart);
const normalizeDecisionSource = html.slice(normalizeDecisionStart, normalizeDecisionEnd);
const normalizeRulesStart = html.indexOf('var DECISION_RULES =');
const normalizeRulesEnd = html.indexOf('\n};', normalizeRulesStart) + 3;
const normalizeRulesSource = html.slice(normalizeRulesStart, normalizeRulesEnd);
const decisionCtx = { Object };
vm.runInNewContext(normalizeRulesSource + '\n' + normalizeDecisionSource + '\nthis.debtNo=decisionFor("debt",{debt_amount:100,debt_expense_answer:"no"}); this.debtYes=decisionFor("debt",{debt_amount:100,debt_expense_answer:"yes",debt_worker:true,noncontinuous_expense:true,expense_and_income_same_year:true,debt_after_work_started:true}); this.familyReceived=decisionFor("family_loan",{family_loan_direction:"received"});', decisionCtx);
assert.equal(decisionCtx.debtNo.status, 'review', 'A debt unrelated to eligible expenses must remain under review');
assert.equal(decisionCtx.debtYes.status, 'deductible', 'A debt answer of yes must reach the eligible-debt branch when other conditions are met');
assert.equal(decisionCtx.familyReceived.status, 'review', 'A family fund loan received must follow the received-loan branch');


// Calendar and Persian voice-number parsers are checked with representative user inputs.
const calendarStart = html.indexOf('function khomsCalendarParts(');
const calendarEnd = html.indexOf('\nfunction khomsValidateCalendarDate', calendarStart);
const calendarSource = html.slice(calendarStart, calendarEnd);
const calendarContext = { Intl, Date, Math, String, Number };
vm.runInNewContext(calendarSource + '\nthis.parsed = khomsParseCalendarDate(\"1405/09/06\", \"شمسی\");', calendarContext);
assert.equal(calendarContext.parsed.ok, true, 'Selected-calendar date must parse');
assert.equal(calendarContext.parsed.iso, '2026-11-27', 'Persian calendar date must normalize consistently');
const voiceStart = html.indexOf('function parsePersianSpokenNumber(');
const voiceEnd = html.indexOf('\nwindow.onKhomsSpeechResult', voiceStart);
const voiceSource = html.slice(voiceStart, voiceEnd);
const voiceContext = { String, Number };
vm.runInNewContext(voiceSource + '\nthis.parsed = parsePersianSpokenNumber(\"سه میلیون و پانصد هزار تومان\");', voiceContext);
assert.equal(voiceContext.parsed, 3500000, 'Persian spoken amount must parse correctly');



// Regression tests for the new informational income/expense ledger.
const ledgerStart = html.indexOf('function khomsAuditDebtPurchaseRule(item)');
const ledgerEnd = html.indexOf('\nfunction currentDateInCalendar', ledgerStart);
const ledgerSource = html.slice(ledgerStart, ledgerEnd);
const decisionStart = html.indexOf('var DECISION_RULES = {');
const decisionEnd = html.indexOf('function decisionFor(', decisionStart);
const decisionSource = html.slice(decisionStart, decisionEnd);
const claimCases = [
  {name:'income receivable collectible on demand is taxable at recorded value',meta:{claim_is_income:true,claim_collectible_now:true,claim_cash_value:1250000},status:'taxable',base:1250000},
  {name:'income receivable not collectible and defer selected',meta:{claim_is_income:true,claim_collectible_now:false,claim_method:'defer'},status:'deferred_receivable'},
  {name:'income receivable cash settlement uses current cash value',meta:{claim_is_income:true,claim_collectible_now:false,claim_method:'cash',claim_cash_value:1000000},status:'taxable',base:1000000},
  {name:'income receivable missing cash value cannot calculate',meta:{claim_is_income:true,claim_collectible_now:true,claim_cash_value:0},status:'review'},
  {name:'non-income receivable from taxed funds is excluded',meta:{claim_is_income:false},status:'excluded'},
  {name:'claim issue 716 matured-income loan exception',meta:{claim_is_income:false,claim_matured_income_lent_to_shia:true},status:'immediate_payment_review'}
];
for (const c of claimCases) {
  const ctx={Number,Math,String};
  vm.runInNewContext(decisionSource+'\nthis.out=DECISION_RULES.claim.decide('+JSON.stringify(c.meta)+');',ctx);
  assert.equal(ctx.out.status,c.status,'Claim audit failed: '+c.name);
  if(c.base!==undefined) assert.equal(ctx.out.base,c.base,'Claim value base failed: '+c.name);
}

const expenseAuditCases = [
  {name:'issue 712 non-muana asset with debt repaid from current income',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'non_mouna',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'10000000',expense_debt_purchase_cumulative_paid:'2500000',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'non_mouna_asset_debt_paid_712_review'},
  {name:'issue 713 garden with no debt paid by year end',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'garden_shop',expense_debt_purchase_method:'credit',expense_debt_purchase_total_debt:'20000000',expense_debt_purchase_cumulative_paid:'0',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'garden_shop_unpaid_debt_713_review'},
  {name:'issue 713 partial debt repayment records proportional share only',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'garden_shop',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'12000000',expense_debt_purchase_cumulative_paid:'6000000',expense_debt_purchase_prior_recognized_percent:'25',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'garden_shop_partial_or_full_payment_713_review'},
  {name:'issue 713 unpaid trading asset flags appreciation separately',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'garden_shop',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'12000000',expense_debt_purchase_cumulative_paid:'0',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'yes',expense_debt_purchase_repayment_source:'current_income'},expected:'garden_shop_unpaid_debt_713_review'},
  {name:'issue 712 asset destroyed during the year uses the specific exception review',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'non_mouna',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'10000000',expense_debt_purchase_cumulative_paid:'2500000',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'destroyed',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'non_mouna_asset_destroyed_or_used'},
  {name:'sold asset is not conflated with destruction',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'non_mouna',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'10000000',expense_debt_purchase_cumulative_paid:'2500000',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'sold',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'non_mouna_asset_sold_review'},
  {name:'issue 714 qualifying residence occupied before year end',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'residential_home',expense_debt_purchase_method:'credit',expense_debt_purchase_total_debt:'50000000',expense_debt_purchase_cumulative_paid:'0',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'yes',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income',expense_debt_purchase_home_within_shan:'yes',expense_debt_purchase_home_occupied_by_year_end:'yes'},expected:'residential_home_muana_714_review'},
  {name:'issue 714 residence outside shan does not receive automatic exemption',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'residential_home',expense_debt_purchase_method:'credit',expense_debt_purchase_total_debt:'50000000',expense_debt_purchase_cumulative_paid:'0',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'yes',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income',expense_debt_purchase_home_within_shan:'no',expense_debt_purchase_home_occupied_by_year_end:'yes'},expected:'residential_home_714_conditions_not_met'},
  {name:'prior-year recognized share cannot exceed cumulative repayment share',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'garden_shop',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'10000000',expense_debt_purchase_cumulative_paid:'2000000',expense_debt_purchase_prior_recognized_percent:'30',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'debt_purchase_amounts_invalid'},
  {name:'debt purchase cumulative repayment greater than original debt is rejected',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'non_mouna',expense_debt_purchase_method:'loan',expense_debt_purchase_total_debt:'1000000',expense_debt_purchase_cumulative_paid:'1200000',expense_debt_purchase_prior_recognized_percent:'0',expense_debt_purchase_asset_exists:'yes',expense_debt_purchase_used_in_muana:'no',expense_debt_purchase_is_trade:'no',expense_debt_purchase_repayment_source:'current_income'},expected:'debt_purchase_amounts_invalid'},
  {name:'debt purchase incomplete details remain blocked',meta:{expense_category:'other',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_purchase_kind:'garden_shop'},expected:'debt_purchase_incomplete'},
  {name:'loan-funded expense source split matches total',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'3000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'500000',expense_debt_repayment_date:'1405/03/01',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_rule_details_incomplete'},
  {name:'mixed funding source split matches total',meta:{expense_category:'business_cost',expense_funding_source:'mixed',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'mixed',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'1600000',expense_debt_funded_expense_amount:'1600000',expense_own_funded_expense_amount:'400000',expense_debt_paid_amount:'1000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_rule_details_incomplete'},
  {name:'mixed funding total mismatch blocked',meta:{expense_category:'business_cost',expense_funding_source:'mixed',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'mixed',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'1600000',expense_debt_funded_expense_amount:'1600000',expense_own_funded_expense_amount:'300000',expense_debt_paid_amount:'900000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_amounts_inconsistent'},
  {name:'loan repayment without date blocked',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'3000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'500000',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_amounts_inconsistent'},
  {name:'ordinary repair restores existing tool without adding capacity or useful life',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_capital_nature:'routine_repair',expense_existing_asset_name:'دستگاه الف',expense_existing_asset_continues:'yes',expense_capacity_added:'no',expense_useful_life_extended:'no'},expected:'deductible'},
  {name:'repair that increases capacity requires capital review',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_capital_nature:'routine_repair',expense_existing_asset_name:'دستگاه الف',expense_existing_asset_continues:'yes',expense_capacity_added:'yes',expense_useful_life_extended:'no'},expected:'repair_capital_effect_review'},
  {name:'capital improvement requires review',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_capital_nature:'improvement'},expected:'capital_improvement_review'},
  {name:'new asset is not routine expense',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_capital_nature:'new_asset'},expected:'capital_improvement_review'},
  {name:'unknown capital nature remains review',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_capital_nature:'unknown'},expected:'capital_nature_unknown'},
  {name:'loan-funded expense is separately tracked without double counting',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'200000',expense_debt_repayment_date:'1405/03/01',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_rule_details_incomplete'},
  {name:'unpaid debt principal is recorded but not auto deducted',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_rule_details_incomplete'},
  {name:'mixed funding is review-only',meta:{expense_category:'business_cost',expense_funding_source:'mixed',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'mixed',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'1000000',expense_debt_funded_expense_amount:'1000000',expense_own_funded_expense_amount:'1000000',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_rule_details_incomplete'},
  {name:'incomplete debt details stay incomplete',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan'},expected:'debt_funding_incomplete'},
  {name:'debt amount inconsistency is rejected',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'1000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'1200000',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes'},expected:'debt_amounts_inconsistent'},
  {name:'employed worker noncontinuous debt with same-year income and post-employment expense',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'3000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'employed',expense_debt_purpose:'business',expense_debt_continuity:'noncontinuous',expense_debt_income_same_year:'yes',expense_debt_after_work_started:'yes',expense_debt_delayed_business_income:'no',expense_debt_repayment_source:'new_income',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'no'},expected:'debt_rule_details_incomplete'},
  {name:'nonemployed person noncontinuous debt without income at expense rejected',meta:{expense_category:'annual_consumable',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'not_employed',expense_debt_purpose:'living',expense_debt_continuity:'noncontinuous',expense_debt_income_existed_at_expense:'no',expense_debt_income_within_12_months:'yes',expense_debt_repayment_source:'exempted_same',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'yes'},expected:'debt_exclusion_conditions_not_met'},
  {name:'continuous expense remains used and debt paid from exempted asset',meta:{expense_category:'annual_durable',expense_funding_source:'loan',expense_use_status:'durable',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'500000',expense_debt_repayment_date:'1405/03/01',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'employed',expense_debt_purpose:'living',expense_debt_continuity:'continuous',expense_debt_continuous_still_utility:'yes',expense_debt_repayment_source:'exempted_same',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'yes'},expected:'debt_repaid_from_exempted_asset'},
  {name:'new loan replacing old debt remains outstanding',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'2000000',expense_debt_repayment_date:'1405/04/01',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'employed',expense_debt_purpose:'business',expense_debt_continuity:'noncontinuous',expense_debt_income_same_year:'yes',expense_debt_after_work_started:'yes',expense_debt_delayed_business_income:'no',expense_debt_repayment_source:'new_loan',expense_debt_exempted_asset_exists:'yes'},expected:'debt_replaced_by_new_loan'},
  {name:'nonemployed noncontinuous debt after twelve months is not excluded',meta:{expense_category:'annual_consumable',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1404/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'not_employed',expense_debt_purpose:'living',expense_debt_continuity:'noncontinuous',expense_debt_income_existed_at_expense:'yes',expense_debt_income_within_12_months:'no',expense_debt_repayment_source:'exempted_same',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'yes'},expected:'debt_exclusion_conditions_not_met'},
  {name:'new income repayment with exempted asset retained is separately flagged',meta:{expense_category:'annual_durable',expense_funding_source:'loan',expense_use_status:'durable',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'500000',expense_debt_repaid_current_year_amount:'300000',expense_debt_repayment_date:'1405/03/01',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'employed',expense_debt_purpose:'living',expense_debt_continuity:'continuous',expense_debt_continuous_still_utility:'yes',expense_debt_repayment_source:'new_income',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'no'},expected:'debt_repaid_new_income_asset_retained'},
    {name:'same-year new-income repayment with consumed exempted asset is deductible',meta:{expense_category:'annual_durable',expense_funding_source:'loan',expense_use_status:'durable',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'500000',expense_debt_repaid_current_year_amount:'300000',expense_debt_repayment_date:'1405/03/01',expense_debt_is_due:'yes',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'employed',expense_debt_purpose:'living',expense_debt_continuity:'continuous',expense_debt_continuous_still_utility:'yes',expense_debt_repayment_source:'new_income',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'yes'},expected:'deductible'},
  {name:'delayed business income debt uses issue 709 review path',meta:{expense_category:'business_cost',expense_funding_source:'loan',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_debt_source_detail:'loan',expense_debt_contract_date:'1405/01/01',expense_debt_amount:'2000000',expense_debt_funded_expense_amount:'2000000',expense_own_funded_expense_amount:'0',expense_debt_paid_amount:'2000000',expense_debt_repaid_amount:'0',expense_debt_is_due:'no',expense_debt_is_for_livelihood_or_work:'yes',expense_debt_worker_status:'employed',expense_debt_purpose:'business',expense_debt_continuity:'noncontinuous',expense_debt_delayed_business_income:'yes',expense_debt_repayment_source:'new_income',expense_debt_exempted_asset_exists:'yes',expense_debt_exempted_asset_spent:'no'},expected:'delayed_business_income_debt_review'},
  {name:'business wages/current income consumed',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_residual_asset:'no'},expected:'deductible'},
  {name:'business cost with residual asset',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_residual_asset:'yes'},expected:'capital_or_residual_benefit_review'},
  {name:'business cost residual unknown',meta:{expense_category:'business_cost',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'business_cost_residual_review'},
  {name:'taxed money',meta:{expense_category:'annual_consumable',expense_funding_source:'taxed_money',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'not_deductible_from_current_income'},
  {name:'prior-year untaxed income',meta:{expense_category:'annual_consumable',expense_funding_source:'old_untaxed_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'legacy_review'},
  {name:'unlawful',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'no',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'not_qualifying'},
  {name:'extravagant/over shan',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'no',expense_date:'1405/02/01'},expected:'not_qualifying'},
  {name:'ordinary annual consumable',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'consumable_remainder_review'},
  {name:'unused durable',meta:{expense_category:'annual_durable',expense_funding_source:'current_income',expense_use_status:'no',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'unused_durable_exception_review'},
  {name:'durable item',meta:{expense_category:'annual_durable',expense_funding_source:'current_income',expense_use_status:'durable',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'deductible'},
  {name:'uncertain shan',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'unknown',expense_date:'1405/02/01'},expected:'review'},
  {name:'missing information',meta:{expense_category:'business_cost'},expected:'incomplete'},
  {name:'603 remainder has no financial value',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_remaining_value:'no',expense_minimum_pack:'yes'},expected:'deductible'},
  {name:'603 minimum market unit',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_remaining_value:'yes',expense_minimum_pack:'yes'},expected:'deductible'},
  {name:'603 valuable excess remainder',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_remaining_value:'yes',expense_minimum_pack:'no'},expected:'valuable_excess_remainder'},
  {name:'603 unknown remainder value',meta:{expense_category:'annual_consumable',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_minimum_pack:'yes'},expected:'consumable_remainder_review'},
  {name:'605 customary early preparation exception',meta:{expense_category:'annual_durable',expense_funding_source:'current_income',expense_use_status:'no',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_pre_need_customary:'yes',expense_future_haraj:'no'},expected:'deductible'},
  {name:'605 future hardship exception',meta:{expense_category:'annual_durable',expense_funding_source:'current_income',expense_use_status:'no',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_pre_need_customary:'no',expense_future_haraj:'yes'},expected:'deductible'},
  {name:'605 no exception',meta:{expense_category:'annual_durable',expense_funding_source:'current_income',expense_use_status:'no',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_pre_need_customary:'no',expense_future_haraj:'no'},expected:'unused_durable_not_exempt_candidate'},
  {name:'605 exception answers missing',meta:{expense_category:'annual_durable',expense_funding_source:'current_income',expense_use_status:'no',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01'},expected:'unused_durable_exception_review'},
  {name:'597 depreciation of taxed business tool with use evidence',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'5000000',expense_depreciation_evidence:'دفتر حسابداری و گزارش کارکرد',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'کسب',expense_allocation_basis:'usage_log'},expected:'deductible'},
  {name:'597 depreciation of inherited business tool',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'inheritance',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'250000',expense_depreciation_evidence:'گزارش فنی',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'کسب',expense_allocation_basis:'usage_log'},expected:'deductible'},
  {name:'597 depreciation asset is itself taxed property',meta:{expense_category:'business_depreciation',expense_funding_source:'taxed_money',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'5000000',expense_depreciation_evidence:'دفتر حسابداری',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'کسب',expense_allocation_basis:'usage_log'},expected:'deductible'},
  {name:'597 market price decline is not use depreciation',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'market',expense_depreciation_amount:'5000000',expense_depreciation_evidence:'قیمت بازار',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'کسب',expense_allocation_basis:'usage_log'},expected:'depreciation_not_qualified'},
  {name:'597 asset bought from current income not covered by this depreciation rule',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'other',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'5000000',expense_depreciation_evidence:'دفتر حسابداری',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'کسب',expense_allocation_basis:'usage_log'},expected:'depreciation_not_qualified'},
  {name:'597 missing depreciation evidence remains incomplete',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'5000000'},expected:'depreciation_incomplete'},
{name:'597 mixed personal and business use remains allocation review',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'5000000',expense_depreciation_evidence:'دفتر کارکرد',expense_asset_use_scope:'mixed',expense_business_share_percent:'60',expense_shared_activity_count:'1',expense_asset_activity:'کارگاه',expense_allocation_basis:'working_hours'},expected:'mixed_use_allocation_review'},
  {name:'597 personal-only tool is not business depreciation',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'5000000',expense_depreciation_evidence:'گزارش',expense_asset_use_scope:'personal_only',expense_business_share_percent:'0',expense_shared_activity_count:'1',expense_asset_activity:'شخصی',expense_allocation_basis:'usage_log'},expected:'depreciation_not_business_use'},
  {name:'597 multiple business activities require separate allocation',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'inheritance',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'250000',expense_depreciation_evidence:'دفتر',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'2',expense_asset_activity:'دو فعالیت',expense_allocation_basis:'accounting_report'},expected:'multi_activity_allocation_review'},
  {name:'597 business-only single activity with documented amount is deductible',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'100000',expense_depreciation_evidence:'دفتر',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'فروشگاه',expense_allocation_basis:'usage_log'},expected:'deductible'},
  {name:'597 missing allocation basis remains incomplete',meta:{expense_category:'business_depreciation',expense_funding_source:'current_income',expense_use_status:'yes',expense_lawful:'yes',expense_within_shan:'yes',expense_date:'1405/02/01',expense_asset_source:'taxed',expense_asset_income_use:'yes',expense_depreciation_cause:'use',expense_depreciation_amount:'100000',expense_depreciation_evidence:'دفتر',expense_asset_use_scope:'business_only',expense_business_share_percent:'100',expense_shared_activity_count:'1',expense_asset_activity:'فروشگاه'},expected:'depreciation_incomplete'}
];
for (const c of expenseAuditCases) {
  const auditCtx={Number,Math,String};
  vm.runInNewContext(ledgerSource+'\nthis.out=khomsAuditExpenseRule({id:"case",type:"expense",amount:2000000,meta:'+JSON.stringify(c.meta)+'});',auditCtx);
  assert.equal(auditCtx.out.status,c.expected,'Expense audit case failed: '+c.name);
  assert.equal(auditCtx.out.deductionApplied,c.expected==='deductible','Expense deduction eligibility failed: '+c.name);
}
const ledgerContext = {
  Number, String, Math, Date, Array, Object, Set,
  khomsParseCalendarDate(value){const m=String(value||'').match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/);if(!m)return {ok:false};const t=Date.UTC(+m[1],+m[2]-1,+m[3],12);return {ok:true,iso:m[1]+'-'+String(+m[2]).padStart(2,'0')+'-'+String(+m[3]).padStart(2,'0'),epochDay:Math.floor(t/86400000)};},
  khomsCalendarAnniversary(iso){const a=String(iso).split('-').map(Number),d=new Date(Date.UTC(a[0]+1,a[1]-1,a[2],12));return {ok:true,iso:d.toISOString().slice(0,10)};},
  decisionFor(type){return type==='trade_asset'?{status:'taxable'}:{status:'excluded'};}
};
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"non_employed",calendar:"میلادی"},[{id:"a",type:"income",amount:120,incomeOwnedDateISO:"2024-01-01",incomeKind:"occasional"},{id:"b",type:"income",amount:80,incomeOwnedDateISO:"2024-03-01",incomeKind:"occasional"},{id:"e",type:"expense",amount:20}]);', ledgerContext);
assert.equal(ledgerContext.out.groups.length, 2, 'Non-employed income entries must remain separate periods');
assert.equal(ledgerContext.out.groups[0].incomeTotal, 120, 'Ledger must preserve income totals');
assert.equal(ledgerContext.out.unresolved.length, 1, 'Unlinked expense must remain unresolved');
assert.equal(ledgerContext.out.calculationApplied, true, 'Ledger must calculate known fiscal periods');
assert.equal(ledgerContext.out.taxableBase, 200, 'Unlinked expense must not reduce the base');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"employed",calendar:"میلادی",startISO:"2024-01-01",workStartTime:"09:00"},[{id:"salary",type:"income",amount:1000,incomeKind:"business",incomeOwnedDateISO:"2024-02-01",incomeOwnedTime:"09:00"},{id:"rent",type:"expense",amount:120,linkedIncomeId:"salary",meta:{expense_category:"annual_consumable",expense_funding_source:"current_income",expense_use_status:"yes",expense_lawful:"yes",expense_within_shan:"yes",expense_date:"2024/06/01",expense_remaining_value:"no"}}]);', ledgerContext);
assert.equal(ledgerContext.out.linkedExpenseCount, 1, 'A valid linked expense must be counted in the ledger');
assert.equal(ledgerContext.out.groups[0].expenseTotal, 120, 'Linked expense total must appear in its fiscal group');
assert.equal(ledgerContext.out.unresolved.length, 0, 'Fully qualified linked expense must be resolved');
assert.equal(ledgerContext.out.taxableBase, 880, 'Qualified expense must reduce the same-period income base');
assert.equal(ledgerContext.out.expenseAudits[0].deductionApplied, true, 'Only a fully qualified expense may be deducted');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"employed",calendar:"میلادی",startISO:"2024-01-01",workStartTime:"09:00"},[{id:"salary",type:"income",amount:1000,incomeKind:"business",incomeOwnedDateISO:"2024-02-01",incomeOwnedTime:"09:00"},{id:"e",type:"business_expense",amount:100,linkedIncomeId:"salary",meta:{expense_category:"business_cost",expense_funding_source:"current_income",expense_use_status:"yes",expense_lawful:"yes",expense_within_shan:"yes",expense_date:"2024/05/01",expense_residual_asset:"no"}}]);', ledgerContext);
assert.equal(ledgerContext.out.taxableBase, 900, 'A documented direct business expense must be deducted in its own fiscal year');
assert.equal(ledgerContext.out.expenseAudits[0].status, 'deductible', 'Direct business cost must pass the narrow qualification rules');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"non_employed",calendar:"میلادی"},[{id:"future",type:"income",amount:500,incomeOwnedDateISO:"2026-08-01",incomeKind:"occasional"}]);', ledgerContext);
assert.equal(ledgerContext.out.taxableBase, 0, 'A non-employed income must not be taxed before its one-year period');
assert.equal(ledgerContext.out.periods[0].matured, false, 'Future income period must be marked not matured');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"multiple_businesses",calendar:"میلادی"},[{id:"a",type:"income",amount:10,incomeKind:"business",incomeBusinessLine:"الف"}]);', ledgerContext);
assert.equal(ledgerContext.out.complete, false, 'Multiple-business periods must remain blocked until rule 565 is resolved');
vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"employed",calendar:"میلادی",startISO:"2024-01-01",workStartTime:"09:00"},[{id:"salary",type:"income",amount:1000,incomeKind:"business",incomeOwnedDateISO:"2024-02-01"},{id:"asset",type:"trade_asset",amount:200}]);', ledgerContext);
assert.equal(ledgerContext.out.complete, false, 'Asset/income overlap must block settlement to prevent double counting');

assert(html.includes('بررسی هزینه‌ها با پرسش‌های ثبت‌شده'), 'Plain-language expense review must be visible in calculation results');
assert(html.includes('function applyPlainLanguageLabels(root)') && html.includes("['مؤونه','هزینه‌های معمول زندگی یا کار']") && html.includes("['غیرمستمر','موردی']"), 'Plain-language display translation must cover technical wording');
assert(html.includes('برای جلوگیری از حساب دوباره'), 'Prior-year debt share must be clearly explained in plain Persian');


vm.runInNewContext(ledgerSource + '\nthis.out=khomsBuildIncomeLedger({fiscalProfile:"multiple_businesses"},[{id:"a",type:"income",amount:10,incomeKind:"business",incomeBusinessLine:"الف"}]);', ledgerContext);
assert.equal(ledgerContext.out.complete, false, 'Incomplete multi-business records must remain blocked pending rule 565');

// Expense qualification questionnaire is persisted, editable, and conservative.
assert(html.includes('function expenseReviewFieldsHtml()'), 'Expense qualification fields must render');
for (const id of ['m_expense_category','m_expense_funding','m_expense_used','m_expense_lawful','m_expense_shan','m_expense_date','m_expense_residual_asset','m_expense_remaining_value','m_expense_minimum_pack','m_expense_pre_need_customary','m_expense_future_haraj']) assert(html.includes(id), 'Missing expense review field: '+id);
for (const id of ['m_expense_asset_source','m_expense_asset_income_use','m_expense_depreciation_cause','m_expense_depreciation_amount','m_expense_depreciation_evidence']) assert(html.includes(id), 'Missing depreciation review field: '+id);
assert(html.includes('expense_funding_source'), 'Expense funding source must be persisted');
assert(html.includes('claim_matured_income_lent_to_shia') || html.includes('استثنای قرض دادن درآمدی که خمس آن مستقر شده'), 'Claim issue 716 exception must be visibly identified for separate review');
assert(html.includes('m_claim_matured_income_lent_to_shia') && html.includes('claim_matured_income_lent_to_shia'), 'Claim issue 716 exception must be editable and persisted');
assert(html.includes('function khomsAuditExpenseRule(item)') && html.includes('deductionApplied:false'), 'Expense qualification must remain non-final');
assert(html.includes("expense: ['expense-qualification'], business_expense: ['expense-qualification']"), 'Expense questions must only appear for expense entries');
assert(html.includes("'expense_category':'m_expense_category'"), 'Expense answers must be restored during edit');
assert(html.includes("'expense_residual_asset':'m_expense_residual_asset'"), 'Issue 597 residual asset answer must be restored during edit');
assert(html.includes("'expense_remaining_value':'m_expense_remaining_value'"), 'Issue 603 answers must be restored during edit');
assert(html.includes("'expense_pre_need_customary':'m_expense_pre_need_customary'"), 'Issue 605 answers must be restored during edit');
assert(html.includes('مسئله ۵۹۷') && html.includes('مسئله ۶۰۳') && html.includes('مسئله ۶۰۵'), 'New rule explanations must be visible');
assert(html.includes("'expense_depreciation_amount':'m_expense_depreciation_amount'"), 'Depreciation amount must be restored during edit');
assert(html.includes('candidate_taxed_or_inherited_tool_depreciation') && html.includes('shareNumber===100') && html.includes('activityCount===1') && html.includes('deductionApplied=true'), 'Only fully documented, business-only, single-activity depreciation may be deducted');
for (const id of ['m_expense_asset_use_scope','m_expense_business_share_percent','m_expense_shared_activity_count','m_expense_asset_activity','m_expense_allocation_basis']) assert(html.includes(id), 'Missing mixed-use allocation field: '+id);
for (const key of ['expense_asset_use_scope','expense_business_share_percent','expense_shared_activity_count','expense_asset_activity','expense_allocation_basis']) assert(html.includes("'"+key+"':'m_"+key+"'"), 'Mixed-use field must be persisted and restored: '+key);
assert(html.includes('mixed_use_allocation_review') && html.includes('multi_activity_allocation_review') && html.includes('deductionApplied:false'), 'Mixed-use and multi-activity depreciation must remain review-only');
for (const id of ['m_expense_debt_purchase_kind','m_expense_debt_purchase_method','m_expense_debt_purchase_total_debt','m_expense_debt_purchase_cumulative_paid','m_expense_debt_purchase_prior_recognized_percent','m_expense_debt_purchase_asset_exists','m_expense_debt_purchase_used_in_muana','m_expense_debt_purchase_is_trade','m_expense_debt_purchase_repayment_source','m_expense_debt_purchase_home_within_shan','m_expense_debt_purchase_home_occupied_by_year_end']) assert(html.includes(id), 'Missing 712-714 field: '+id);
for (const key of ['expense_debt_purchase_kind','expense_debt_purchase_method','expense_debt_purchase_total_debt','expense_debt_purchase_cumulative_paid','expense_debt_purchase_prior_recognized_percent','expense_debt_purchase_asset_exists','expense_debt_purchase_used_in_muana','expense_debt_purchase_is_trade','expense_debt_purchase_repayment_source','expense_debt_purchase_home_within_shan','expense_debt_purchase_home_occupied_by_year_end']) assert(html.includes("'"+key+"':'m_"+key+"'"), '712-714 field must persist and restore: '+key);
assert(html.includes('function khomsAuditDebtPurchaseRule(item)') && html.includes('deductionApplied:false') && html.includes('garden_shop_partial_or_full_payment_713_review'), '712-714 debt purchase audit must remain review-only');
for (const id of ['m_expense_debt_worker_status','m_expense_debt_purpose','m_expense_debt_continuity','m_expense_debt_income_same_year','m_expense_debt_income_existed_at_expense','m_expense_debt_income_within_12_months','m_expense_debt_after_work_started','m_expense_debt_delayed_business_income','m_expense_debt_continuous_still_utility','m_expense_debt_repayment_source','m_expense_debt_exempted_asset_exists','m_expense_debt_exempted_asset_spent','m_expense_capital_nature','m_expense_existing_asset_name','m_expense_existing_asset_continues','m_expense_capacity_added','m_expense_useful_life_extended','m_expense_debt_source_detail','m_expense_debt_contract_date','m_expense_debt_amount','m_expense_debt_funded_expense_amount','m_expense_own_funded_expense_amount','m_expense_debt_paid_amount','m_expense_debt_repaid_amount','m_expense_debt_repaid_current_year_amount','m_expense_debt_repayment_date','m_expense_debt_is_due','m_expense_debt_is_for_livelihood_or_work']) assert(html.includes(id), 'Missing repair/capital/debt field: '+id);
for (const key of ['expense_debt_worker_status','expense_debt_purpose','expense_debt_continuity','expense_debt_income_same_year','expense_debt_income_existed_at_expense','expense_debt_income_within_12_months','expense_debt_after_work_started','expense_debt_delayed_business_income','expense_debt_continuous_still_utility','expense_debt_repayment_source','expense_debt_exempted_asset_exists','expense_debt_exempted_asset_spent','expense_capital_nature','expense_existing_asset_name','expense_existing_asset_continues','expense_capacity_added','expense_useful_life_extended','expense_debt_source_detail','expense_debt_contract_date','expense_debt_amount','expense_debt_funded_expense_amount','expense_own_funded_expense_amount','expense_debt_paid_amount','expense_debt_repaid_amount','expense_debt_repayment_date','expense_debt_is_due','expense_debt_is_for_livelihood_or_work']) assert(html.includes("'"+key+"':'m_"+key+"'"), 'Repair/capital/debt field must persist and restore: '+key);
assert(html.includes('routine_repair_review') && html.includes('capital_improvement_review') && html.includes('debt_rule_details_incomplete') && html.includes('deductionApplied:false'), 'Repair, capital and debt statuses must remain review-only');



assert(html.includes('function khomsAuditPriorYearLinks(person,currentYear)'), 'Prior-year audit missing');
assert(html.includes('function priorYearTrackingHtml(person,currentYear)'), 'Prior-year tracking UI missing');
assert(html.includes("'prior_review_status':'m_prior_review_status'"), 'Prior-year answers must persist');
assert(html.includes('priorYearUnresolvedCount: priorYearAudit.unresolved.length'), 'Prior-year audit must be in calculation report');
const priorSrc=html.slice(html.indexOf('function khomsAuditPriorYearLinks'),html.indexOf('function currentDateInCalendar'));
const priorCtx={String,Number,Array};
vm.runInNewContext(priorSrc+'\nthis.out=khomsAuditPriorYearLinks({years:[{id:"old",title:"۱۴۰۴",items:[{id:"asset-1"}]}]},{id:"new",items:[{id:"now",meta:{prior_review_status:"yes",prior_item_reference:"۱۴۰۴::asset-1",prior_year_title:"۱۴۰۴",prior_recognized_amount:"1000",current_review_amount:"500"}}]});',priorCtx);
assert.equal(priorCtx.out.unresolved.length,0,'Valid prior-year reference should pass');
vm.runInNewContext(priorSrc+'\nthis.out=khomsAuditPriorYearLinks({years:[{id:"old",title:"۱۴۰۴",items:[]}]},{id:"new",items:[{id:"a",meta:{prior_review_status:"yes",prior_item_reference:"x",prior_year_title:"۱۴۰۴",prior_recognized_amount:"100",current_review_amount:"50"}},{id:"b",meta:{prior_review_status:"yes",prior_item_reference:"x",prior_year_title:"۱۴۰۴",prior_recognized_amount:"100",current_review_amount:"50"}}]});',priorCtx);
assert(priorCtx.out.duplicateReferences.includes('x'),'Duplicate previous-year reference must be detected');
vm.runInNewContext(priorSrc+'\nthis.out=khomsAuditPriorYearLinks({years:[{id:"old",title:"۱۴۰۴",items:[]}]},{id:"new",items:[{id:"a",meta:{prior_review_status:"yes",prior_item_reference:"x",prior_year_title:"۱۴۰۴",prior_recognized_amount:"100",current_review_amount:"150"}}]});',priorCtx);
assert(priorCtx.out.unresolved.some(x=>x.reason.includes('بیشتر')),'Higher current-year amount must be reviewed');
vm.runInNewContext(priorSrc+'\nthis.out=khomsAuditPriorYearLinks({years:[{id:"old",title:"۱۴۰۴",items:[]}]},{id:"new",items:[{id:"a",meta:{prior_review_status:"yes",prior_item_reference:"x",prior_year_title:"۱۴۰۴",prior_recognized_amount:"",current_review_amount:"0"}}]});',priorCtx);
assert(priorCtx.out.unresolved.length>0,'Blank prior amount must require review');
vm.runInNewContext(priorSrc+'\nthis.out=khomsAuditPriorYearLinks({years:[{id:"old",title:"۱۴۰۴",items:[]}]},{id:"new",items:[{id:"a",meta:{prior_review_status:"yes",prior_item_reference:"x",prior_year_title:"۱۴۰۳",prior_recognized_amount:"10",current_review_amount:"0"}}]});',priorCtx);
assert(priorCtx.out.unresolved.some(x=>x.reason.includes('پیدا نشد')),'Missing prior year must require review');
assert(html.includes('priorYearTrackingHtml(p,y)'), 'Prior-year section must be displayed in item form');


// Backup schema migration: accept the previous schema without losing profile or financial data,
// write new backups as schema 2, and reject unsupported future schemas.
assert(html.includes('function migrateBackupPayload(payload)'), 'Backup migration function missing');
assert(html.includes("payload.schemaVersion = 2"), 'Legacy backup must migrate to schema 2');
assert(html.includes('schemaVersion: 2'), 'New backups must use schema 2');
const migrationStart = html.indexOf('function migrateBackupPayload');
const migrationEnd = html.indexOf('function parseBackup', migrationStart);
const migrationSource = html.slice(migrationStart, migrationEnd);
const migrationCtx = { Number, Error };
vm.runInNewContext(migrationSource + '\nthis.migrated=migrateBackupPayload({app:"khoms-manager",schemaVersion:1,data:{db:{people:[{id:"p1",years:[{id:"y1",items:[{id:"i1",meta:{custom:"keep"}}]}]}]},priceDb:[]},customField:"preserve"});', migrationCtx);
assert.equal(migrationCtx.migrated.schemaVersion, 2, 'Schema 1 must migrate to schema 2');
assert.equal(migrationCtx.migrated.data.db.people[0].years[0].items[0].meta.custom, 'keep', 'Migration must preserve nested financial metadata');
assert.equal(migrationCtx.migrated.customField, 'preserve', 'Migration must preserve unknown top-level fields');
assert.equal(migrationCtx.migrated.migrationInfo.from, 1, 'Migration origin must be recorded');
vm.runInNewContext(migrationSource + '\nthis.migrated=migrateBackupPayload({app:"khoms-manager",schemaVersion:2,data:{db:{people:[]},priceDb:[]}});', migrationCtx);
assert.equal(migrationCtx.migrated.schemaVersion, 2, 'Schema 2 migration must be idempotent');
assert.throws(() => vm.runInNewContext(migrationSource + '\nmigrateBackupPayload({app:"khoms-manager",schemaVersion:3});', migrationCtx), /newer|پشتیبانی/);

// Backup restore must verify read-after-write and preserve old data when verification fails.
assert(html.includes('localStorage.getItem(KEY) !== nextDb'), 'Restore must verify the people database after writing');
assert(html.includes('var rollbackVerified = localStorage.getItem(KEY) === oldDb'), 'Restore rollback must be verified');
assert(html.includes('اگر ذخیره کامل نشود، برنامه تلاش می‌کند اطلاعات قبلی را برگرداند'), 'Restore warning must explain replacement and rollback in plain language');
const applyStart = html.indexOf('function applyBackup(text)');
const applyEnd = html.indexOf('\nfunction restoreBackupText', applyStart);
const applySource = html.slice(applyStart, applyEnd);
function runRestoreSimulation(readBackMismatch) {
  const store = new Map([['khoms_db_v1', '{"people":[{"id":"old"}]}']]);
  const writes = [];
  const localStorage = { getItem(k) { return store.has(k) ? store.get(k) : null; }, setItem(k,v) { writes.push([k,v]); store.set(k, String(v)); if (readBackMismatch && k === 'khoms_db_v1' && writes.filter(x=>x[0]===k).length===1) store.set(k, 'corrupt'); }, removeItem(k) { store.delete(k); } };
  const originalDb = { people: [{ id: 'old' }] };
  const ctx = { parseBackup: () => ({ data: { db: { people: [{ id: 'new' }] } } }), confirm: () => true, localStorage, KEY: 'khoms_db_v1', db: originalDb, storageLoadErrors: [], alert: msg => { ctx.alertMessage = msg; }, nav() {}, JSON };
  vm.runInNewContext(applySource + '\napplyBackup("valid");', ctx);
  return {ctx, store, originalDb};
}
const goodRestore = runRestoreSimulation(false);
assert.equal(goodRestore.ctx.db.people[0].id, 'new', 'Verified restore must replace the in-memory data');
const badRestore = runRestoreSimulation(true);
assert.equal(badRestore.ctx.db.people[0].id, 'old', 'Failed read-back must not replace in-memory data');
assert.equal(badRestore.store.get('khoms_db_v1'), '{"people":[{"id":"old"}]}', 'Failed restore must roll back old stored data');
assert(badRestore.ctx.alertMessage.includes('اطلاعات قبلی حفظ شد'), 'Failed restore must report verified rollback');

console.log('Khoms 2.38.87 source validation: PASS');

assert(html.includes('incomeBusinessStartISO') && html.includes('incomeBusinessDifferentType') && html.includes('incomeBusinessSeparateBooks') && html.includes('incomeBusinessSignificant') && html.includes('incomeAssignedBusinessLine'), 'Multi-business data must be collected and persisted');

assert(html.includes("expense_debt_repaid_current_year_amount':'m_expense_debt_repaid_current_year_amount"), 'Current-year debt repayment amount must be saved and restored');

assert(html.includes("'business:shared:'") && html.includes('accountingUnits') && html.includes("g.different==='no'&&g.books==='no'"), 'Same-year businesses must keep separate accounting units unless same type and same books');

assert(html.includes('income_within_12_months') && html.includes('continuous_expense') && html.includes('debt_worker_status'), 'Standalone debt records must capture employment, continuity, and 12-month conditions');

assert(html.includes('debt_expense_date') && html.includes("x.type==='debt'&&x.linkedIncomeId") && html.includes('allowPriorContinuousDebt'), 'Linked debt items must enter the income ledger with a validated realization date');

assert(html.includes('business:side:') && html.includes('lossNotOffset') && html.includes('debtDeductionTotal'), 'Side-business losses must not offset the main business and unpaid debt excess must remain blocked');

assert(html.includes('cross_salary_year_taxed') && html.includes('cross_salary_business_expense_date') && html.includes("x.type==='business_cross_jabr'"), 'Issue 702 salary-to-business deduction must be linked, dated, and confirmed as taxed');

assert(html.includes('capital_payability') && html.includes('capital_partial_payable_base') && html.includes("m.capital_payability === 'partial'"), 'Issue 640 must calculate full or partial capital tax and respect hardship exemption');

assert(html.includes('expense_asset_year_end_value') && html.includes('kafan_year_end_value') && html.includes('قیمت پایان سال'), 'Issues 604 and 611 require explicit year-end values, never purchase-price fallbacks');

assert(html.includes('value=\\\"expense_asset\\\"') && html.includes('value=\\\"annual_saving\\\"') && html.includes('value=\\\"کفن\\\"') && html.includes("'کفن': ['kafan']"), 'Issues 604, 606 and 611 must be reachable from the item selector');

assert(html.includes('needChecked') && html.includes("type==='expense_asset'") && html.includes("type==='annual_saving'") && html.includes("type==='کفن'"), 'New Sistani item types must validate required answers before saving');

assert(html.includes('reminderDaysBefore') && html.includes('updateInstallmentReminder') && html.includes('reminderMarkup'), 'Installment reminders must be stored, validated and shown before due dates');

assert(html.includes('AndroidReminder') && html.includes('syncInstallmentReminders') && html.includes('scheduleReminder'), 'Installment reminders must schedule Android notifications');

assert(html.includes('if(trigger<=Date.now()){bridge.cancelReminder(id);return;}'), 'Past installment reminder times must not be repeatedly rescheduled');

assert(html.includes('inheritance_deceased_exception') && html.includes('inheritance_deceased_debt') && html.includes('inheritance_will') && html.includes("issue: '588-591'"), 'Sistani inheritance rules 588-591 must capture the deceased tax history and will separately');

assert(html.includes('insuranceReviewFieldsHtml()') && html.includes("when: 'insurance', active: true") && html.includes('insurance_credit_used_for_purchase'), 'Insurance issues 624–625 must be active with separate premium, payout, beneficiary and investment paths');

assert(html.includes('giftReviewFieldsHtml()') && html.includes("when: 'gift', active: true") && !html.includes('m.market_value || m.amount'), 'Gift rules 584–585 must use receipt facts and never fall back to generic market value');

assert(html.includes("m.gift_receipt_status === undefined && m.received_and_owned === true") && html.includes("m.used_as_expense === true"), 'Legacy gift entries must migrate only from unambiguous saved facts');

assert(html.includes("when: 'inheritance', active: true") && html.includes("engine: 'decision_engine_v41_guarded'"), 'The tested inheritance engine must be active in the Sistani rule registry');

for (const type of ['property_asset','capital','expense_asset','annual_saving','jabr','bank_investment','claim','house_pledge','family_loan','purchase_unpaid_khums','partner_nonpayer','agent_unpaid_khums','fiscal_year_reconstruction','legacy_asset_classification','legacy_uncertain_settlement']) assert(html.includes("when: '"+type+"', active: true"), 'Guarded Sistani rule must be registered: '+type);

for(const type of ['house_saving','dowry_saving','house_rent']) assert(html.includes("when: '"+type+"', active: true"), 'Issue 612–615 engine must be active: '+type);

assert(html.includes("when: 'khul_compensation', active: true") && html.includes("khul_compensation: 'عوض خلع'"), 'Issue 586 khul compensation must be selectable and excluded independently');

assert(html.includes("when: 'government_subsidy', active: true") && html.includes('governmentSubsidyReviewFieldsHtml()') && html.includes('subsidy_credit_used_for_purchase'), 'Sistani government subsidy issues 620–621 must be active with credit transfer and investment paths');

assert(html.includes("issue: '584-585, 622-623'") && html.includes('giftTransferReviewFieldsHtml()') && html.includes('gift_donor_retrievable'), 'Gift transfer and gift card issues 622–623 must capture donor and recipient ownership');

for(const type of ['second_home','usufruct_settlement','revoked_settlement','iqalah']) assert(html.includes("when: '"+type+"', active: true"), 'Issue 616–619 engine must be active: '+type);

assert(html.includes("when: 'retirement_benefit', active: true") && html.includes('retirementBenefitReviewFieldsHtml()') && html.includes("decisionFor('insurance'"), 'Issue 626 retirement benefits must follow the insurance rule or remain explicitly unresolved as a loan contract');

assert(html.includes('insurance_spent_mouna') && html.includes('insurance_purchase_mouna') && html.includes('retirement_spent_mouna'), 'Insurance and pension receipts spent outside muuna must remain taxable');
