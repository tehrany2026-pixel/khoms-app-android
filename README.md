# Khoms App

Latest source version: **2.38.76** (2026-12-05).

- Android versionCode: 122.
- Latest build run: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47471958192
- The current change removes a duplicate rule-source dialog implementation and adds a regression test.
- Android release workflow runs `apksigner verify` and installs/launches the signed APK on an API 35 emulator before uploading.
- The previous packaged version 2.38.75 built successfully for Android and Windows. Do not treat its artifacts as the 2.38.76 build.

## Product status

The app stores records locally on each device. Transfer between Android and Windows is through backup/restore; cloud synchronization is not included.

The Sistani calculation engine is partial and conservative. The current rule registry tests 48 rule entries; this is not complete coverage of all jurisprudential issues or edge cases. Other marja profiles do not yet have independently verified complete calculation engines. Unresolved or incomplete cases must remain marked for human review and must not be presented as definitive rulings.

Real-device installation, storage/restore, microphone, notifications, printing, and qualified jurisprudential review remain necessary before calling the product fully approved for real-world use. See `BUILD_STATUS.md`, `PROJECT_CHECKPOINT_FA.md`, `AUDIT_GAPS_FA.md` (official jurisprudential gaps), and `DEVICE_QA_CHECKLIST_FA.md` (real-device test steps).
