'use strict';

// Isolated conservative rules for selected Sistani issues 642-645.
// NOT connected to the production calculator. Cross-referenced rules return review.
const review = (reason, details = {}) => ({ status: 'review', reason, ...details });
const excluded = reason => ({ status: 'excluded', base: 0, reason });
const taxable = (base, reason, extra = {}) => ({ status: 'taxable', base, reason, ...extra });
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const money = v => (typeof v === 'number' || typeof v === 'string') && !(typeof v === 'string' && v.trim() === '') && Number.isFinite(Number(v)) && Number(v) >= 0;

function goodwill642(m = {}) {
  if (!['yes','no'].includes(m.financial_value) || !['yes','no'].includes(m.sold_this_year))
    return review('ارزش مالی سرقفلی و وضعیت فروش آن مشخص نشده است.');
  if (m.financial_value === 'no') return excluded('حق فاقد ارزش مالی، موضوع این قاعده نیست.');
  if (m.sold_this_year === 'yes') {
    if (!money(m.sale_proceeds)) return review('مبلغ دریافتی فروش ثبت نشده است.');
    return review('درآمد فروش باید در دفتر درآمد همان سال و با لحاظ بهای تحصیل و احکام مرتبط ثبت شود؛ این ماژول به‌تنهایی مبلغ خمس را تعیین نمی‌کند.');
  }
  if (!['yes','no'].includes(m.acquired_from_current_year_income))
    return review('منبع پرداخت سرقفلی مشخص نیست.');
  if (m.acquired_from_current_year_income === 'yes') {
    if (!money(m.year_end_value)) return review('ارزش سرقفلی در پایان سال ثبت نشده است.');
    return taxable(Number(m.year_end_value), 'طبق مسئله 642، سرقفلیِ دارای ارزش مالی که از درآمد بین سال تحصیل شده، در حکم سرمایه یا ابزار کسب است و به قیمت پایان سال خمسی محاسبه می‌شود.', { issue: 642, valuation: 'year_end_value', appreciationIncluded: true });
  }
  if (m.money_year_passed === 'yes' && money(m.purchase_price))
    return taxable(Number(m.purchase_price), 'در فرض خرید با پولی که سال بر آن گذشته، قیمت خرید مبنای اولیه است؛ افزایش قیمت جداگانه بررسی می‌شود.', { issue: 642, appreciationIncluded: false });
  return review('وضعیت سال‌گذشتن بر پول یا قیمت خرید روشن نیست.');
}

function livestock643_644(m = {}) {
  const total = Number(m.total_count), family = Number(m.family_count);
  if (!['resale','products'].includes(m.purpose)) return review('هدف نگهداری دام مشخص نیست.');
  if (m.total_count === null || m.total_count === '' || m.family_count === null || m.family_count === '' ||
      !Number.isSafeInteger(total) || total < 1 || !Number.isSafeInteger(family) || family < 0 || family > total)
    return review('تعداد کل دام و تعداد مورد نیاز خانواده معتبر نیست.');
  if (m.purchase_source !== 'current_income')
    return review('منبع خرید غیر از درآمد سال جاری است؛ احکام سرمایه مخمّس/در حکم مخمّس باید جداگانه اعمال شود.');
  if (m.purpose === 'resale')
    return review('دامِ نگهداری‌شده برای فروش خود حیوان/گوشت، در حکم سرمایه کسب است؛ ارزش و فروعات سرمایه باید در موتور جامع اعمال شود.');
  if (!['yes','no'].includes(m.designated)) return review('مشخص کنید دام‌های مصرف خانوادگی معین‌اند یا خیر.');
  if (family === 0) {
    if (!money(m.total_value)) return review('ارزش کل دام در پایان سال ثبت نشده است.');
    return taxable(Number(m.total_value), 'دام‌های نگهداری‌شده برای تولید فرآورده‌های کسبی در حکم ابزار کسب‌اند.', { issue: 643, exempt_count: 0 });
  }
  if (!Array.isArray(m.animals) || m.animals.length !== total ||
      m.animals.some(a => !a || typeof a.id !== 'string' || !a.id.trim() || !money(a.value)) ||
      new Set(m.animals.map(a => a.id)).size !== total)
    return review('شناسه یکتا و ارزش معتبر تک‌تک دام‌ها برای تفکیک نیاز خانوادگی ثبت نشده است.');
  let exempt;
  if (m.designated === 'yes') {
    if (!Array.isArray(m.family_ids) || m.family_ids.some(id => typeof id !== 'string' || !id.trim()) || new Set(m.family_ids).size !== m.family_ids.length)
      return review('فهرست دام‌های معین خانوادگی معتبر نیست.');
    const ids = new Set(m.family_ids);
    if (ids.size !== family || m.animals.filter(a => ids.has(a.id)).length !== family)
      return review('فهرست دام‌های معین خانوادگی با تعداد اعلام‌شده سازگار نیست.');
    exempt = ids;
  } else {
    exempt = new Set([...m.animals].sort((a,b) => Number(a.value)-Number(b.value) || a.id.localeCompare(b.id)).slice(0,family).map(a=>a.id));
  }
  const base = m.animals.filter(a=>!exempt.has(a.id)).reduce((s,a)=>s+Number(a.value),0);
  return taxable(base, 'به تعداد نیاز خانوادگی از گله استثنا شد؛ در فرض نامعین بودن دام‌ها، کم‌ارزش‌ترین دام‌ها کنار گذاشته شدند.', { issue: 644, exempt_count: family, precautionApplied: m.designated === 'no' });
}

