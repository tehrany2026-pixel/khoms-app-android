'use strict';

// Independent, conservative implementation of Sistani issues 717-718.
// Source: Sistani, Comprehensive Rulings vol. 2 (1403), issues 717-718.
// https://www.sistani.org/persian/book/26576/6389/
// https://www.sistani.org/persian/book/26576/6390/
// This module is deliberately isolated; production activation requires full
// input mapping and end-to-end reconciliation with the primary calculator.

const review = reason => ({ status: 'review', reason });
const excluded = reason => ({ status: 'excluded', base: 0, reason });
const taxable = (base, reason) => Number.isFinite(base) && base > 0
  ? ({ status: 'taxable', base, reason })
  : excluded('مبلغ مشمول مثبت و معتبری باقی نمانده است.');
const validAmount = (v, allowZero = false) =>
  v !== undefined && v !== null && v !== '' &&
  Number.isFinite(Number(v)) && (allowZero ? Number(v) >= 0 : Number(v) > 0);
const yesNo = v => ['yes', 'no', true, false].includes(v);
const yes = v => v === 'yes' || v === true;

function housePledge717(m = {}) {
  const side = m.side;
  if (side === 'borrower') {
    if (m.profitEarned === 'no') return excluded('اصل پول رهن برای دریافت‌کننده بدهی است؛ سودی نیز حاصل نشده است.');
    if (m.profitEarned !== 'yes') return review('مشخص کنید آیا پول رهن سرمایه‌گذاری شده و سودی به دست آمده است.');
    if (!validAmount(m.profitRemaining, true)) return review('سود باقی‌مانده از سرمایه‌گذاری پول رهن را با عدد معتبر ثبت کنید.');
    return taxable(Number(m.profitRemaining), 'طبق پاورقی مسئله ۷۱۷، اصل پول رهن بدهی است؛ سود سرمایه‌گذاری باقی‌مانده در پایان سال خمس دارد.');
  }
  if (side !== 'payer') return review('مشخص کنید پرداخت‌کننده پول رهن هستید یا دریافت‌کننده آن.');

  const source = m.source;
  if (source === 'taxed') return excluded('اصل پول رهن از مال مخمّس پرداخت شده است.');
  if (source === 'exempt_proceeds') {
    if (m.exemption === 'used_asset_sale') {
      if (!validAmount(m.amount) || !validAmount(m.exemptAmount, true) || Number(m.exemptAmount) > Number(m.amount))
        return review('مبلغ رهن و وجه معاف حاصل از فروش وسیله مؤونه را معتبر ثبت کنید.');
      return taxable(Math.max(0, Number(m.amount) - Number(m.exemptAmount)), 'فقط مازاد بر وجه معاف حاصل از فروش وسیله مؤونه مشمول است.');
    }
    if (m.exemption === 'mahr_settlement') {
      if (m.settledBeforeYearEnd === 'yes' && validAmount(m.amount) && validAmount(m.mahrAmount) &&
          Math.abs(Number(m.amount) - Number(m.mahrAmount)) <= 0.01)
        return excluded('مصالحه مهریه هم‌اندازه مبلغ رهن پیش از پایان سال احراز شده است.');
      return review('زمان مصالحه و برابری مبلغ مهریه با پول رهن احراز نشده است.');
    }
    if (m.exemption === 'house_share') {
      const checks = [m.houseWithinShan, m.shareMatchesDeposit, m.bayKhiyar, m.restRented];
      if (checks.every(x => x === 'yes')) return excluded('همه شرایط استثنای خرید سهم مشاع خانه احراز شده است.');
      return review('همه شرایط استثنای خرید سهم مشاع خانه باید جداگانه احراز شود.');
    }
    return review('نوع وجه معاف از خمس و شرایط استثنای آن مشخص نیست.');
  }
  if (source !== 'current_income') return review('منشأ پول رهن را مشخص کنید.');
  if (!yesNo(m.yearPassed)) return review('مشخص کنید سال خمسی بر پول رهن گذشته است یا خیر.');
  if (!yes(m.yearPassed)) return excluded('هنوز سال خمسی بر پول رهن نگذشته است.');

  if (yes(m.returned)) {
    if (m.spentOnMouna === 'yes') return excluded('پول رهن مستردشده در مؤونه متعارف مصرف شده است.');
    if (m.spentOnMouna !== 'no' || !validAmount(m.returnedRemaining, true) ||
        !validAmount(m.spentNonMouna, true))
      return review('مقدار باقی‌مانده و مصرف‌شده در غیرمؤونه را جداگانه ثبت کنید.');
    return taxable(Number(m.returnedRemaining) + Number(m.spentNonMouna),
      'پول رهن مستردشده درآمد سال وصول است؛ مانده و مصرف غیرمؤونه مبنای خمس‌اند.');
  }
  if (!yesNo(m.returned)) return review('مشخص کنید پول رهن مسترد شده است یا هنوز نزد صاحب‌خانه است.');
  if (!validAmount(m.amount)) return review('مبلغ پول رهن را ثبت کنید.');
  if (m.collectibleNow === 'yes') return taxable(Number(m.amount), 'طلب درآمدی قابل وصول در سر سال به مبلغ اسمی بررسی می‌شود.');
  if (m.collectibleNow !== 'no') return review('قابلیت وصول طلب با مطالبه را مشخص کنید.');
  if (m.claimMethod === 'defer') return { status: 'deferred_receivable', deferred_base: Number(m.amount), reason: 'خمس کل طلب هنگام وصول پرداخت می‌شود.' };
  if (m.claimMethod === 'cash' && validAmount(m.cashValue))
    return taxable(Number(m.cashValue), 'ارزش نقدی فعلی طلب غیرقابل وصول مبنای بررسی است.');
  return review('برای طلب غیرقابل وصول، روش تأخیر تا وصول یا ارزش نقدی فعلی را مشخص کنید.');
}

