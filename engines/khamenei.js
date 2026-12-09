'use strict';
(function(root){

/*
 * Independent Khamenei khums calculation core.
 * Source: official "Ahkam Khums", Leader.ir:
 * https://www.leader.ir/fa/book/215/احکام-خمس
 * Scope is deliberately limited to the rules encoded below. Unknown or
 * under-specified facts return review. The limited regular-income runtime
 * is connected to production through khamenei-adapter.js and
 * khamenei-runtime.js; the capital, share, debt, gift and insurance helpers
 * in this file are not thereby enabled in the production annual ledger.
 * This is not a complete Khamenei engine.
 */

function amount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}
function capitalNeedGate(input) {
  if (input && input.livingNeedAfterKhums === 'insufficient')
    return { status: 'excluded', code: 'capital_livelihood_exception', khumsBase: 0, khums: 0, note: 'طبق استثنای سرمایه، اگر با پرداخت خمس هزینه زندگی متناسب با شأن تأمین نشود، اصل سرمایه مشمول این محاسبه نیست.' };
  if (!input || input.livingNeedAfterKhums !== 'sufficient')
    return review('capital_livelihood_uncertain', 'کفایت سرمایه باقی‌مانده پس از پرداخت خمس برای هزینه زندگی متناسب با شأن باید مشخص شود.');
  return null;
}
function review(code, message) {
  return { status: 'review', code, message, khumsBase: null, khums: null };
}
function taxable(code, base, note) {
  const b = Math.max(0, base);
  return { status: 'calculated', code, khumsBase: b, khums: b * 0.2, note };
}

/**
 * Circulating inventory: at the first fiscal year-end after purchase,
 * assess its marketable value; later year-ends assess only real growth
 * after inflation, provided there is a buyer. Official book, lines 178-184,
 * 194-200, and relevant inventory questions.
 */
function circulatingCapital(input) {
  if (!input || input.fundedByIncome !== true) return input && input.fundedByIncome === false ? { status: 'excluded', code: 'non_income_capital', khumsBase: 0, khums: 0, note: 'اصل سرمایه از درآمد کسب تأمین نشده و در این شاخه محاسبه نمی‌شود.' } : review('capital_source', 'منشأ سرمایه در گردش باید درآمد کسبِ مشمول خمس باشد.');
  const needGate = capitalNeedGate(input); if (needGate) return needGate;
  const value = amount(input.marketableValueAtYearEnd);
  if (value === null) return review('marketable_value', 'ارزش قابل فروش سرمایه در گردش در سررسید ثبت نشده است.');
  if (input.hasBuyer !== true) return review('buyer_availability', 'وجود خریدار در سررسید احراز نشده است.');
  if (input.firstYearAfterPurchase === true) return taxable('circulating_first_year', value, 'خمس ارزش قابل فروش در نخستین سررسید پس از خرید.');
  const growth = amount(input.growthSincePriorYear);
  const inflation = amount(input.inflationAdjustment);
  if (growth === null || inflation === null) return review('growth_inflation', 'افزایش ارزش و مقدار تورم باید جداگانه ثبت شوند.');
  return taxable('circulating_subsequent_year', Math.max(0, growth - inflation), 'خمس افزایش واقعی پس از کسر تورم.');
}

/**
 * Fixed business capital: first year-end after acquisition is assessed;
 * no recurring annual assessment while retained; on sale, real appreciation
 * after inflation is income of sale year. Official book, lines 182-184, 223-227.
 */
function fixedCapital(input) {
  if (!input) return review('capital_source', 'منشأ سرمایه ثابت باید مشخص شود.');
  if (input.fundedByIncome !== true && input.fundedByIncome !== false) return review('capital_source', 'منشأ سرمایه ثابت باید مشخص شود.');
  const needGate = capitalNeedGate(input); if (needGate) return needGate;
  if (input.fundedByIncome === false && input.firstYearAfterPurchase === true) return review('fixed_non_income_basis', 'برای سرمایه ثابت خریداری‌شده با مال غیر درآمدی، ارزش افزوده پس از فروش و کسر تورم بررسی می‌شود؛ ارزش مبنا و وضعیت فروش را تکمیل کنید.');
  if (input.firstYearAfterPurchase === true) {
    const value = amount(input.marketableValueAtYearEnd);
    if (value === null) return review('marketable_value', 'ارزش قابل فروش در نخستین سررسید پس از خرید لازم است.');
    return taxable('fixed_first_year', value, 'خمس ارزش قابل فروش در نخستین سررسید پس از خرید.');
  }
  if (input.sold !== true) return { status: 'excluded', code: 'fixed_retained', khumsBase: 0, khums: 0, note: 'سرمایه ثابت پس از سررسید نخست تا زمان فروش دوباره مشمول محاسبه افزایش قیمت نیست.' };
  const sale = amount(input.saleProceeds);
  const cost = amount(input.originalTaxedCost);
  const inflation = amount(input.inflationAdjustment);
  if (sale === null || cost === null || inflation === null) return review('sale_basis', 'مبلغ فروش، اصل سرمایه مخمّس و تعدیل تورم باید مشخص شوند.');
  return taxable('fixed_sale', Math.max(0, sale - cost - inflation), 'افزایش واقعی در سال فروش پس از کسر اصل سرمایه و تورم؛ برای مال غیر درآمدی نیز فقط افزایش واقعی فروش وارد درآمد سال فروش می‌شود.');
}

/**
 * Shares: first year-end after acquisition from income, assess market value.
 * Later annual real appreciation applies only when bought for price growth;
 * for preserving value or annual dividends, reassess appreciation on sale.
 * Official book, lines 309-313.
 */
function shares(input) {
  if (!input) return review('share_data', 'اطلاعات سهام کامل نیست.');
  if (input.fundedByIncome !== true && input.grantedAsProfit !== true)
    return review('share_source', 'منشأ سهام و اینکه به عنوان سود واگذار شده یا نه مشخص شود.');
  const needGate = capitalNeedGate(input); if (needGate) return needGate;
  const purpose = input.purpose;
  if (input.hasDividendIncome === true && input.dividendIncludedInIncomeLedger !== true)
    return review('share_dividend_ledger', 'سود نقدی سهام باید جداگانه در دفتر درآمد سال ثبت شود؛ این تابع فقط اصل سهام و افزایش قیمت را بررسی می‌کند.');
  if (!['price_growth', 'preserve_value', 'annual_dividend'].includes(purpose))
    return review('share_purpose', 'هدف نگهداری سهام (رشد قیمت، حفظ ارزش یا سود سالانه) مشخص شود.');
  if (input.firstYearAfterPurchase === true) {
    const value = amount(input.marketableValueAtYearEnd);
    if (value === null || input.hasBuyer !== true) return review('share_market_value', 'قیمت قابل فروش سهام و وجود خریدار در نخستین سررسید لازم است.');
    return taxable('shares_first_year', value, 'خمس ارزش قابل فروش سهام در نخستین سررسید پس از خرید.');
  }
  if (purpose === 'price_growth') {
    const growth = amount(input.growthSincePriorYear), inflation = amount(input.inflationAdjustment);
    if (growth === null || inflation === null || input.hasBuyer !== true)
      return review('share_growth', 'افزایش قیمت، تورم و امکان فروش سهام باید مشخص شود.');
    return taxable('shares_annual_growth', Math.max(0, growth - inflation), 'خمس افزایش واقعی سالانه پس از کسر تورم.');
  }
  if (input.sold !== true)
    return { status: 'excluded', code: 'shares_not_sold', khumsBase: 0, khums: 0, note: 'برای سهام با هدف حفظ ارزش یا دریافت سود سالانه، افزایش قیمت تا زمان فروش مشمول محاسبه سالانه نیست؛ سود نقدی سهام، در صورت دریافت، باید جداگانه در دفتر درآمد سال ثبت شود.' };
  const sale = amount(input.saleProceeds), cost = amount(input.originalTaxedCost), inflation = amount(input.inflationAdjustment);
  if (sale === null || cost === null || inflation === null)
    return review('shares_sale_basis', 'مبلغ فروش، اصل سرمایه مخمّس و تعدیل تورم باید مشخص شوند.');
  return taxable('shares_sale', Math.max(0, sale - cost - inflation), 'افزایش واقعی در سال فروش پس از کسر اصل سرمایه و تورم.');
}

/**
 * Debts are not generically netted against assets. This function only
 * handles the official book's stated deduction windows and matching rules.
 */
function deductibleDebt(input) {
  if (!input) return review('debt_data', 'اطلاعات بدهی کامل نیست.');
  const value = amount(input.amount);
  if (value === null) return review('debt_amount', 'مبلغ بدهی معتبر نیست.');
  if (input.kind === 'business_expense') {
    if (input.sameYearIncome === true && input.expenseCreatesNoAsset === true)
      return { status: 'deductible', code: 'business_expense_debt', deduction: value, note: 'بدهی هزینه کسبِ مربوط به همان درآمد قابل کسر است.' };
    return review('business_debt_link', 'ارتباط بدهی با درآمد همان سال و مصرفی بودن هزینه احراز نشده است.');
  }
  if (input.kind === 'living_expense') {
    if (input.createdAfterFirstIncome === true && input.createdInCurrentYear === true)
      return { status: 'deductible', code: 'current_year_living_debt', deduction: value, note: 'بدهی مؤونه سال جاری پس از اولین درآمد سال قابل کسر است.' };
    if (input.priorYearLivingExpense === true && input.paidWithinFiveDaysAfterYearEnd === true)
      return { status: 'deductible', code: 'five_day_payment_window', deduction: value, note: 'بدهی مؤونه سال قبل با رعایت مهلت پنج روز پس از سررسید پرداخت شده است.' };
    return review('living_debt_timing', 'زمان ایجاد بدهی و پرداخت نسبت به اولین درآمد و سررسید سال باید بررسی شود.');
  }
  return review('debt_kind', 'نوع بدهی در دامنه قواعد خودکار این نسخه نیست.');
}

/**
 * Gifts and inheritances: the principal is not treated as annual business
 * income. A sham transfer intended to evade an already-due khums is not
 * accepted. Appreciation held for trade is kept in review until the sale
 * facts and applicable precaution are established.
 */
function giftOrInheritance(input) {
  if (!input || !['gift', 'inheritance'].includes(input.kind))
    return review('gift_inheritance_kind', 'مشخص کنید مال هدیه است یا ارث.');
  if (input.shamTransferForKhumsEvasion === true)
    return review('sham_transfer', 'بخشش صوری برای فرار از خمس، خمس واجب را ساقط نمی‌کند؛ بدهی پیشین باید جداگانه بررسی شود.');
  if (input.sourceHadUnpaidKhums === true)
    return review('inherited_prior_liability', 'اگر خمس به خود مال پیش از انتقال تعلق گرفته باشد، وضعیت بدهی قبلی باید روشن شود.');
  if (input.heldForTrade === true && input.appreciationExists === true)
    return review('trade_appreciation_precaution', 'افزایش قیمت مال هدیه یا ارث که به قصد تجارت نگهداری شده، پس از فروش نیازمند بررسی احتیاط واجب است.');
  return { status: 'excluded', code: input.kind === 'gift' ? 'gift_principal' : 'inheritance_principal',
    khumsBase: 0, khums: 0, note: 'اصل هدیه یا ارث، با رعایت نبودن خمسِ بدهیِ قبلی و نبودن انتقال صوری، در این شاخه درآمد کسب محسوب نمی‌شود.' };
}

/**
 * Insurance proceeds: ordinary contractual compensation paid to the insured
 * is excluded under the cited istifta; reimbursement of a medical expense
 * originally paid from current-year income is treated as restored income.
 * Other policy structures are deliberately sent to review.
 */
function insuranceReceipt(input) {
  if (!input || !['contractual_compensation', 'medical_expense_reimbursement', 'other'].includes(input.kind))
    return review('insurance_kind', 'نوع دریافتی بیمه باید مشخص شود.');
  const value = amount(input.amount);
  if (value === null) return review('insurance_amount', 'مبلغ دریافتی بیمه معتبر نیست.');
  if (input.kind === 'contractual_compensation')
    return { status: 'excluded', code: 'insurance_compensation', khumsBase: 0, khums: 0,
      note: 'وجه جبران خسارت پرداختی شرکت بیمه به بیمه‌شده، طبق استفتای مربوط، خمس ندارد.' };
  if (input.kind === 'medical_expense_reimbursement') {
    if (input.originalExpensePaidFromCurrentYearIncome !== true)
      return review('insurance_medical_source', 'باید روشن شود هزینه درمان از درآمد همان سال پرداخت شده است یا خیر.');
    if (input.remainsAtYearEnd !== true && input.remainsAtYearEnd !== false)
      return review('insurance_medical_balance', 'ماندن یا مصرف شدن مبلغ تا سر سال باید مشخص شود.');
    return input.remainsAtYearEnd
      ? taxable('insurance_medical_reimbursement', value, 'بازپرداخت هزینه‌ای که از درآمد سال پرداخت شده و تا سر سال باقی مانده، درآمدِ مصرف‌نشده محسوب می‌شود.')
      : { status: 'excluded', code: 'insurance_medical_spent', khumsBase: 0, khums: 0, note: 'مبلغ بازپرداخت‌شده تا سر سال در هزینه‌های زندگی مصرف شده است.' };
  }
  return review('insurance_other', 'نوع قرارداد یا دریافتی بیمه در قواعد خودکار این نسخه پوشش داده نشده است.');
}

/**
 * Resolve the independent Khamenei fiscal-year start rule.
 * Official Leader.ir book, questions 228-230:
 * daily income -> start of work; periodic income -> first receipt;
 * agriculture -> when profit has financial value; cheque -> cashing date.
 * Occasional income is returned as separate periods and must not be merged.
 */
function khameneiFiscalPeriod(input) {
  const validDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y,m,d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y,m-1,d));
    return dt.getUTCFullYear()===y && dt.getUTCMonth()===m-1 && dt.getUTCDate()===d;
  };
  if (!input || typeof input.pattern !== 'string')
    return review('fiscal_start_pattern','نوع درآمد و مبنای آغاز سال خمسی باید مشخص شود.');
  if (input.pattern === 'daily_business') {
    if (!validDate(input.workStartDate)) return review('fiscal_work_start','تاریخ واقعی آغاز کسب روزانه معتبر نیست.');
    return {status:'resolved',mode:'single_year',startDate:input.workStartDate,rule:'daily_business_start'};
  }
  if (input.pattern === 'periodic_income') {
    if (!validDate(input.firstReceiptDate)) return review('fiscal_first_receipt','تاریخ دریافت نخستین حقوق یا درآمد دوره‌ای معتبر نیست.');
    return {status:'resolved',mode:'single_year',startDate:input.firstReceiptDate,rule:'periodic_first_receipt'};
  }
  if (input.pattern === 'agriculture') {
    if (input.profitRealizedAndValuable !== true || !validDate(input.firstValuableProfitDate))
      return review('fiscal_agricultural_profit','زمانی که محصول کشاورزی سودِ دارای ارزش مالی پیدا کرده باید احراز شود.');
    return {status:'resolved',mode:'single_year',startDate:input.firstValuableProfitDate,rule:'agricultural_valuable_profit'};
  }
  if (input.pattern === 'cheque_income') {
    if (!validDate(input.firstChequeCashDate)) return review('fiscal_cheque_cash_date','تاریخ نقدشدن نخستین چک درآمد معتبر نیست؛ تاریخ دریافت برگه چک جایگزین آن نمی‌شود.');
    return {status:'resolved',mode:'single_year',startDate:input.firstChequeCashDate,rule:'cheque_cashing_date'};
  }
  if (input.pattern === 'occasional_income') {
    if (!Array.isArray(input.incomeDates) || input.incomeDates.length===0 || input.incomeDates.some(d=>!validDate(d)))
      return review('fiscal_occasional_dates','تاریخ مالکیت تک‌تک درآمدهای اتفاقی باید معتبر و جداگانه ثبت شود.');
    return {status:'resolved',mode:'separate_periods',startDates:[...new Set(input.incomeDates)].sort(),rule:'occasional_income_separate_periods'};
  }
  return review('fiscal_start_pattern','این نوع آغاز سال خمسی هنوز در مسیر مستقل این مرجع پشتیبانی نشده است.');
}

