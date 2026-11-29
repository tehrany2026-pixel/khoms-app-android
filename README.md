# Khoms App

Latest successful CI build: **2.38.60** (2026-11-29).

GitHub Actions run: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/46299822184

Successful artifacts:
- `khoms-android-debug-v2.38.60`: Android debug APK for testing; not production-signed.
- `khoms-windows-v2.38.60`: Windows NSIS installer and portable EXE.
- Source validation and all regression test scripts included in the v2.38.60 workflow passed. The exact patched source artifact was downloaded and independently checked with `npm run verify` and every `.github/scripts/test-*.cjs` test.

This is **not yet an approved production release**. The Sistani rule engine is deliberately partial and conservative; not all jurisprudential branches are audited. Rules for other marjas are not implemented as independently verified calculation packs. Real-device end-to-end tests and production signing remain outstanding. See `BUILD_STATUS.md`.

## Safety boundary

Do not present a result as a definitive religious ruling when the selected rule returns `review`, when the data is incomplete, or when the marja does not have an independently verified rule pack. Never substitute one marja's rulings for another's.