function tradeAppreciation645(m = {}) {
  if (m.trade_goods !== 'yes') return review('این قاعده فقط درباره مال‌التجاره است؛ مال غیرتجاری به مسئله 646 ارجاع دارد.');
  if (m.capital_status !== 'taxed_or_exempt') return review('مال باید مخمّس یا در حکم مخمّس باشد؛ سایر منابع مالی مسیر جدا دارند.');
  if (m.sale_possible === 'no') return excluded('امکان معامله و دریافت قیمت احراز نشده است.');
  if (m.sale_possible !== 'yes') return review('امکان معامله و دریافت قیمت مشخص نیست.');
  if (m.gold_or_currency === 'yes' || m.inflation_only === 'yes') return review('طلا/ارز یا افزایش صرفاً تورمی، استثنا و احکام ارجاعی مستقل دارد.');
  if (m.gold_or_currency !== 'no' || m.inflation_only !== 'no') return review('نوع دارایی و منشأ افزایش قیمت احراز نشده است.');
  if (m.year_end !== 'yes') return review('پایان سال خمسی احراز نشده است.');
  if (!money(m.current_value) || !money(m.cost_basis)) return review('ارزش فعلی و بهای مبنا باید ثبت شود.');
  const gain = Number(m.current_value)-Number(m.cost_basis);
  return gain > 0 ? taxable(gain, 'افزایش قیمت مال‌التجاره مخمّس/در حکم مخمّس با امکان معامله، طبق مسئله 645.', { issue: 645 }) : excluded('افزایش قیمت مثبت وجود ندارد.');
}

