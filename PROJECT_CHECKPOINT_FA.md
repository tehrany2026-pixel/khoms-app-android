# نقطه ذخیره پروژه خمس — ۲٫۳۸٫۷۶

- مخزن: https://github.com/tehrany2026-pixel/khoms-app-android
- نسخه جاری سورس: 2.38.76، شماره ساخت اندروید 122.
- آخرین اجرای CI: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47471039347
- Commitهای مرحله 2.38.76:
  - workflow اصلی: 78eee3c9392a7340b5b915590b9eff9786f0e5ca
  - افزودن آزمون شبیه‌ساز و apksigner: 3d1e4c27cf63460e84f38ce4b390b31ac281e662
  - patch: 52a9a8fd9a06862cd0ca8d1dfd68db2d31b2893d
  - regression test: 1240b347dad6f318293913b13c326adfc5f6fb2f
  - اصلاح YAML workflow: 43ddb2eb6659ad58f2217016ee7c228f754a1862
- ایراد اصلاح‌شده: تابع showRule دو بار تعریف شده بود؛ تعریف دوم پنجره کامل وضعیت قاعده را بازنویسی می‌کرد. یک تعریف باقی ماند و آزمون اختصاصی 9 شرطی افزوده شد.
- سورس 2.38.75 استخراج شد؛ npm run verify و 45 تست قبلی موفق بودند. پس از اعمال patch 2.38.76، آزمون جدید و npm run verify و تمام 46 تست موجود موفق شدند.
- workflow جدید، ساخت Android release و Windows را اجرا می‌کند و پیش از بارگذاری APK، apksigner verify را اجرا می‌کند.
- نقطه ادامه: بررسی نهایی اجرای CI 47471039347، دریافت artifactهای v2.38.76، بررسی SHA-256 و ساختار APK/EXE و امضای APK.
- موارد خارج از امکان تأیید از راه دور: نصب و آزمون روی دستگاه واقعی و تأیید فقهی متخصص.

- چک‌لیست آزمون واقعی اندروید و ویندوز: `DEVICE_QA_CHECKLIST_FA.md`.
- شکاف‌های فقهی مسائل ۵۶۰ تا ۵۸۳ و نقشه ادامه ممیزی: `AUDIT_GAPS_FA.md`.

- اصلاح خطای آزمون شبیه‌ساز: حذف شرط‌های Bash ناسازگار و جایگزینی با دستورهای POSIX؛ commit نهایی اسکریپت: `54ab8a57363fba2f0d27efae1813a6252ffdec16`.

- اجرای 474723: نصب موفق، Activity با Status: ok شروع شد؛ پس از ۵ ثانیه pidof پردازه‌ای پیدا نکرد. AndroidRuntime log خالی بود و dumpsys exit-info علت مشخصی نداد. اجرای 474727 برای بررسی `ps -A` و لاگ کامل‌تر ثبت شد.
