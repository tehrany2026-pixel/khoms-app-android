# Khoms App

Latest verified build: **2.38.55** (2026-11-29).

GitHub Actions run: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/46298308521

Successful artifacts:
- `khoms-android-debug-v2.38.55`: Android debug APK (test build; not production-signed).
- `khoms-windows-v2.38.55`: Windows NSIS installer and portable EXE.
- 32 automated regression test files and source validation passed.

Version 2.38.55 removes generic market-price history from active storage, calculation fallbacks, and new backups, while continuing to accept legacy backups without restoring old price data.

This is still a test build, not a completed production release: the Sistani rule engine is only partially verified, other marja rule engines are not yet verified, and real-device end-to-end testing and release signing remain outstanding. See `BUILD_STATUS.md`.
