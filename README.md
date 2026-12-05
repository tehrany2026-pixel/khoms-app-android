# Khoms App

**Source version:** 2.38.76

Latest successful CI run: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47472730104

- Android release APK: signed and verified with apksigner; installed and launched on an Android 35 emulator.
- Windows Setup and Portable packages: build succeeded.
- Extracted source validation: `npm run verify` passed; all 46 regression tests passed.
- Persian project status and checkpoints: `BUILD_STATUS.md`, `PROJECT_CHECKPOINT_FA.md`.
- Jurisprudential coverage gaps: `AUDIT_GAPS_FA.md`.
- Real-device QA instructions: `DEVICE_QA_CHECKLIST_FA.md`.

## Important limitations

The Sistani calculation engine is partial and conservative. The registry currently tests 48 rule entries; this is not full coverage of all jurisprudential issues or edge cases. Other marja profiles do not yet have independently verified complete calculation engines. Unresolved or incomplete cases must remain marked for human review and must not be presented as definitive rulings.

The Android emulator smoke test is successful, but real-device installation and tests on the user's phone and Windows computer remain necessary. Microphone, notifications, printing, backup/restore, and qualified jurisprudential review must still be checked before the product can be called fully approved.
