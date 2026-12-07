# Khoms App

**Source version:** 2.38.104  
**Android versionCode:** 150  
**Sistani rule-audit version:** 2.38.104

Latest successful full validation and installable builds: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47765026376

## Verified build
- Signed Android release APK; signature verification passed.
- Previous signed release upgraded, latest APK installed, and app launched successfully in the Android emulator.
- Windows installer and portable application builds succeeded.
- CI validation: source verification and all 78 regression test files passed; signed APK signature check and Android upgrade/install/launch smoke test passed; Windows installer and portable EXE built successfully.

## Latest verified changes
- Sistani fiscal foundation now persists 17 answers and revalidates approval whenever the selected fiscal profile or calendar changes.
- Issues 560–562: guardian responsibility is handled for minor, insane and legally restricted safih owners when the guardian's authority and the selected-marja match are confirmed. Unclear authority or a different marja remains blocked for human review.
- Cash and installment receipts record the actual guardian as payer when the Sistani audit assigns payment responsibility to a guardian.
- Issue 577: lunar-calendar confirmation is required before a definitive result.
- Issue 582: early payment is supported in the income ledger; a user-confirmed balance known to remain unused through year-end is included immediately with a wajib-precaution payment label.
- Issue 580: a non-negligent doubt about the arrival of the khums year can use the presumption that the year has not elapsed; negligent or unclear cases remain under review.
- The previous fiscal-foundation persistence bug was fixed; all 17 keys are verified as unique, nonempty strings.

## Important limitations
The Sistani calculation engine remains **partially verified**, not fully complete. Special cases such as changing the khums year, death before year-end, and khums/zakat overlap (issues 578–579, 581 and 583) remain conservatively routed to human review until their full calculations and payment reconciliation are implemented and tested.

Other marja profiles are not yet independently verified as complete automatic engines. Khamenei has isolated unit tests, but that does not mean the profile is fully integrated or approved. Other marja folders must remain safely blocked where their calculation rules are incomplete.

Real-device installation and tests on the user's phone and Windows computer remain necessary. Microphone, notifications, printing, backup/restore, and qualified jurisprudential review must still be checked before the product can be called fully approved.
