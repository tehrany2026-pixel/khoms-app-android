# Khoms App

Latest packaged build: **2.38.75** (2026-12-05).

GitHub Actions run 47469763164 completed successfully for both Android and Windows.

Combined successful Android and Windows build: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/47469763164

Successful artifacts:
- `app-release.apk`: Android release APK, signed with the project's release keystore; signature verified locally.
- `مدیریت و محاسبه خمس Setup 2.38.75.exe`: Windows installer.
- `مدیریت و محاسبه خمس 2.38.75.exe`: Windows portable executable.
- Source validation and regression tests passed in the Android release run.

This is **not yet an approved production release**. The Sistani rule engine is partial and conservative; cases lacking enough facts are routed to review. Other marja profiles are for record keeping only and do not have independently verified automatic calculation engines. Real-device end-to-end testing remains outstanding. The Android APK is signed, but it has not yet been installed and exercised on a physical phone.

Do not present any result as a definitive religious ruling when the selected rule returns `review`, when the data is incomplete, or when the selected marja has no independently verified rule pack. See `BUILD_STATUS.md`.
