# Khoms App

**Source version:** 2.38.77  
**Android versionCode:** 123

Latest successful CI: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47483350766

## Verified build
- Signed Android release APK; signature verified with apksigner.
- Installed and launched on Android 35 emulator; version 2.38.77 confirmed; app process observed; no fatal crash.
- Windows Setup and Portable builds succeeded.
- Source validation and all 47 regression tests passed.

## v2.38.77 changes
- Added a Sistani-only saved 12-question fiscal-foundation screening for issues 560–583.
- Special/uncertain answers and inconsistencies with the saved fiscal-year profile are routed to human review.
- Unresolved review blocks cash payment and installment creation.
- This is a conservative screening gate, not full automatic implementation of all issues 560–583.

## Important limitations
The Sistani calculation engine remains partial and conservative. Other marja profiles do not have independently verified complete calculation engines. Unresolved or incomplete cases must remain marked for human review and must not be presented as definitive rulings.

Real-device installation and tests on the user's phone and Windows computer remain necessary. Microphone, notifications, printing, backup/restore, and qualified jurisprudential review must still be checked before the product can be called fully approved.