function familyLoan718(m = {}) {
  const direction = m.direction;
  if (direction === 'received') {
    if (!validAmount(m.amount)) return review('کل مبلغ دریافتی از صندوق را ثبت کنید.');
    const prior = Number(m.priorYearClaim), current = Number(m.currentYearClaim), loan = Number(m.actualLoan);
    if (![prior, current, loan].every(Number.isFinite) || [prior, current, loan].some(x => x < 0) ||
        Math.abs(prior + current + loan - Number(m.amount)) > 0.01)
      return review('مبلغ دریافتی را به طلب سال‌های قبل، طلب سال جاری و قرض واقعی تفکیک کنید؛ مجموع باید برابر کل دریافتی باشد.');
    if (m.source === 'taxed') return excluded('اقساط از مال مخمّس پرداخت شده و قرض واقعی صندوق نیز درآمد نیست.');
    if (m.source !== 'current_income') return review('منشأ اقساط پرداختی به صندوق مشخص نیست.');
    if (current > 0 && !yesNo(m.currentYearMatured))
      return review('مشخص کنید سال خمسی بر اقساط پرداختی در سال جاری گذشته است یا خیر.');
    // Issue 718 explicitly distinguishes old-year claims from current-year
    // contributions: only the portion on which the khums year has passed is
    // immediately taxable. Current-year contributions remain current-year
    // income; the balance is an interest-free loan and is not taxable now.
    return taxable(prior, 'فقط طلب اقساط سال‌های قبل که سال خمسی بر آن گذشته فوراً مشمول خمس است؛ اقساط سال جاری درآمد همین سال و باقیمانده قرض واقعی صندوق است.');
  }

  if (direction !== 'paid_out') return review('مشخص کنید مبلغ را به صندوق پرداخت کرده‌اید یا از صندوق دریافت کرده‌اید.');
  if (m.source === 'taxed') return excluded('اقساط صندوق از مال مخمّس پرداخت شده است.');
  if (m.source !== 'current_income') return review('منشأ اقساط پرداختی را مشخص کنید.');
  if (!yesNo(m.yearPassed)) return review('مشخص کنید سال خمسی بر طلب اقساط گذشته است یا خیر.');
  if (!yes(m.yearPassed)) return excluded('هنوز سال خمسی بر طلب اقساط نگذشته است.');
  if (!validAmount(m.amount)) return review('مبلغ طلب ناشی از اقساط پرداختی را ثبت کنید.');
  if (m.collectibleNow === 'yes') return taxable(Number(m.amount), 'طلب درآمدی قابل وصول در سر سال به مبلغ اسمی مشمول بررسی خمس است.');
  if (m.collectibleNow !== 'no') return review('قابلیت وصول طلب صندوق را مشخص کنید.');
  if (m.claimMethod === 'defer')
    return { status: 'deferred_receivable', deferred_base: Number(m.amount), reason: 'خمس کل طلب هنگام وصول پرداخت می‌شود.' };
  if (m.claimMethod === 'cash' && validAmount(m.cashValue))
    return taxable(Number(m.cashValue), 'ارزش نقدی فعلی طلب غیرقابل وصول مبنای بررسی است.');
  return review('روش پرداخت خمس طلب غیرقابل وصول را مشخص کنید.');
}

module.exports = { housePledge717, familyLoan718 };
