(function(root){
'use strict';

// Isolated conservative rules for selected Sistani issues 642-645.
// Production wiring for selected property modes is isolated in sistani-production-adapter.js.
// Other helpers remain audit/test references; unresolved fact patterns return review.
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



// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 652-658.
function saleOfGiftedResidence652(m = {}) {
  if (m.was_household_use !== 'yes')
    return review('مؤونه بودن منزل در سال تحصیل/استفاده احراز نشده است.');
  if (!['gifted_house','gifted_purchase_money'].includes(m.gift_type))
    return review('باید روشن شود خود منزل هدیه شده یا پول خرید آن.');
  if (m.gift_type === 'gifted_house')
    return excluded('طبق مسئله 652، منزل هدیه‌شده که در سال تحصیل مؤونه شده، هنگام فروش با افزایش قیمت نیز خمس ندارد.');
  if (m.sold_after_year !== 'yes')
    return review('برای حکم افزایش قیمت، فروش پس از گذشت سال خمسی باید مشخص شود.');
  if (m.year_end_remaining !== 'yes' && m.year_end_remaining !== 'no')
    return review('باقی ماندن افزایش قیمت تا پایان سال فروش مشخص نیست.');
  if (m.year_end_remaining === 'no')
    return excluded('افزایش قیمت فروش تا پایان سال فروش در مؤونه مصرف شده است.');
  if (!money(m.purchase_price) || !money(m.sale_price))
    return review('قیمت خرید منزل و مبلغ فروش باید ثبت شود.');
  const gain = Number(m.sale_price) - Number(m.purchase_price);
  if (gain <= 0) return excluded('افزایش قیمت مثبت نسبت به قیمت خرید وجود ندارد.');
  if (!money(m.inflation_component)) return review('سهم احتمالی افزایش ناشی از تورم باید طبق مسئله 647 بررسی شود.');
  const inflation = Number(m.inflation_component);
  if (inflation > gain) return review('سهم تورمی از کل افزایش قیمت بیشتر است.');
  if (inflation > 0) return review('بخش ناشی از تورم به مسئله 647 و احتیاط واجب ارجاع دارد.', { issue: 652, inflationReviewAmount: inflation, clearlyNonInflationaryGain: gain - inflation });
  return taxable(gain, 'طبق مسئله 652، در فرض هدیه پول برای خرید منزل، بهای خرید خمس ندارد و افزایش قیمت درآمد سال فروش است؛ در صورت باقی‌ماندن تا پایان سال خمس دارد.', { issue: 652, valuation: 'realized_gain' });
}

function taxedValueBasis653(m = {}) {
  if (m.combinedKhumsPaid !== 'yes')
    return review('پرداخت خمس بر مجموع ارزش کالا و درآمد نقدی در سال مبنا احراز نشده است.');
  if (!money(m.valueAtKhumsPayment) || !money(m.currentValue))
    return review('ارزش مال در زمان پرداخت خمس و ارزش فعلی باید ثبت شود.');
  const basis = Number(m.valueAtKhumsPayment), current = Number(m.currentValue);
  if (current <= basis)
    return { status: 'basis', basisValue: basis, additionalAppreciation: 0, reason: 'افزایش قیمت بیش از ارزش مخمّس‌شده وجود ندارد.' };
  return { status: 'basis', basisValue: basis, additionalAppreciation: current - basis, issue: 653,
    reason: 'طبق مسئله 653، ارزش مخمّس‌شده در زمان پرداخت خمس مبنای محاسبه افزایش قیمت‌های بعدی است؛ بهای خرید اولیه دوباره مبنا قرار نمی‌گیرد.' };
}

function constructionLandAppreciation654(m = {}) {
  if (m.land_source !== 'taxed_or_exempt')
    return review('مخمّس یا در حکم مخمّس بودن زمین احراز نشده است.');
  if (m.construction_for_sale !== 'yes' || m.sale_after_completion !== 'yes')
    return review('قصد ساخت واحدها و فروش پس از تکمیل باید احراز شود.');
  if (m.land_sold_before_completion !== 'no')
    return review('فروخته نشدن زمین پیش از تکمیل ساخت باید احراز شود.');
  if (m.sold_completed_units !== 'yes')
    return excluded('طبق مسئله 654، افزایش قیمت زمین در دوره ساخت، پیش از فروش واحدهای تکمیل‌شده، خمس ندارد.');
  return review('پس از فروش واحدها، سهم افزایش قیمت زمین باید در درآمد سال فروش و با لحاظ تورم و مؤونه محاسبه شود؛ این قاعده منتخب به‌تنهایی مبلغ قطعی را تعیین نمی‌کند.');
}

function exchangedBusinessPremises655(m = {}) {
  if (m.old_shop_status !== 'taxed_or_exempt' || m.old_shop_held_for_sale !== 'no' || m.new_shop_business_use !== 'yes')
    return review('مخمّس یا در حکم مخمّس بودن مغازه قبلی، قصد نگهداری برای استفاده کسبی و قصد استفاده از مغازه جدید باید احراز شود.');
  if (m.direct_exchange !== 'yes')
    return review('این حکم درباره معاوضه مستقیم بدون فروش مغازه قبلی و خرید جداگانه است.');
  if (!money(m.old_shop_value) || !money(m.new_shop_value) || !money(m.cash_difference))
    return review('ارزش هر دو مغازه و مبلغ پرداختیِ اضافه باید ثبت شود.');
  const difference = Number(m.new_shop_value) - Number(m.old_shop_value);
  const cash = Number(m.cash_difference);
  if (difference <= 0 && cash === 0)
    return excluded('در معاوضه بدون ارفاق مالی، مغازه جدید خمس ندارد.');
  if (cash > 0 && !['current_income','taxed_or_exempt'].includes(m.cash_source))
    return review('منبع پرداخت مابه‌التفاوت مشخص نیست.');
  if (cash > 0 && m.cash_source === 'taxed_or_exempt')
    return excluded('مابه‌التفاوت از مال مخمّس یا در حکم مخمّس پرداخت شده و افزایش مشمول خمس نیست.');
  if (difference > 0)
    return taxable(difference, 'طبق مسئله 655، ارفاق مالی یا مابه‌التفاوت تأمین‌شده از درآمد بین سال، به مقدار تفاوت و به نرخ روز خمس دارد.', { issue: 655, valuation: 'difference_at_current_value' });
  if (cash > 0 && m.cash_source === 'current_income')
    return taxable(cash, 'طبق مسئله 655، مابه‌التفاوت پرداخت‌شده از درآمد بین سال مشمول خمس است.', { issue: 655, valuation: 'cash_difference' });
  return review('جزئیات معاوضه با حکم مسئله 655 تطبیق ندارد.');
}

function homeForApartmentsContractor656(m = {}) {
  if (m.old_home_household_use !== 'yes' || m.land_transfer_to_contractor !== 'yes')
    return review('مؤونه بودن منزل قدیمی و واگذاری سهم زمین به پیمانکار احراز نشده است.');
  if (!money(m.transferred_land_value) || !money(m.apartment_value_at_agreement))
    return review('ارزش سهم واگذارشده زمین و ارزش واحدهای توافق‌شده در زمان قرارداد باید ثبت شود.');
  if (Number(m.transferred_land_value) === Number(m.apartment_value_at_agreement))
    return excluded('طبق مسئله 656، اگر ارزش سهم زمین واگذارشده با ارزش واحدهای توافق‌شده برابر باشد، واحدهای دریافتی خمس ندارد.');
  return review('در فرض نابرابری ارزش زمین و واحدهای توافق‌شده، این قاعده منتخب برای تعیین مابه‌التفاوت کافی نیست.');
}

function shopRenovationAppreciation657(m = {}) {
  if (m.shop_status !== 'taxed_or_exempt' || m.shop_held_for_sale !== 'no')
    return review('مخمّس یا در حکم مخمّس بودن مغازه و نگهداری آن برای استفاده، نه فروش، باید احراز شود.');
  if (!money(m.appreciation_amount)) return review('مقدار افزایش قیمت ناشی از تغییرات باید مشخص شود.');
  const gain = Number(m.appreciation_amount);
  if (gain === 0) return excluded('افزایش قیمت ناشی از تغییرات وجود ندارد.');
  if (m.renovation_source === 'current_income')
    return taxable(gain, 'طبق مسئله 657، افزایش قیمت ناشی از تغییرات انجام‌شده با درآمد بین سال خمس دارد.', { issue: 657 });
  if (m.renovation_source === 'taxed_or_exempt')
    return excluded('طبق مسئله 657، افزایش قیمت ناشی از تغییرات انجام‌شده با مال مخمّس یا در حکم مخمّس خمس ندارد.');
  if (m.renovation_source !== 'loan') return review('منبع هزینه تغییرات مشخص نیست.');
  if (m.loan_unpaid_at_year_end === 'yes')
    return excluded('طبق مسئله 657، مبلغ قرضی که تا پایان سال پرداخت نشده، در این فرض موجب خمس افزایش قیمت نیست.');
  if (m.loan_unpaid_at_year_end !== 'no' || m.loan_repayment_source === undefined)
    return review('وضعیت پرداخت قرض و منبع ادای آن باید مشخص شود.');
  if (m.loan_repayment_source === 'taxed_or_exempt')
    return excluded('قرض با مال مخمّس یا در حکم مخمّس پرداخت شده و افزایش قیمت خمس ندارد.');
  if (m.loan_repayment_source === 'current_income')
    return taxable(gain, 'طبق مسئله 657، اگر قرض هزینه تغییرات با درآمد بین سال ادا شود، افزایش قیمت ناشی از آن خمس دارد.', { issue: 657 });
  return review('منبع ادای قرض مشخص نیست.');
}

function commercialPermitAppreciation658(m = {}) {
  if (m.shop_status !== 'taxed_or_exempt' || m.shop_held_for_sale !== 'no')
    return review('مخمّس بودن مغازه و نگهداری آن برای استفاده، نه فروش، باید احراز شود.');
  if (m.permit_fee_source !== 'current_income')
    return review('این قاعده ناظر به هزینه مجوز تجاری از درآمد بین سال است.');
  if (!money(m.appreciation_amount)) return review('مقدار افزایش قیمت ناشی از دریافت مجوز باید ثبت شود.');
  if (Number(m.appreciation_amount) === 0) return excluded('افزایش قیمت ناشی از مجوز تجاری احراز نشده است.');
  return taxable(Number(m.appreciation_amount), 'طبق مسئله 658، افزایش قیمت مغازه ناشی از هزینه دریافت مجوز تجاری از درآمد بین سال خمس دارد.', { issue: 658 });
}



// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 659-666.
function rentalHomeConstruction659(m = {}) {
  if (m.household_use !== 'no' || m.rental_intent !== 'yes')
    return review('این حکم مخصوص منزلی است که مؤونه شخص نیست و برای اجاره ساخته شده است.');
  if (m.land_and_materials_source !== 'taxed_or_exempt')
    return review('مخمّس یا در حکم مخمّس بودن زمین و تمام مصالح ساختمانی احراز نشده است.');
  if (!money(m.depreciation_cost_from_income) || !money(m.total_project_cost) ||
      !money(m.current_property_value) || Number(m.total_project_cost) <= 0)
    return review('هزینه‌های استهلاکی پرداخت‌شده از درآمد، کل هزینه پروژه و ارزش فعلی ملک باید ثبت شود.');
  const share = Number(m.depreciation_cost_from_income) / Number(m.total_project_cost);
  if (share > 1) return review('هزینه‌های ثبت‌شده از کل هزینه پروژه بیشتر است.');
  const candidate = Number(m.current_property_value) * share;
  return review('طبق مسئله 659، منزل به نسبت هزینه‌های استهلاکی ساخت که از درآمد بین سال پرداخت شده، متعلق خمس است؛ سهم زیر برآورد اولیه است و پیش از نتیجه قطعی باید مبنای ارزیابی و هزینه‌های قابل احتساب تأیید شود.', {
    issue: 659, candidateBase: candidate, incomeFundedShare: share, valuation: 'proportional_current_value'
  });
}

function shroudInscriptionAppreciation660(m = {}) {
  if (m.shroud_source !== 'taxed_or_exempt' || m.held_for_sale !== 'no' || m.household_use !== 'no')
    return review('مخمّس بودن کفن، نگهداری‌نشدن برای فروش و مؤونه نبودن آن باید احراز شود.');
  if (!money(m.appreciation_amount)) return review('مقدار افزایش قیمت ناشی از نوشتن قرآن و ادعیه باید ثبت شود.');
  const gain = Number(m.appreciation_amount);
  if (gain === 0) return excluded('افزایش قیمت ناشی از نوشتن قرآن و ادعیه وجود ندارد.');
  if (m.materials_source === 'taxed_or_exempt')
    return excluded('طبق مسئله 660، اگر مواد مصرفی مخمّس یا در حکم مخمّس باشد، افزایش قیمت کفن خمس ندارد.');
  if (m.materials_source === 'current_income')
    return taxable(gain, 'طبق مسئله 660، افزایش قیمت کفن ناشی از مواد مصرفی خریداری‌شده با درآمد بین سال، در پایان سال خمس دارد.', { issue: 660 });
  return review('منبع تهیه مواد مصرفی مانند گلاب و زعفران مشخص نیست.');
}

function taxedAssetYields661_662(m = {}) {
  if (m.asset_status !== 'taxed_or_exempt' || m.asset_is_household_use !== 'no')
    return review('مخمّس یا در حکم مخمّس بودن اصل مال و مؤونه نبودن آن احراز نشده است.');
  if (!['separate','attached_substantial'].includes(m.growth_type))
    return review('نوع نماء باید جداشونده/شبه‌جداشونده یا رشد متصلِ عرفاً زیادی مال باشد.');
  if (m.growth_type === 'attached_substantial' && m.connected_wealth === 'no')
    return excluded('رشد متصل افزایش عرفی ثروت ایجاد نکرده است؛ بنابراین در این فرض پایه خمس این قاعده تشکیل نمی‌شود.');
  if (m.growth_type === 'attached_substantial' && m.connected_wealth !== 'yes')
    return review('رشد متصل فقط در صورت احراز زیادی مال و افزایش ثروت عرفی مشمول این قاعده است.');
  if (!money(m.growth_value) || !money(m.yearly_expenses))
    return review('ارزش نماء و هزینه‌های سالانه مرتبط باید ثبت شود.');
  const net = Number(m.growth_value) - Number(m.yearly_expenses);
  if (net <= 0) return excluded('نماء پس از کسر هزینه‌های سالانه مازاد مثبت ندارد.');
  let base = net;
  if (m.growth_sold === 'yes') {
    if (!money(m.year_end_remaining_value)) {
      if (m.proceeds_remaining_at_year_end === 'no') return excluded('درآمد فروش نماء تا پایان سال در مؤونه مصرف شده است.');
      return review('مقدار درآمد فروش نماء که تا پایان سال باقی مانده ثبت نشده است.');
    }
    const remaining = Number(m.year_end_remaining_value);
    if (remaining > net) return review('مانده درآمد فروش نماء از ارزش نماء پس از کسر مؤونه بیشتر است.');
    if (remaining === 0) return excluded('درآمد فروش نماء تا پایان سال در مؤونه مصرف شده است.');
    base = remaining;
  } else if (m.growth_sold !== 'no') return review('وضعیت فروش نماء مشخص نیست.');
  return taxable(base, 'طبق مسائل 661 و 662، نماء مال مخمّس یا در حکم مخمّس که مؤونه نیست، پس از کسر مؤونه سال در پایان سال خمس دارد.', { issue: m.issue === 662 ? 662 : 661, valuation: 'net_annual_growth' });
}

function timberTrees663(m = {}) {
  if (m.purpose !== 'commercial_timber' || m.purchase_source !== 'current_income')
    return review('این حکم مخصوص نهال خریداری‌شده با درآمد بین سال به قصد تجارت با چوب درخت است.');
  if (!['first','later'].includes(m.year_stage) || !money(m.seedling_value) || !money(m.annual_growth_value))
    return review('مرحله سال اول یا سال‌های بعد، ارزش نهال و ارزش رشد سالانه باید مشخص شود.');
  if (m.year_stage === 'first')
    return taxable(Number(m.seedling_value) + Number(m.annual_growth_value), 'طبق مسئله 663، در سال خمسی اول خمس اصل نهال و رشد همان سال واجب است.', { issue: 663, valuation: 'seedling_plus_first_year_growth' });
  return taxable(Number(m.annual_growth_value), 'طبق مسئله 663، در سال‌های بعد خمس رشد همان سال درختان واجب است.', { issue: 663, valuation: 'annual_growth_only' });
}

function staggeredHarvest664(m = {}) {
  if (!['ripe','unripe','mixed'].includes(m.harvest_state))
    return review('وضعیت به ثمر رسیدن محصولات در سر سال مشخص نیست.');
  if (!money(m.ripe_value) || !money(m.unripe_current_value) || !money(m.year_end_allowance))
    return review('ارزش محصول رسیده، ارزش فعلی محصول نارس موجود در سر سال و مقدار مؤونه باید ثبت شود.');
  const currentIncome = Number(m.ripe_value) + Number(m.unripe_current_value);
  const surplus = currentIncome - Number(m.year_end_allowance);
  if (surplus <= 0) return excluded('محصول رسیده و ارزش فعلی محصول نارس پس از کسر مؤونه مازاد مثبت ندارد.');
  return taxable(surplus, 'طبق مسئله 664، محصول رسیده درآمد سال جاری است و محصول نارسِ موجود و دارای ارزش مالی نیز به ارزش فعلی سر سال از درآمد همین سال محسوب می‌شود؛ محصولی که بعداً به ثمر می‌رسد و در سر سال ارزش مالی ندارد، درآمد سال بعد است.', { issue: 664, valuation: 'ripe_plus_unripe_current_value_less_allowance' });
}

function orchardForProduce665(m = {}) {
  if (m.purpose !== 'produce_not_orchard_sale')
    return review('باید قصد تجارت با میوه و محصول، نه فروش خود باغ، احراز شود؛ قصد فروش باغ به مسئله 666 مربوط است.');
  if (!['taxed_or_exempt','aged_unpaid','current_income'].includes(m.orchard_source))
    return review('منبع تهیه یا احداث باغ مشخص نیست.');
  if (m.orchard_source === 'taxed_or_exempt') {
    if (m.sold_above_taxed_value === 'yes') {
      if (!money(m.taxed_value_basis) || !money(m.sale_price))
        return review('ارزش مخمّس‌شده باغ و مبلغ فروش باید ثبت شود.');
      if (Number(m.sale_price) <= Number(m.taxed_value_basis))
        return review('فروش بالاتر از ارزش مخمّس‌شده با ارقام ثبت‌شده سازگار نیست.');
      return review('طبق مسئله 665، تفاوت قیمت مخمّس و قیمت فروش درآمد سال فروش است؛ پس از ثبت در دفتر فروش و بررسی مصرف در مؤونه، خمس تعیین می‌شود.', { issue: 665, candidateBase: Number(m.sale_price) - Number(m.taxed_value_basis), valuation: 'sale_price_less_taxed_basis' });
    }
    if (m.sold_above_taxed_value === 'no' || m.orchard_appreciation_after_taxed_purchase === 'yes')
      return excluded('طبق مسئله 665، افزایش قیمت باغی که با مال مخمّس یا در حکم مخمّس احداث شده، تا زمانی که به بیش از ارزش مخمّس‌شده فروخته نشده، خمس ندارد.');
    return review('فروش باغ به بیش از ارزش مخمّس‌شده یا عدم فروش باید مشخص شود.');
  }
  if (m.orchard_source === 'aged_unpaid') {
    if (!money(m.purchase_price)) return review('قیمت خرید باغ و زمین ثبت نشده است.');
    if (m.transaction_type !== 'debt_in_dhimma')
      return review('کفایت پرداخت خمس قیمت خرید در این حکم، به فرض معامله کلی در ذمه و پرداخت پول وابسته است.');
    return taxable(Number(m.purchase_price), 'طبق مسئله 665، در فرض خرید با مال سال‌گذشتۀ پرداخت‌نشده و معامله کلی در ذمه، پرداخت خمس قیمت خرید کافی است.', { issue: 665, valuation: 'purchase_price' });
  }
  if (!money(m.current_orchard_value) || !money(m.establishment_costs))
    return review('ارزش فعلی زمین و باغ و هزینه‌های احداث باید ثبت شود.');
  const base = Math.max(0, Number(m.current_orchard_value) - Number(m.establishment_costs));
  return taxable(base, 'طبق مسئله 665، باغ احداث‌شده با درآمد بین سال در سر سال به قیمت فعلی پس از کسر مخارج، مشمول خمس است.', { issue: 665, valuation: 'current_value_less_costs' });
}

function orchardHeldForSale666(m = {}) {
  if (m.purpose !== 'sell_orchard_itself')
    return review('این حکم مخصوص باغی است که خود باغ برای فروش و تجارت نگهداری می‌شود.');
  if (!money(m.original_taxable_base) || !money(m.current_value) || !money(m.annual_growth_value))
    return review('مبنای خمس اصل باغ، ارزش فعلی و رشد سالانه باید ثبت شود.');
  if (m.sale_possible !== 'yes')
    return review('امکان معامله و دریافت قیمت در سر سال احراز نشده است.');
  if (m.khums_paid_on_original !== 'yes')
    return review('خمس اصل باغ و مبنای پرداخت آن احراز نشده است.');
  const appreciation = Math.max(0, Number(m.current_value) - Number(m.original_taxable_base));
  return taxable(appreciation + Number(m.annual_growth_value), 'طبق مسئله 666، باغی که خود آن مال‌التجاره است، علاوه بر احکام اصل و رشد، در صورت امکان معامله و دریافت قیمت، افزایش قیمت پایان هر سال نیز مشمول خمس است؛ تورم باید جداگانه طبق مسئله 647 بررسی شود.', { issue: 666, valuation: 'appreciation_plus_annual_growth' });
}



// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 667-670.
function deadLandRights667(m = {}) {
  if (m.land_type !== 'originally_dead')
    return review('این حکم مخصوص زمین موات اصلی است.');
  if (m.action === 'before_tahjir_or_revival')
    return excluded('طبق مسئله 667، پیش از تحجیر یا احیای زمین موات اصلی، حق مالکیت ایجاد نشده و خود زمین خمس ندارد.');
  if (!['tahjir','revival'].includes(m.action))
    return review('نوع اقدام، تحجیر یا احیای زمین، مشخص نیست.');
  if (m.becomes_household_use_same_year === 'yes')
    return excluded('اگر در همان سال خمسی مؤونه فرد شود، خمس ندارد.');
  if (!money(m.current_right_value) || !money(m.taxed_or_exempt_cost))
    return review('ارزش فعلی حق تحجیر/احیاء و مبلغی که با مال مخمّس یا در حکم مخمّس پرداخت شده باید ثبت شود.');
  const base = Math.max(0, Number(m.current_right_value) - Number(m.taxed_or_exempt_cost));
  if (m.consideration_paid_from_current_income === 'yes' && !money(m.consideration_amount))
    return review('مبلغ پرداخت‌شده از درآمد بین سال برای واگذاری زمین باید ثبت شود.');
  if (m.consideration_paid_from_current_income === 'yes')
    return review('حق تحجیر یا احیاء در پایان سال به قیمت فعلی ارزیابی می‌شود؛ برای جلوگیری از دوباره‌شماری مبلغ عوض و جبر مال مخمّس، تطبیق دفتر لازم است.', { issue: 667, candidateBase: base, valuation: 'current_right_value_less_taxed_cost' });
  return taxable(base, 'طبق مسئله 667، پس از تحجیر یا احیای زمین موات، حق ایجادشده در پایان سال به قیمت فعلی خمس دارد؛ مقدار مال مخمّسِ صرف‌شده قابل کسر است.', { issue: 667, valuation: 'current_right_value_less_taxed_cost' });
}

function goldCurrencyTrader668(m = {}) {
  if (m.business_type !== 'gold_or_currency')
    return review('این روش ویژه کسی است که سرمایه کسب او طلا یا ارز است.');
  if (!['fiat_value','weight_or_units'].includes(m.accounting_method))
    return review('روش محاسبه باید در ابتدای دوره حسابرسی مشخص و ثابت انتخاب شود.');
  if (!money(m.opening_units) || !money(m.closing_units) || !money(m.opening_fiat_value) || !money(m.closing_fiat_value))
    return review('مقدار یا وزن اول و آخر دوره و ارزش نقدی آنها باید ثبت شود.');
  if (m.opening_units <= 0) return review('مقدار سرمایه آغاز دوره باید مثبت باشد.');
  if (m.accounting_method === 'weight_or_units') {
    if (Number(m.closing_units) <= Number(m.opening_units))
      return excluded('طبق روش دوم مسئله 668، افزایش قیمت نقدی بدون افزایش وزن یا تعداد، سود محسوب نمی‌شود؛ کاهش مقدار نیز زیان قابل کسر نیست.');
    return review('افزایش وزن یا تعداد طلا/ارز، مبنای سود است؛ ارزش‌گذاری و کسر مؤونه‌های واجد شرایط باید در دفتر کامل انجام شود.', { issue: 668, candidateProfitUnits: Number(m.closing_units) - Number(m.opening_units), method: 'weight_or_units' });
  }
  const gain = Number(m.closing_fiat_value) - Number(m.opening_fiat_value);
  if (gain <= 0) return excluded('طبق روش اول مسئله 668، با معیار نقد رایج، سود مثبت وجود ندارد.');
  return review('طبق روش اول مسئله 668، افزایش قیمت نسبت به نقد رایج درآمد است؛ سهم تورمی، هزینه‌ها و مؤونه باید جداگانه بررسی شود.', { issue: 668, candidateProfitFiat: gain, method: 'fiat_value' });
}

function otherTraderBenchmark669(m = {}) {
  if (m.business_type === 'gold_or_currency')
    return review('طلافروش و ارزفروش تابع انتخاب دو روش مسئله 668 هستند.');
  if (m.capital_converted_to_benchmark !== 'yes' || !['gold','foreign_currency'].includes(m.benchmark_type))
    return review('برای استفاده از معیار طلا یا ارز، تبدیل/ارزش‌گذاری شرعی کل سرمایه در ابتدای کار و انتخاب معیار مشخص باید احراز شود.');
  if (m.initial_khums_settled !== 'yes')
    return review('اگر تاکنون معیار طلا یا ارز انتخاب نشده، ابتدا خمس سرمایه باید بر اساس نقد رایج پرداخت و سرمایه مخمّس سپس به معیار منتخب تبدیل شود.');
  if (!money(m.opening_benchmark_units) || !money(m.closing_benchmark_units))
    return review('مقدار معیار طلا یا ارز در آغاز و پایان دوره باید ثبت شود.');
  const gain = Number(m.closing_benchmark_units) - Number(m.opening_benchmark_units);
  if (gain <= 0) return excluded('با معیار منتخب طلا یا ارز، افزایش سرمایه مثبت وجود ندارد.');
  return review('طبق مسئله 669، سود و زیان سرمایه کسب بر اساس طلا یا ارز منتخب سنجیده می‌شود، نه تغییر ارزش پول رایج؛ مقدار سود باید با دفتر درآمد و مؤونه تطبیق داده شود.', { issue: 669, candidateProfitBenchmarkUnits: gain, benchmark: m.benchmark_type });
}

function tradeGoodsFairValuation670(m = {}) {
  if (!['merchant','non_merchant'].includes(m.owner_type))
    return review('نوع مالک و کاربرد قاعده قیمت‌گذاری مشخص نیست.');
  if (!money(m.fair_quick_sale_value) || !money(m.expected_retail_value) || !money(m.year_end_allowance))
    return review('ارزش فروش منصفانه و سریع بدون هزینه اضافی و سود انتظاری، قیمت خرده‌فروشی و مؤونه سال باید ثبت شود.');
  if (Number(m.fair_quick_sale_value) > Number(m.expected_retail_value))
    return review('قیمت فروش سریع نباید از قیمت فروش مورد انتظار با هزینه و سود بیشتر باشد.');
  if (m.valuation_method !== 'fair_quick_sale')
    return review('قیمت‌گذاری باید بر اساس فروش منصفانه و سریع، بدون هزینه عرضه اضافی و انتظار برای قیمت بالاتر باشد.');
  if (m.expert_needed === 'yes' && m.trusted_expert_confirmed !== 'yes')
    return review('در صورت ناآگاهی از قیمت، نظر کارشناس خبره و مورد اعتماد باید اخذ شود.');
  if (m.bulk_valuation === 'no' && m.owner_type === 'merchant')
    return review('قیمت‌گذاری مجموعی کالاها نیز طبق مسئله 670 کافی است؛ روش و مبنای ثبت باید روشن باشد.');
  const surplus = Number(m.fair_quick_sale_value) - Number(m.year_end_allowance);
  if (surplus <= 0) return excluded('ارزش کالاها پس از کسر مؤونه مازاد مثبت ندارد.');
  return review('طبق مسئله 670، مبنای قیمت‌گذاری، ارزش منصفانه فروش سریع و بدون هزینه عرضه و سود انتظاری است؛ تعیین خمس نهایی نیازمند تطبیق کالاهای مشمول و دفتر مؤونه است.', { issue: 670, candidateBase: surplus, valuation: 'fair_quick_sale_value_less_allowance' });
}



// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 671-675.
function hiredWorkAcrossYears671(m = {}) {
  if (!money(m.total_contract_fee) || !money(m.work_value_current_year) || !money(m.work_value_total))
    return review('مبلغ کل قرارداد و ارزش کار انجام‌شده در سال جاری و کل کار باید ثبت شود.');
  if (Number(m.work_value_total) <= 0 || Number(m.work_value_current_year) > Number(m.work_value_total))
    return review('ارزش کار سال جاری با کل کار قرارداد سازگار نیست.');
  if (m.payment_received !== 'yes' && m.payment_received !== 'no')
    return review('دریافت یا عدم دریافت اجرت باید مشخص شود.');
  const earned = Number(m.total_contract_fee) * Number(m.work_value_current_year) / Number(m.work_value_total);
  if (m.payment_received === 'no')
    return review('سهم اجرت مربوط به کار انجام‌شده در سال جاری، درآمد همان سال است؛ وضعیت طلب و وصول باید در دفتر مطالبات نیز ثبت شود.', { issue: 671, candidateIncome: earned, valuation: 'pro_rata_work_performed' });
  if (!money(m.amount_received)) return review('مبلغ دریافتی ثبت نشده است.');
  if (Number(m.amount_received) < earned)
    return review('مبلغ دریافتی کمتر از سهم اجرت کار انجام‌شده است؛ نحوه تخصیص دریافت‌ها باید روشن شود.');
  return review('طبق مسئله 671، اجرت به نسبت کار انجام‌شده در هر سال به درآمد همان سال تعلق دارد؛ سهم سال جاری باید با مؤونه و دریافت‌های واقعی تطبیق شود.', { issue: 671, candidateIncome: earned, valuation: 'pro_rata_work_performed' });
}

function multiyearOrchardSale672(m = {}) {
  if (m.orchard_status !== 'taxed_or_exempt' || m.sale_type !== 'multi_year_produce')
    return review('این حکم مخصوص فروش چندساله محصول باغ مخمّس یا در حکم مخمّس است.');
  if (!money(m.total_contract_price) || !money(m.orchard_depreciation_or_price_drop) || !money(m.current_year_allowance))
    return review('کل مبلغ قرارداد، افت قیمت/استهلاک باغ و مؤونه سال باید ثبت شود.');
  const net = Number(m.total_contract_price) - Number(m.orchard_depreciation_or_price_drop) - Number(m.current_year_allowance);
  if (net <= 0) return excluded('پس از کسر افت قیمت/استهلاک و مؤونه سال، مازاد مثبت باقی نمانده است.');
  return review('طبق مسئله 672، تمام ثمن قرارداد در سال فروش درآمد محسوب می‌شود؛ ابتدا افت قیمت باغ و سپس مؤونه کسر می‌شود. تخصیص افت به دوره‌های بعد و جلوگیری از کسر تکراری باید در دفتر قرارداد ثبت شود.', { issue: 672, candidateBase: net, valuation: 'contract_price_less_depreciation_and_allowance' });
}

function multiyearRentalContract673(m = {}) {
  if (m.property_status !== 'taxed_or_exempt' || !['house','shop','orchard','farmland'].includes(m.property_type))
    return review('این حکم مخصوص اجاره چندساله ملک مخمّس یا در حکم مخمّس است.');
  if (!money(m.total_rent) || !money(m.property_value_drop_during_lease) || !money(m.current_year_allowance))
    return review('کل اجاره‌بها، افت قیمت ملک در مدت اجاره و مؤونه سال باید ثبت شود.');
  const net = Number(m.total_rent) - Number(m.property_value_drop_during_lease) - Number(m.current_year_allowance);
  if (net <= 0) return excluded('پس از کسر افت قیمت ملک و مؤونه سال، مازاد مثبت باقی نمانده است.');
  return review('طبق مسئله 673، کل اجاره‌بها حتی اگر اقساط در سال‌های بعد وصول شود، درآمد سال انعقاد قرارداد است؛ افت قیمت و استهلاک قابل احتساب باید فقط یک‌بار کسر شود.', { issue: 673, candidateBase: net, valuation: 'rent_contract_less_depreciation_and_allowance' });
}

function deferredDepreciationAllowance674(m = {}) {
  if (!money(m.depreciation_allowance_remaining) || !money(m.current_year_depreciation) || !money(m.amount_spent_on_livelihood))
    return review('مانده مبلغ کسرشده بابت افت قیمت، استهلاک سال جاری و مبلغ مصرف‌شده در مؤونه باید ثبت شود.');
  const allowance = Number(m.depreciation_allowance_remaining);
  const depreciation = Number(m.current_year_depreciation);
  const spent = Number(m.amount_spent_on_livelihood);
  if (spent > allowance) return review('مبلغ مصرف‌شده از مانده ذخیره استهلاک بیشتر است.');
  const unappliedDepreciation = Math.max(0, depreciation - spent);
  if (unappliedDepreciation <= 0)
    return excluded('مقدار مربوط به استهلاک همان سال در مؤونه مصرف شده یا معادل استهلاک واقعی است؛ طبق مسئله 674 خمس ندارد.');
  return review('طبق مسئله 674، فقط مبلغ مربوط به افت قیمت همان سال که در مؤونه همان سال مصرف نشده، درآمد آن سال محسوب می‌شود؛ تطبیق ذخیره و استهلاک واقعی لازم است.', { issue: 674, candidateIncome: unappliedDepreciation, currentYearDepreciation: depreciation, remainingAllowance: allowance - spent });
}

function prepaidTenantRent675(m = {}) {
  if (m.paid_full_rent_from_current_income !== 'yes' || !money(m.remaining_lease_benefit_value))
    return review('پرداخت کامل اجاره از درآمد بین سال و ارزش منفعت باقیمانده در سر سال باید مشخص شود.');
  if (m.prepayment_necessary_for_dignity === 'yes')
    return excluded('طبق استثنای مسئله 675، اگر تهیه منزل در حد شأن جز با پرداخت کامل اجاره در ابتدا ممکن نبوده و ترک آن موجب کسر شأن و تقصیر در حق خانواده باشد، خمس منفعت باقیمانده لازم نیست.');
  if (m.prepayment_necessary_for_dignity !== 'no')
    return review('ضرورت پرداخت یکجای اجاره برای حفظ شأن و حق خانواده باید احراز شود.');
  if (m.remaining_lease_benefit_consumed === 'yes')
    return excluded('منفعت باقیمانده تا سر سال خمسی باقی نمانده است.');
  if (m.remaining_lease_benefit_consumed !== 'no')
    return review('باقی ماندن منفعت اجاره در سر سال مشخص نیست.');
  return taxable(Number(m.remaining_lease_benefit_value), 'طبق مسئله 675، منفعت باقیمانده اجاره‌ای که از درآمد بین سال یکجا پرداخت شده، در سر سال خمس دارد؛ مگر استثنای حفظ شأن و حق خانواده احراز شود.', { issue: 675, valuation: 'remaining_lease_benefit' });
}



// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 676-678.
function bankAgencyInvestment676(m = {}) {
  if (m.funds_source !== 'current_income')
    return review('این حکم درباره سرمایه‌گذاری از درآمد بین سال است.');
  if (m.sharia_agency_granted !== 'yes' || m.bank_invests_under_islamic_contracts !== 'yes' || m.reasonable_validity_probability !== 'yes')
    return review('وکالت شرعی به بانک، سرمایه‌گذاری مشاع بر اساس عقود اسلامی و احتمال عقلایی صحت قراردادها باید احراز شود.');
  if (!money(m.invested_amount)) return review('مبلغ سرمایه‌گذاری ثبت نشده است.');
  return review('طبق مسئله 676، اصل سرمایه‌گذاری وکالتیِ معتبر از درآمد بین سال حکم سرمایه کسب را دارد و باید طبق قواعد سرمایه کسب (مسئله 640) و با ثبت تاریخ و مبنای سرمایه بررسی شود.', { issue: 676, candidateCapital: Number(m.invested_amount), linkedRule: 640 });
}

function bankAgencyProfit677(m = {}) {
  if (m.sharia_agency_granted !== 'yes')
    return review('برای سود حساب سرمایه‌گذاری وکالتی، وجود وکالت شرعی به بانک باید مشخص شود؛ در غیر این صورت مسئله 678 اجرا می‌شود.');
  if (m.profit_state === 'realized_and_credited') {
    if (!money(m.profit_amount)) return review('مبلغ سود قطعی و واریزشده ثبت نشده است.');
    if (Number(m.profit_amount) === 0) return excluded('سود قطعی مثبت واریز نشده است.');
    return taxable(Number(m.profit_amount), 'طبق مسئله 677، سود قطعی و واریزشده درآمد سال حصول آن است؛ اگر تا پایان سال در مؤونه مصرف نشود خمس دارد.', { issue: 677, valuation: 'profit_when_realized_and_credited' });
  }
  if (m.profit_state === 'advance_no_profit')
    return excluded('طبق مسئله 677، مبلغ علی‌الحساب در فرضی که سود هنوز حاصل نشده، فعلاً خمس ندارد و حکم مال قرض را دارد.');
  if (m.profit_state === 'advance_profit_uncertain' && m.investigation_easy !== 'yes')
    return excluded('طبق مسئله 677، اگر حصول سود مشکوک و تحقیق آسان و میسر نباشد، مبلغ علی‌الحساب فعلاً خمس ندارد.');
  if (m.profit_state === 'advance_profit_uncertain' && m.investigation_easy === 'yes')
    return review('تحقیق درباره تحقق سود آسان است؛ ابتدا باید سود واقعی روشن شود.');
  return review('وضعیت سود قطعی، علی‌الحساب یا مشکوک مشخص نیست.');
}

function bankNonAgencyProfit678(m = {}) {
  if (m.sharia_agency_granted === 'yes')
    return review('در فرض وجود وکالت شرعی، مسئله 677 اعمال می‌شود.');
  if (m.withdrawn_from_account !== 'yes')
    return excluded('طبق مسئله 678، سود بدون وکالت شرعی تا زمانی که از حساب برداشت نشده، فعلاً مشمول خمس نیست.');
  if (m.bank_type === 'private')
    return review('در بانک خصوصی، مالکیت و جواز تصرف در سود بدون وکالت وابسته به رضایت مالکان واقعی است؛ باید رضایت احراز شود.');
  if (!['state','mixed_state_private'].includes(m.bank_type) || m.bank_country_islamic !== 'yes')
    return review('نوع بانک و اسلامی بودن کشور برای حکم مجهول‌المالک باید مشخص شود.');
  if (m.half_donation_paid_to_devout_shia !== 'yes')
    return review('در فرض بانک دولتی یا مشترک در کشور اسلامی، پرداخت نصف به فقرای متدین شیعه و رعایت اجازه تصرف لازم است.');
  if (m.authorized_half_taken_into_ownership !== 'yes')
    return review('تملک و قبض نصف مجاز باید احراز شود.');
  if (!money(m.authorized_half_amount)) return review('مبلغ نصف مجاز که قبض و تملک شده ثبت نشده است.');
  if (m.remaining_at_year_end === 'no')
    return excluded('نصف مجازِ قبض‌شده تا پایان سال باقی نمانده است.');
  if (m.remaining_at_year_end !== 'yes')
    return review('باقی ماندن نصف مجاز تا پایان سال مشخص نیست.');
  return taxable(Number(m.authorized_half_amount), 'طبق مسئله 678، نصف مجازِ قبض و تملک‌شده درآمد بین سال است و اگر تا پایان سال باقی بماند و در مؤونه مصرف نشود خمس دارد.', { issue: 678, valuation: 'authorized_half_taken_into_ownership' });
}



// Official source tranche: Sistani Comprehensive Rulings, vol. 2 (1403), issues 679-683.
function corporateShareholderAuthorization679(m = {}) {
  if (m.entity_type !== 'joint_stock_company')
    return review('این حکم درباره شرکت سهامی حاصل از تجمّع اشخاص حقیقی است.');
  if (m.company_manager_authorized !== 'yes')
    return review('بدون اذن یا وکالت سهامداران به مدیران، هر سهامدار باید خمس سهم یا سود خود را جداگانه محاسبه کند.');
  if (m.authorization_scope !== 'shares_and_profit')
    return review('دامنه اذن مدیران برای پرداخت خمس اصل سهام یا سود شرکت روشن نیست.');
  if (!money(m.shareholder_amount)) return review('مبلغ سهم یا سود متعلق به سهامدار ثبت نشده است.');
  return review('طبق مسئله 679، مدیران فقط با اذن یا وکالت سهامداران می‌توانند خمس سهام یا سود شرکت را از طرف آنان بپردازند؛ مبلغ و نوع مال باید در دفتر هر سهامدار جداگانه تطبیق شود.', { issue: 679, candidateAmount: Number(m.shareholder_amount) });
}

function sharesBoughtWithTaxedFunds680_681(m = {}) {
  if (m.purchase_source !== 'taxed_or_exempt')
    return review('این دو شاخه مخصوص سهامی است که با مال مخمّس یا در حکم مخمّس خریداری شده است.');
  if (!['trade_shares','investment_not_trade'].includes(m.purpose))
    return review('قصد تجارت با خود سهام یا نگهداری سرمایه‌گذاری بدون قصد خرید و فروش باید مشخص شود.');
  if (!money(m.purchase_value) || !money(m.current_value))
    return review('ارزش خرید و ارزش فعلی سهام باید ثبت شود.');
  const gain = Number(m.current_value) - Number(m.purchase_value);
  if (m.purpose === 'trade_shares') {
    if (m.sale_possible !== 'yes')
      return review('برای سهامِ مال‌التجاره، امکان فروش و دریافت ثمن در سر سال باید احراز شود.');
    if (gain <= 0) return excluded('افزایش قیمت مثبت نسبت به مبنای مخمّس‌شده وجود ندارد.');
    if (m.inflation_only === 'yes')
      return review('افزایش ناشی از تورم به مسئله 647 ارجاع دارد و نتیجه قطعی صادر نمی‌شود.');
    return taxable(gain, 'طبق مسئله 680، افزایش قیمت سهام مخمّس که خود سهام با قصد تجارت نگهداری می‌شود، در صورت امکان فروش و دریافت ثمن، درآمد سال است.', { issue: 680, valuation: 'saleable_appreciation' });
  }
  if (m.sold_this_year !== 'yes')
    return excluded('طبق مسئله 681، افزایش قیمت بازاری سهام غیرتجاری تا پیش از فروش خمس ندارد.');
  if (!money(m.sale_price)) return review('مبلغ فروش سهام ثبت نشده است.');
  const realized = Number(m.sale_price) - Number(m.purchase_value);
  if (realized <= 0) return excluded('افزایش قیمت تحقق‌یافته در فروش وجود ندارد.');
  if (m.sale_proceeds_spent_on_livelihood === 'yes')
    return excluded('افزایش قیمت در همان سال فروش و پیش از سال خمسی در مؤونه مصرف شده است.');
  if (m.sale_proceeds_spent_on_livelihood !== 'no')
    return review('مصرف یا باقی‌ماندن درآمد فروش تا پایان سال مشخص نیست.');
  return taxable(realized, 'طبق مسئله 681، افزایش قیمت سهام غیرتجاری پس از فروش درآمد سال فروش است و اگر تا پایان سال در مؤونه مصرف نشود خمس دارد.', { issue: 681, valuation: 'realized_gain' });
}

function sharesBoughtWithCurrentIncome682(m = {}) {
  if (m.purchase_source !== 'current_income')
    return review('این حکم درباره سهامی است که با درآمد بین سال خریداری شده است.');
  if (m.capital_exception_applies === 'yes')
    return review('استثنای سرمایه کسب باید طبق مسئله 640 به‌طور مستقل بررسی شود.');
  if (!money(m.year_end_value)) return review('ارزش سهام در پایان سال خمسی ثبت نشده است.');
  if (m.is_household_use === 'yes')
    return review('سهام مؤونه محسوب نمی‌شود؛ علت انتخاب مؤونه باید بررسی و اصلاح شود.');
  return taxable(Number(m.year_end_value), 'طبق مسئله 682، سهام خریداری‌شده با درآمد بین سال، جز در استثنای سرمایه کسب، در پایان سال به ارزش فعلی مشمول خمس است.', { issue: 682, valuation: 'year_end_value' });
}

function corporateShareProfit683(m = {}) {
  if (m.profit_state === 'received_or_credited') {
    if (!money(m.profit_amount)) return review('مبلغ سود دریافت‌شده یا واریزشده ثبت نشده است.');
    if (m.profit_spent_on_livelihood === 'yes')
      return excluded('سود دریافت‌شده یا واریزشده در مؤونه مصرف شده است.');
    if (m.profit_spent_on_livelihood !== 'no')
      return review('مصرف یا باقی‌ماندن سود تا پایان سال مشخص نیست.');
    return taxable(Number(m.profit_amount), 'طبق بند 1 مسئله 683، سود دریافت یا واریزشده شرکت که مازاد بر مؤونه باشد خمس دارد.', { issue: 683, valuation: 'received_or_credited_profit' });
  }
  if (m.profit_state === 'earned_unavailable') {
    if (!money(m.profit_current_value)) return review('ارزش فعلی سود قطعیِ حاصل‌شده ولی غیرقابل دریافت باید ثبت شود.');
    if (m.pay_current_value_now === 'yes')
      return review('طبق بند 2 مسئله 683، می‌توان خمس سود را به قیمت فعلی در سر سال نقداً پرداخت کرد؛ ثبت پرداخت و مجوز تصرف وکیل باید تکمیل شود.', { issue: 683, candidateBase: Number(m.profit_current_value), valuation: 'current_value_of_unavailable_profit' });
    if (m.wait_for_receipt === 'yes')
      return review('می‌توان تا دریافت سود صبر کرد و هنگام دریافت، خمس آن را فوراً از درآمد سال قبل پرداخت کرد؛ این طلب باید به‌عنوان بدهی خمسِ سال قبل پیگیری شود.', { issue: 683, deferredPriorYearKhums: true });
    return review('روش پرداخت خمس سود قطعی ولی غیرقابل دریافت باید مشخص شود.');
  }
  if (m.profit_state === 'retained_by_company') {
    if (m.retained_purpose === 'reinvestment_or_future_depreciation')
      return review('طبق بند 3 مسئله 683، سود حاصل‌شده‌ای که به عنوان سود انباشته برای افزایش سهام، سرمایه‌گذاری مجدد یا هزینه استهلاک آینده کنار گذاشته می‌شود مؤونه نیست و خمس دارد؛ سهم سهامدار و ارزش آن باید مستند شود.');
    return review('علت و وضعیت سود انباشته شرکت مشخص نیست.');
  }
  if (m.profit_state === 'advance_not_earned')
    return excluded('طبق بند 4 مسئله 683، مبلغ علی‌الحساب پرداختی پیش از حصول سود فعلاً خمس ندارد.');
  if (m.profit_state === 'advance_profit_uncertain' && m.investigation_easy !== 'yes')
    return excluded('طبق بند 4 مسئله 683، اگر حصول سود مشکوک و تحقیق میسر نباشد، مبلغ علی‌الحساب فعلاً خمس ندارد.');
  if (m.profit_state === 'advance_profit_uncertain' && m.investigation_easy === 'yes')
    return review('تحقیق درباره حصول سود میسر است؛ ابتدا تحقق یا عدم تحقق سود را روشن کنید.');
  return review('وضعیت سود دریافت‌شده، قطعی ولی غیرقابل دریافت، سود انباشته یا علی‌الحساب مشخص نیست.');
}

const sistaniSelectedRulesApi = {
  goodwill642, livestock643_644, tradeAppreciation645, nonTradeAppreciation646,
  inflationAppreciation647, indebtedTradeGoods648, preserveValueConversion649,
  priceRiseThenFallSameYear650, delayedSalePriceFall651,
  saleOfGiftedResidence652, taxedValueBasis653, constructionLandAppreciation654,
  exchangedBusinessPremises655, homeForApartmentsContractor656,
  shopRenovationAppreciation657, commercialPermitAppreciation658,
  rentalHomeConstruction659, shroudInscriptionAppreciation660, taxedAssetYields661_662,
  timberTrees663, staggeredHarvest664, orchardForProduce665, orchardHeldForSale666,
  deadLandRights667, goldCurrencyTrader668, otherTraderBenchmark669, tradeGoodsFairValuation670,
  hiredWorkAcrossYears671, multiyearOrchardSale672, multiyearRentalContract673,
  deferredDepreciationAllowance674, prepaidTenantRent675,
  bankAgencyInvestment676, bankAgencyProfit677, bankNonAgencyProfit678,
  corporateShareholderAuthorization679, sharesBoughtWithTaxedFunds680_681,
  sharesBoughtWithCurrentIncome682, corporateShareProfit683
};
if (typeof module !== 'undefined' && module.exports) module.exports = sistaniSelectedRulesApi;
if (root) root.KhomsSistaniSelectedRules = sistaniSelectedRulesApi;
})(typeof window !== 'undefined' ? window : null);