// Official source: Sistani Comprehensive Rulings, vol. 2 (1403), issue 646.
function nonTradeAppreciation646(m = {}) {
  if (m.trade_goods === 'yes') return review('مال‌التجاره به مسئله 645 ارجاع دارد.');
  if (m.trade_goods !== 'no') return review('غیرتجاری بودن مال احراز نشده است.');
  if (m.capital_status !== 'taxed_or_exempt')
    return review('مخمّس یا در حکم مخمّس بودن اصل مال احراز نشده است.');
  if (m.household_use === 'yes') return review('مالِ مورد استفاده در مؤونه، به بررسی مستقل نیاز دارد.');
  if (m.household_use !== 'no') return review('مؤونه نبودن مال احراز نشده است.');
  if (m.transfer_type === 'inheritance')
    return excluded('طبق مسئله 646، افزایش قیمت مال غیرتجاریِ منتقل‌شده از راه غیرمعاوضه مانند ارث، حتی پس از فروش خمس ندارد.');
  if (!['exchange','non_exchange'].includes(m.transfer_type))
    return review('معاوضی یا غیرمعاوضی بودن نحوۀ انتقال مال مشخص نیست.');
  if (m.transfer_type === 'non_exchange' && m.acquisition_kind === 'inheritance')
    return excluded('افزایش قیمت مال ارثیِ غیرتجاری خمس ندارد.');
  if (m.sold_this_year === 'no')
    return excluded('افزایش قیمت مال غیرتجاری تا زمانی که فروخته نشده، طبق مسئله 646 خمس ندارد.');
  if (m.sold_this_year !== 'yes')
    return review('فروش مال در سال جاری مشخص نشده است.');
  if (m.year_end_remaining !== 'yes' && m.year_end_remaining !== 'no')
    return review('باقی ماندن درآمد فروش تا پایان سال خمسی مشخص نشده است.');
  if (m.year_end_remaining === 'no')
    return excluded('درآمد افزایش قیمت تا پایان سال در مؤونه مصرف شده است.');
  const basis = m.transfer_type === 'exchange' ? m.purchase_price : m.value_at_acquisition;
  if (!money(basis) || !money(m.sale_price))
    return review('بهای خرید یا ارزش مال هنگام انتقال و مبلغ فروش باید ثبت شود.');
  const gain = Number(m.sale_price) - Number(basis);
  if (gain <= 0) return excluded('افزایش قیمت مثبت نسبت به بهای مبنا وجود ندارد.');
  if (m.transfer_type === 'exchange')
    return taxable(gain, 'افزایش قیمت مال غیرتجاریِ تحصیل‌شده از راه معاوضه، پس از فروش و در صورت باقی‌ماندن تا پایان سال، درآمد سال فروش است.', { issue: 646, taxableFraction: 1 });
  if (m.acquisition_kind !== 'gift')
    return review('نوع تملک غیرمعاوضی باید مشخص باشد.');
  if (m.khums_paid_from_asset === 'yes')
    return excluded('در فرض پرداخت خمس هدیه از خود مال، افزایش قیمت آن طبق مسئله 646 خمس ندارد.');
  if (m.khums_paid_from_asset !== 'no')
    return review('مشخص نیست خمس مالِ هدیه‌شده از خود آن یا از مال دیگری پرداخت شده است.');
  return taxable(gain / 5, 'در فرض هدیه غیرتجاری که خمس آن از مال دیگری پرداخت شده، یک‌پنجم افزایش قیمت حکم مال معاوضی دارد و پس از فروش و باقی‌ماندن تا پایان سال، درآمد مشمول خمس است.', { issue: 646, taxableFraction: 0.2 });
}


// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 647-651.
// Inflation ambiguity is fail-closed because issue 647 is an obligatory precaution.
function inflationAppreciation647(m = {}) {
  if (!money(m.total_gain) || !money(m.inflation_component))
    return review('افزایش کل و سهم ناشی از تورم باید با سند قابل اتکا ثبت شود.');
  const gain = Number(m.total_gain), inflation = Number(m.inflation_component);
  if (inflation > gain) return review('سهم تورمی نمی‌تواند از کل افزایش قیمت بیشتر باشد.');
  if (inflation === 0)
    return gain > 0 ? taxable(gain, 'افزایش قیمت، سود عرفیِ غیرتورمی احراز شده است؛ مسئله 647 موضوعیت ندارد.', { issue: 647, inflationReviewAmount: 0 }) : excluded('افزایش قیمت مثبت وجود ندارد.');
  return review('به موجب مسئله 647، خمسِ بخش ناشی از تورم در فرضی که سود عرفی بودن آن محرز نیست محل اشکال و مورد احتیاط واجب است؛ برای این بخش نتیجه قطعی صادر نمی‌شود.', {
    issue: 647, totalGain: gain, inflationReviewAmount: inflation,
    clearlyNonInflationaryGain: gain - inflation
  });
}