function calculateKhamenei(input) {
  if (!input || !Array.isArray(input.incomes) || !Array.isArray(input.expenses) || (input.debts !== undefined && !Array.isArray(input.debts)))
    return review('annual_ledger', 'دفتر درآمد و هزینه کامل نیست.');
  // Fail closed until every production item has an independently audited Khamenei mapping.
  const requiredLedgers=['debts','capitalAssets','receivables','familyFunds','householdGoods','agriculturalProducts','specialItems','corporateEntities'];
  if (input.sourceAuditComplete !== true || input.unsupportedItemCount !== 0 || requiredLedgers.some(key=>!Array.isArray(input[key])))
    return review('source_scope_incomplete', 'پیش از صدور نتیجه، ممیزی همه دفترهای بدهی، سرمایه، مطالبات، صندوق خانوادگی، لوازم، محصولات کشاورزی، اقلام ویژه و شرکت‌ها باید صریحاً تکمیل شود؛ فهرست خالیِ تأییدشده با فهرست ثبت‌نشده یکسان نیست.');
  let income = 0, expenses = 0;
  for (const row of input.incomes) {
    const n = amount(row && row.amount);
    if (n === null || row.periodValid !== true) return review('income_row', 'مبلغ یا تعلق زمانی یکی از درآمدها تأیید نشده است.');
    income += n;
  }
  for (const row of input.expenses) {
    const n = amount(row && row.amount);
    if (n === null || row.eligible !== true || row.periodValid !== true)
      return review('expense_row', 'هزینه باید از نظر مشروعیت، شأن، دوره و ارتباط با درآمد تأیید شود.');
    expenses += n;
  }
  let debtDeductions = 0;
  for (const debt of input.debts || []) {
    const d = deductibleDebt(debt);
    if (d.status === 'review') return d;
    debtDeductions += d.deduction;
  }
  const base = Math.max(0, income - expenses - debtDeductions);
  return taxable('annual_income', base, 'محاسبه دفتر درآمد پس از کسر مؤونه و بدهی‌های واجد شرایط؛ سرمایه و دارایی‌های خاص باید جداگانه محاسبه شوند.');
}

const api = { khameneiFiscalPeriod, calculateKhamenei, circulatingCapital, fixedCapital, shares, deductibleDebt, giftOrInheritance, insuranceReceipt };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (root) root.KhomsKhamenei = api;
})(typeof window !== 'undefined' ? window : globalThis);
