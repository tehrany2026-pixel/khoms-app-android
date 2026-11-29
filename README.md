# Khoms App

Latest successful CI build: **2.38.62** (2026-11-29).

GitHub Actions run 155: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/46300423335

Successful artifacts:
- `khoms-android-debug-v2.38.62`: Android debug/test APK (not production-signed).
- `khoms-windows-v2.38.62`: Windows NSIS installer and portable EXE.
- Source validation and all regression tests passed, including the new conservative safeguards for Sistani issues 717 and 718. The exact patched v2.38.62 source artifact was independently extracted and re-tested.

This is **not yet an approved production release**. The Sistani rule engine is partial and conservative; cases lacking enough facts are routed to review. Other marja profiles are for record keeping only and do not have independently verified automatic calculation engines. Real-device end-to-end testing and production release signing remain outstanding.

Do not present any result as a definitive religious ruling when the selected rule returns `review`, when the data is incomplete, or when the selected marja has no independently verified rule pack. See `BUILD_STATUS.md`.
