# Checkpoint — 2026-12-08

## Base
- Repository: tehrany2026-pixel/khoms-app-android
- Base tested application source: v2.38.172
- Base Android APK SHA256: 89192931554a37f9b165f100abd720f8375ee1e59299fe47d7c1e78ceb917945

## Work committed
- Added patch-v2.38.173.cjs.
- Added test-khamenei-scope-gate-173.cjs.
- Updated build-current-source.yml to apply the patch in Android and Windows validation jobs.
- Khamenei calculateKhamenei now fails closed unless sourceAuditComplete === true and unsupportedItemCount === 0. This prevents a caller from omitting unreviewed asset/receivable arrays and receiving a misleading annual result.
- Existing Khamenei tests and expanded-rule tests now explicitly mark the source scope as audited for the tested cases.

## Verification
- npm run verify: PASS
- engines/tests/khamenei.test.cjs: PASS
- test-khamenei-expanded-rules-167.cjs: PASS (54 assertions)
- test-khamenei-scope-gate-173.cjs: PASS (10 assertions)
- engines/tests/sistani-special-717-718.test.cjs: PASS (19 assertions)
- engines/tests/sistani-selected.test.cjs: PASS (7 assertions)
- All .github/scripts/test-*.cjs regression files: PASS (153 files)
- GitHub Actions run 47975890553 (run 532): Android and Windows jobs launched; regression validation steps completed successfully. Final signed APK/emulator and Windows packaging results must be checked before release.

## Remaining blockers — do not mark project complete
1. Khamenei engine still is not connected to production UI/calculator; sourceAuditComplete must only be set by a real adapter that audits every y.items row and maps the correct source facts.
2. Sistani production mapping still needs a full issue-by-issue audit; selected parity coverage is not proof of complete coverage.
3. Behjat, Sadeq Shirazi, Fazel Lankarani, Imam Khomeini, Javadi Amoli and other requested marjas need independent source matrices, rule engines, UI mappings and tests; never inherit Sistani rules.
4. Do not generate a final all-marja APK until each active marja has end-to-end coverage and unsupported cases are blocked from payment.

## Next engineering step
Build and test a Khamenei-specific UI adapter from the saved item metadata and annual-period model. Start with a conservative supported subset and route every unmapped/ambiguous item to review. Do not reuse Sistani's rule decisions as Khamenei inputs.
