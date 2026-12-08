'use strict';

// Independent, conservative rules for Ayatollah Javadi Amoli.
// Sources are the official Esra/Javadi Amoli khums Q&A archive.
// This module is deliberately isolated and NOT production-enabled.
// Extracted Q&A IDs are recorded per rule; ambiguous fact patterns return review.

const REVIEW = (code, message) => ({ status: 'review', code, message, base: null, khums: null });
const EXEMPT = (code, message) => ({ status: 'excluded', code, base: 0, khums: 0, message });
const TAX = (code, base, message) => {
  if (!Number.isFinite(base) || base < 0) return REVIEW('invalid_base', 'پایه محاسبه معتبر نیست.');
  return base === 0 ? EXEMPT(code, message) : { status: 'taxable', code, base, khums: base * 0.2, message };
};
const amount = v => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : null;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v+'T00:00:00Z')) && new Date(v+'T00:00:00Z').toISOString().slice(0,10) === v;

function annualSurplus(input = {}) {
  if (!date(input.yearStart) || !date(input.yearEnd) || input.yearEnd <= input.yearStart)
    return REVIEW('fiscal_period', 'آغاز و پایان سال خمسی معتبر نیست.');
  if (!Array.isArray(input.incomes) || !input.incomes.length)
    return REVIEW('income_ledger', 'دفتر درآمد سال باید ثبت شود.');
  const supported = new Set(['salary','business','tuition','woman_income']);
  let incomeTotal = 0;
  for (const x of input.incomes) {
    const n = x && amount(x.amount);
    if (!x || !supported.has(x.kind) || n === null || !date(x.date))
      return REVIEW('income_item', 'نوع، مبلغ یا تاریخ درآمد پشتیبانی‌شده و معتبر نیست؛ هدیه، ارث و سایر دریافتی‌ها مسیر جدا می‌خواهند.');
    if (x.date < input.yearStart || x.date >= input.yearEnd)
      return REVIEW('income_outside_year', 'یکی از درآمدها خارج از سال خمسی انتخاب‌شده است.');
    incomeTotal += n;
  }
  if (!Array.isArray(input.expenses)) return REVIEW('expense_ledger', 'دفتر هزینه باید به‌صورت فهرست ثبت شود.');
  let expenseTotal = 0;
  for (const x of input.expenses) {
    const n = x && amount(x.amount);
    if (!x || n === null || !date(x.date) || !['living','business'].includes(x.kind))
      return REVIEW('expense_item', 'نوع، مبلغ یا تاریخ هزینه معتبر نیست.');
    if (x.date < input.yearStart || x.date >= input.yearEnd)
      return REVIEW('expense_outside_year', 'یکی از هزینه‌ها خارج از سال خمسی است.');
    if (x.necessary !== true || x.withinShan !== true || x.paidFromCurrentYearIncome !== true || x.consumed !== true)
      return REVIEW('expense_qualification', 'ضروری‌بودن، تناسب با شأن، پرداخت از درآمد همین سال و مصرف‌شدن هزینه باید همگی احراز شوند.');
    expenseTotal += n;
  }
  let debtTotal = 0;
  if (!Array.isArray(input.debts)) return REVIEW('debt_ledger', 'دفتر بدهی باید مشخص باشد.');
  for (const d of input.debts) {
    const n = d && amount(d.amount);
    if (!d || n === null || d.createdInCurrentYear !== true || d.relatedToCurrentYearIncome !== true)
      return REVIEW('debt_qualification', 'فقط بدهی مربوط به همان سال قابل بررسی است؛ سال ایجاد و ارتباط آن با درآمد همان سال باید روشن باشد.');
    debtTotal += n;
  }
  const base = Math.max(0, incomeTotal - expenseTotal - debtTotal);
  return { status: base ? 'taxable' : 'excluded', code: 'javadi_annual_surplus', incomeTotal, expenseTotal, debtTotal, base, khums: base * 0.2,
    message: 'مازاد درآمد سال پس از هزینه‌های واجد شرایط و بدهی‌های احراز‌شده همان سال؛ بر اساس استفتائات ۴۲۷۰۲۲ و ۴۲۶۹۷۴.',
    sources: ['427022','426974'] };
}

function capitalAndWorkplace(input = {}) {
  if (!['capital','workplace','agricultural_land','essential_tool','garden'].includes(input.kind))
    return REVIEW('capital_kind', 'نوع سرمایه یا دارایی شغلی مشخص نیست.');
  if (input.withinShan === true) return EXEMPT('capital_within_shan', 'سرمایه، محل کسب یا ابزار ضروری در حد شأن، طبق پاسخ استفتاء ۴۲۷۱۱۸ در این شاخه معاف است.');
  if (input.withinShan !== false) return REVIEW('capital_shan', 'تناسب سرمایه یا دارایی با شأن و نیاز شغلی احراز نشده است.');
  if (input.kind === 'essential_tool') return REVIEW('essential_tool_conflict', 'ضروری‌بودن ابزار با مازاد بر شأن اعلام‌شده ناسازگار است؛ اطلاعات را بازبینی کنید.');
  const currentValue = amount(input.currentValue);
  if (currentValue === null) return REVIEW('capital_value', 'ارزش فعلی دارایی ثبت نشده است.');
  const shanValue = amount(input.shanValue);
  if (shanValue === null) return REVIEW('capital_shan_value', 'ارزش متناسب با شأن باید جداگانه تعیین شود.');
  const constructionCost = input.kind === 'garden' ? amount(input.constructionCost) : 0;
  if (constructionCost === null) return REVIEW('garden_cost', 'هزینه احداث باغ باید ثبت شود.');
  const base = Math.max(0, currentValue - shanValue - constructionCost);
  return TAX('capital_excess_over_shan', base, 'فقط مقدار زائد بر شأن محاسبه شده است؛ در باغ، هزینه احداث از ارزش فعلی کسر شده است. استفتاء ۴۲۷۱۱۸.');
}

