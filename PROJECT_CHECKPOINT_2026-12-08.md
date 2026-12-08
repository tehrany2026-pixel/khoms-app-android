# Checkpoint — 2026-12-08 (after CI run 532)

## Verified build
- Repository: tehrany2026-pixel/khoms-app-android
- Base tested application version: 2.38.172 (versionCode 218)
- GitHub Actions run: 47975890553, run number 532, conclusion success.
- Android signed release APK artifact: 16130846181, archive contains app-release.apk (223,262 bytes).
- Extracted APK SHA256: 31d4afcf9c797412899597cee2d16af4d36dfb453782641177e543da490d7035
- Exact tested source artifact: 16130311443.
- Windows installer/portable artifact: 16130805626.
- Android signed package/signature check succeeded; upgrade/install and emulator launch succeeded.
- Windows installer/portable build and metadata verification succeeded.
- Regression validation step passed in both Android and Windows jobs.

## Committed safety correction
- Patch 2.38.173 adds a fail-closed guard to engines/khamenei.js.
- calculateKhamenei now refuses to issue a calculated result unless sourceAuditComplete === true and unsupportedItemCount === 0.
- Tests verify missing audit, incomplete audit, unsupported items, and the supported calculation path.
- This is an engine-safety correction only; it does not wire the Khamenei engine into the production UI or complete its fiqh source matrix.
- Related commits:
  - 1f3424bcee4c5e0938191b48110363532c99db77 (patch)
  - dc728b7027f843fdd3fa8d3c8906465dbc1b5366 (test)
  - 87c0dd39fd09d0e52b7d1555bcf5a06e64ac405b and 1d6771f9630328758892b2407478f88db0f249ba (workflow wiring)
  - 307166430a7d35dc2d0ae34930a6e117280a9eed (checkpoint)

## Remaining blockers — project is not complete
1. Khamenei engine is still not integrated with the production UI/calculator. A real adapter must independently classify each income, expense, asset, debt, receivable, capital item and fiscal period from the user's saved data. Never reuse Sistani's fiqh decisions.
2. Sistani coverage is extensive but still marked partial; the issue-by-issue source audit and end-to-end coverage are not complete.
3. Behjat, Sadeq Shirazi, Fazel Lankarani, Imam Khomeini, Javadi Amoli and other requested marjas need independent source matrices, rule engines, UI mappings and tests. Do not inherit Sistani rules.
4. Any unmapped or ambiguous item must block final payment calculation. Do not mark an engine active until every supported item path has source-linked positive, negative and boundary tests.

## Next step
Continue from this exact checkpoint and the exact source artifact 16130311443. Audit the production item schema and implement the Khamenei adapter only for explicitly supported cases; every other item must be counted as unsupported and returned to review. After that, expand Sistani coverage and then implement the other marjas one by one.