function indebtedTradeGoods648(m = {}) {
  if (m.trade_goods !== 'yes') return review('این قاعده مخصوص کالای خریداری‌شده برای تجارت است.');
  if (!['credit','current_income'].includes(m.purchase_source))
    return review('منبع خرید باید قرض/نسیه یا درآمد بین سال مشخص شود.');
  if (m.sale_possible !== 'yes') return m.sale_possible === 'no'
    ? excluded('امکان معامله و دریافت قیمت در سر سال احراز نشده است.')
    : review('امکان معامله و دریافت قیمت در سر سال مشخص نیست.');
  if (m.year_end_present !== 'yes') return review('موجود بودن کالا در سر سال خمسی احراز نشده است.');
  if (!money(m.current_value) || !money(m.purchase_price))
    return review('قیمت خرید و ارزش کالا در سر سال باید ثبت شود.');
  const current = Number(m.current_value), cost = Number(m.purchase_price);
  if (current <= cost) return excluded('افزایش قیمت مثبت وجود ندارد.');
  if (m.purchase_source === 'current_income')
    return taxable(current, 'طبق مسئله 648، کالای مال‌التجاره خریداری‌شده با درآمد بین سال به قیمت فعلی سر سال خمس دارد؛ حتی اگر افزایش قیمت ناشی از تورم باشد.', { issue: 648, valuation: 'current_value' });
  if (!money(m.inflation_component))
    return review('برای کالای خریداری‌شده با قرض/نسیه، سهم احتمالی افزایش ناشی از تورم باید بررسی شود.');
  const inflation = Number(m.inflation_component);
  if (inflation > current - cost) return review('سهم تورمی از کل افزایش قیمت بیشتر است.');
  if (inflation > 0)
    return review('افزایش ناشی از تورم به مسئله 647 ارجاع دارد و در این فرض احتیاط واجب مانع نتیجه قطعی است.', {
      issue: 648, inflationReviewAmount: inflation, clearlyNonInflationaryGain: current - cost - inflation
    });
  return taxable(current - cost, 'طبق مسئله 648، افزایش قیمت کالای تجاری خریداری‌شده با قرض/نسیه و باقی‌مانده در سر سال، درآمد سال محسوب می‌شود؛ اصل بهای خریدِ پرداخت‌نشده خمس ندارد.', { issue: 648, valuation: 'appreciation_only', unpaidPurchasePriceExcluded: true });
}

function preserveValueConversion649(m = {}) {
  if (m.purpose !== 'preserve_value') return review('قصد حفظ ارزش پول باید از قصد تجارت با عین کالا تفکیک شود.');
  if (m.capital_status !== 'taxed_or_exempt') return review('مخمّس یا در حکم مخمّس بودن پول اولیه احراز نشده است.');
  if (m.sold_this_year === 'no')
    return excluded('طبق مسئله 649، تبدیل پول مخمّس برای حفظ ارزش، مال‌التجاره نیست و افزایش سالانه تا پیش از فروش خمس ندارد.');
  if (m.sold_this_year !== 'yes') return review('فروش کالا در سال جاری مشخص نیست.');
  if (m.year_end_remaining !== 'yes' && m.year_end_remaining !== 'no')
    return review('باقی ماندن درآمد فروش تا پایان سال خمسی مشخص نیست.');
  if (m.year_end_remaining === 'no') return excluded('افزایش قیمت فروش تا پایان سال در مؤونه مصرف شده است.');
  if (!money(m.sale_price) || !money(m.purchase_price))
    return review('قیمت خرید و مبلغ فروش باید ثبت شود.');
  const gain = Number(m.sale_price) - Number(m.purchase_price);
  if (gain <= 0) return excluded('افزایش قیمت مثبت نسبت به بهای خرید وجود ندارد.');
  if (!money(m.inflation_component))
    return review('سهم احتمالی افزایش ناشی از تورم باید طبق مسئله 647 بررسی شود.');
  const inflation = Number(m.inflation_component);
  if (inflation > gain) return review('سهم تورمی از کل افزایش قیمت بیشتر است.');
  if (inflation > 0) return review('بخش ناشی از تورم به مسئله 647 و احتیاط واجب ارجاع دارد.', { issue: 649, inflationReviewAmount: inflation, clearlyNonInflationaryGain: gain - inflation });
  return taxable(gain, 'طبق مسئله 649، پس از فروش کالای تهیه‌شده صرفاً برای حفظ ارزش پول، افزایش قیمت درآمد سال فروش است و در صورت باقی‌ماندن تا پایان سال خمس دارد.', { issue: 649, valuation: 'realized_gain' });
}

