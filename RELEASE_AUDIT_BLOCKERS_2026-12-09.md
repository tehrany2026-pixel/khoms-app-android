# Release audit — v2.38.178 — 2026-12-09

## Current downloadable CI artifacts (not final all-marja release)
Workflow: https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/48279873161
Head commit reported by artifact: 2bf5c8cdbfd3f9aea33485b5df3366bfb2c3d277

Artifacts:
- Android APK ZIP: khoms-android-release-v2.38.178
- Windows ZIP: khoms-windows-v2.38.178
- Exact source ZIP: khoms-tested-source-v2.38.178

The workflow reports successful APK signing, emulator installation/launch and upgrade test, Windows packaging/updater metadata, source validation, and 157 regression scripts. This verifies the pipeline's stated tests only.

## Blocking discrepancies found during independent inspection
1. package.json reports 2.38.178, but the in-app header in app/src/main/assets/index.html still displays 2.38.177.
2. The Android workflow job steps say it restored v2.38.112 source and applied a v2.38.113 patch, while the README and artifact labels identify the result as v2.38.178. The exact source provenance therefore needs reconciliation before calling the release final.
3. The reconciliation/dastgardān rule for Sistani issues 719–723 still always returns review. Metadata fields are read, but the matching decision fields are not visibly rendered in the item form; this path is not a working automatic calculation.
4. The selected Sistani modules and tests cover only selected rulings, not the complete khums chapter.
5. Khamenei engine is limited; Javadi Amoli and Imam Khomeini have selected-rule modules but no complete production engine; Sadeq Shirazi has audit/source notes but no complete engine; Bahjat, Fazel Lankarani and other requested marjas lack complete independently audited engines.
6. No physical-device acceptance test has been established for the user's phone. The workflow's emulator test does not prove microphone, notifications, print, backup/restore or device-specific install behavior.

## Required work before a final operational release
- Reconcile source provenance, version strings, build scripts and release artifacts; rebuild from one traceable commit.
- Finish Sistani issue-by-issue source matrix and production form/ledger routing, starting with 719–723. Preserve review status where a fact or ruling is ambiguous.
- Complete and independently test Khamenei and every requested marja from that marja's primary sources; do not share another marja's rules.
- Add end-to-end tests for data persistence, year boundaries, income/asset/debt/receivable links, double-count prevention, receipts and installment records.
- Run full Android and Windows builds from the reconciled commit and verify artifact hashes/signatures.
- Complete real-device acceptance checks and qualified fiqh review.

## Independent local checks performed
- Downloaded and inspected the exact source artifact ZIP and nested source tarball.
- `npm run verify`: PASS.
- `node --test engines/tests/*.test.cjs`: 7 test files passed.
- `.github/scripts/test-*.cjs`: 157 scripts passed.
- Downloaded APK archive: ZIP integrity passed; extracted APK is a valid Android package with signing block; SHA-256: `ff780abad8c536795d24438eb011c2c01db27088c7f5250f534aeeeaa050b744`.
- APK artifact size is 241,900 bytes. Windows artifact contains setup and portable EXEs.

This audit intentionally does not label v2.38.178 as the final operational product. The APK and Windows installer are the latest CI-built testable artifacts, not proof that all requested marja engines are complete.