function mahrExcess(input = {}) {
  const value = amount(input.mahrInDirham);
  if (value === null) return REVIEW('mahr_amount', 'مبلغ مهریه باید بر حسب درهم ثبت شود تا با معیار پاسخ رسمی سنجیده شود.');
  const threshold = 500;
  return TAX('mahr_over_sunnah', Math.max(0, value - threshold), 'طبق استفتاء ۴۲۷۱۳۴، فقط مقدار مهریه بیش از ۵۰۰ درهم در این پاسخ مبنای خمس است.');
}

function housingSavings(input = {}) {
  const value = amount(input.amount);
  if (value === null) return REVIEW('housing_amount', 'مبلغ پس‌انداز مسکن معتبر نیست.');
  if (input.needsHouse !== true || input.cannotAcquireWithoutSaving !== true)
    return REVIEW('housing_necessity', 'نیاز واقعی به خانه و ناتوانی از تهیه آن بدون پس‌انداز باید احراز شود.');
  if (input.cashRemainingAtYearEnd === true)
    return REVIEW('housing_cash_remaining', 'در فرض باقی‌ماندن وجه نقد در پایان سال، استفتاء تفکیک جداگانه می‌خواهد؛ نتیجه قطعی خودکار صادر نمی‌شود.');
  if (input.cashRemainingAtYearEnd !== false || input.appliedToHouse !== true)
    return REVIEW('housing_application', 'مصرف پس‌انداز در تهیه خانه و باقی‌نماندن وجه نقد باید روشن باشد.');
  return EXEMPT('necessary_house_savings', 'پس‌انداز ضروری برای خانه، در فرض نیاز و ناممکن‌بودن تهیه خانه بدون آن، طبق استفتاء ۴۲۷۱۸۱ معاف است.');
}

function dowrySavings(input = {}) {
  const value = amount(input.amount);
  if (value === null) return REVIEW('dowry_amount', 'مبلغ پس‌انداز جهیزیه معتبر نیست.');
  if (input.necessary !== true || input.gradualPurchaseNecessary !== true || input.oneTimePurchasePossible !== false)
    return REVIEW('dowry_conditions', 'ضرورت تهیه تدریجی جهیزیه و ناممکن‌بودن تهیه یک‌باره باید احراز شود.');
  return EXEMPT('necessary_gradual_dowry', 'پس‌انداز تدریجی جهیزیه در فرض ضرورت و عدم امکان تهیه یک‌باره، طبق استفتاء ۴۲۷۱۶۵ جزء مؤونه دانسته شده است.');
}

function tuition(input = {}) {
  const value = amount(input.amount);
  if (value === null) return REVIEW('tuition_amount', 'مبلغ شهریه معتبر نیست.');
  if (input.receivedInYear !== true || input.remainsAtYearEnd !== true)
    return REVIEW('tuition_period', 'دریافت شهریه در سال و باقی‌ماندن آن تا پایان سال باید احراز شود.');
  return TAX('tuition_surplus', value, 'شهریه دریافتیِ باقی‌مانده در پایان سال طبق استفتاء ۴۲۷۰۸۶ مشمول خمس است.');
}

function womanIncomeTransfer(input = {}) {
  const value = amount(input.amount);
  if (value === null || !date(input.transferDate) || !date(input.yearEnd) || input.transferDate > input.yearEnd)
    return REVIEW('woman_transfer_data', 'مبلغ و تاریخ انتقال و پایان سال باید معتبر باشند.');
  if (input.genuineGift !== true) return REVIEW('woman_transfer_nature', 'هدیه واقعی باید از انتقال صوری یا قرض تفکیک شود.');
  if (input.transferDate < input.yearEnd)
    return EXEMPT('woman_genuine_gift_before_year_end', 'بخشش واقعی درآمد به همسر پیش از پایان سال، طبق استفتاء ۴۲۷۱۰۲ در این فرض پذیرفته شده است.');
  return TAX('woman_income_after_year_end', value, 'پس از پایان سال، خمس درآمد باید پیش از بخشش یا انتقال پرداخت شود؛ استفتاء ۴۲۷۱۰۲.');
}

function rentalDeposit(input = {}) {
  const value = amount(input.amount);
  if (value === null) return REVIEW('deposit_amount', 'مبلغ ودیعه معتبر نیست.');
  if (input.khumsYearPassedBeforeDeposit === false && input.usedForHousePurchaseAfterLease === true)
    return EXEMPT('rental_deposit_house_purchase', 'در فرض استفتاء ۴۲۷۱۹۷، سال خمسی پیش از رهن نگذشته و وجه پس از پایان اجاره برای خرید خانه مصرف شده است.');
  return REVIEW('rental_deposit_scope', 'فقط فرض محدود استفتاء ۴۲۷۱۹۷ پوشش داده شده است؛ سایر وضعیت‌های ودیعه نیازمند بررسی‌اند.');
}

module.exports = { annualSurplus, capitalAndWorkplace, mahrExcess, housingSavings, dowrySavings, tuition, womanIncomeTransfer, rentalDeposit };