function priceRiseThenFallSameYear650(m = {}) {
  if (m.sold_before_fall === 'yes')
    return review('این حکم ناظر به مالی است که پیش از کاهش قیمت فروخته نشده باشد.');
  if (m.sold_before_fall !== 'no') return review('فروخته نشدن مال پیش از کاهش قیمت احراز نشده است.');
  if (m.rise_and_fall_same_year !== 'yes')
    return review('باید احراز شود افزایش و کاهش قیمت هر دو در همان سال خمسی رخ داده‌اند.');
  if (!money(m.peak_value) || !money(m.year_end_value))
    return review('ارزش هنگام افزایش و ارزش پس از کاهش قیمت باید ثبت شود.');
  if (Number(m.year_end_value) >= Number(m.peak_value))
    return review('کاهش قیمت نسبت به ارزش قبلی احراز نشده است.');
  return excluded('طبق مسئله 650، اگر مال فروخته نشود و افزایش و کاهش قیمت در همان سال خمسی رخ دهد، خمس افزایش موقت واجب نیست.', {
    issue: 650, peakValue: Number(m.peak_value), yearEndValue: Number(m.year_end_value)
  });
}

function delayedSalePriceFall651(m = {}) {
  if (!['yes','no'].includes(m.trade_goods))
    return review('تجاری یا غیرتجاری بودن مال مشخص نیست.');
  if (m.trade_goods === 'yes') {
    if (m.sale_possible !== 'yes' || m.held_for_higher_price !== 'yes' || m.next_year_price_fell !== 'yes')
      return review('برای اجرای مسئله 651 باید امکان فروش در سر سال، نگهداری به امید افزایش بیشتر قیمت و کاهش قیمت در سال بعد همگی احراز شوند.');
    if (!money(m.purchase_price) || !money(m.prior_year_end_value) || !money(m.next_year_value))
      return review('بهای خرید و ارزش مال در پایان هر یک از دو سال باید ثبت شود.');
    if (Number(m.prior_year_end_value) <= Number(m.purchase_price) || Number(m.next_year_value) >= Number(m.prior_year_end_value))
      return review('افزایش قیمت در پایان سال اول و کاهش قیمت در سال بعد با ارقام ثبت‌شده سازگار نیست.');
    return review('طبق احتیاط واجب مسئله 651، افزایش قیمت مال‌التجاره در سر سال قبل که با امکان فروش و به امید افزایش بیشتر نگه داشته شده، با کاهش قیمت در سال بعد ساقط نمی‌شود؛ برای اجرای احتیاط یا رجوع به مجتهد جامع‌الشرایط دیگر با رعایت الأعلم فالأعلم، تأیید لازم است.', { issue: 651, candidateBase: Number(m.prior_year_end_value) - Number(m.purchase_price), valuation: 'prior_year_end_appreciation', obligatoryPrecaution: true });
  }
  if (m.purchase_source !== 'current_income' || m.household_use !== 'no' || m.khums_paid_for_prior_year !== 'no')
    return review('برای شاخه غیرتجاری، خرید از درآمد، مصرف‌نشدن در مؤونه و نپرداختن خمس سال قبل باید احراز شود.');
  if (m.next_year_price_fell !== 'yes' || !money(m.next_year_value) || !money(m.prior_year_end_value))
    return review('کاهش قیمت در سال بعد و ارزش فعلی مال باید ثبت شود.');
  if (Number(m.next_year_value) >= Number(m.prior_year_end_value))
    return review('کاهش قیمت نسبت به پایان سال قبل احراز نشده است.');
  return taxable(Number(m.next_year_value), 'طبق مسئله 651، در مال غیرتجاریِ ذخیره‌شده برای استفاده آینده، پس از کاهش قیمت در سال بعد، پرداخت خمس به قیمت فعلی کافی است و افزایش قیمت سال قبل جداگانه مطالبه نمی‌شود.', { issue: 651, valuation: 'current_value_after_decline' });
}

module.exports = {
  goodwill642, livestock643_644, tradeAppreciation645, nonTradeAppreciation646,
  inflationAppreciation647, indebtedTradeGoods648, preserveValueConversion649,
  priceRiseThenFallSameYear650, delayedSalePriceFall651
};
