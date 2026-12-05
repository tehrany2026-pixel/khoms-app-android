# Khoms App

**Source version:** 2.38.77  
**Android versionCode:** 123

The Android and Windows packages are built by GitHub Actions. Check the latest successful run before installing a new build.

## v2.38.77 changes
- Added a saved 12-question fiscal-foundation screening for Sistani issues 560–583.
- Unclear or exceptional answers are routed to human review and block cash payment/installment creation until resolved.
- This is a conservative screening gate, not full automatic implementation of all issues 560–583.

## Existing verification
- Previous v2.38.76 CI: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47472730104
- Local replay of v2.38.77 patch: source validation, dedicated regression test, and JavaScript syntax checks passed.
- CI for v2.38.77 must pass before distributing its APK.

## Important limitations
The Sistani calculation engine is partial and conservative. Other marja profiles do not have independently verified complete calculation engines. Unresolved or incomplete cases must remain marked for human review and must not be presented as definitive rulings.

Real-device installation and tests on the user's phone and Windows computer remain necessary. Microphone, notifications, printing, backup/restore, and qualified jurisprudential review must still be checked before the product can be called fully approved.
