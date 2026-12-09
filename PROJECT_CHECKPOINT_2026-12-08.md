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


## Checkpoint update — v2.38.174 Khamenei ledger gate
- Commit: `cd6ff7cacbb21701ada980d0fcacaf5bd17bbdf5` (CI patch script).
- Commit: `37fa7ec26852122ad3a5d4612f5f85a66e145d78` and `5d738be1a00c2a5cef42a5ecad0300178cae4a60` (workflow applies patch 174 in both Android and Windows jobs).
- Direct engine hardening commit: `edc4d983379579aed3d12e9d4f1bc670fbcfb05d`.
- Tests updated for required ledgers: `59977fa2bbb0efb502a9fd6b1794431f4cc12594`, `a8ef9bb38c82e7ebee6cd634fb12fd8dac35fb0f`, and `f86ac04ea6a5fa65b7bcd087cd456a600da917c8`.
- `calculateKhamenei` now requires explicit arrays for all eight ledgers (debts, capital assets, receivables, family funds, household goods, agricultural products, special items, corporate entities), in addition to sourceAuditComplete=true and unsupportedItemCount=0.
- Regression tests specifically remove each ledger in turn and verify the engine returns review; the malformed-ledger case also returns review.
- Reproducibility check from clean v2.38.172 source archive: patch 174 applied; Khamenei unit, expanded 54-assertion rules, and scope-gate tests passed.
- Full local validation on clean source: `npm run verify`, Khamenei tests, Sistani 717-718 tests, Sistani 642-645 tests, and all 153 `.github/scripts/test-*.cjs` files passed.
- GitHub Actions run 47977178459 (run 539) is validating the patch in both Android and Windows build paths. At checkpoint time, both patch/regression stages succeeded; Android SDK/build and Windows packaging were still running.
- This remains a safety hardening only. No Khamenei production UI adapter is present; no claim of complete Khamenei/Sistani/all-marja calculations is made.
- Next: complete Android/Windows CI result, then design the Khamenei adapter against the actual saved item schema with independent source mapping; unmapped item types must remain blocked. Continue the Sistani issue-by-issue audit before any other marja.


## Checkpoint update — v2.38.175 Khamenei fiscal-year start resolver
- Direct engine change: `engines/khamenei.js` exports `khameneiFiscalPeriod(input)`; commit `8ea44c47517a05b1788c8fd8b284cccb54c15064`, with date-regex correction in a subsequent commit.
- Reproducible source patch: `.github/scripts/patch-v2.38.175.cjs`; commit `3f2520de950cd1d38df7bd02526ee43ee2e4123f`, regex correction `8549a5c84e70fb8da4d0a2efdaf583d6985da73c`.
- Test file: `engines/tests/khamenei-fiscal-period.test.cjs`; commit `daf688ee41f0cec742f2f61d45f4c29a7a4d7dc2`, path correction `e8b5272a9954d594b18280eb752da1ff0e3f5c33`, assertion-count correction `419f814385c3d72ca90f9e980b28b404d8cd8c8d`.
- Workflow calls patch 175 and runs the test in both Android and Windows validation jobs; workflow commit `7d009f23eee2be45c2732bb1c65004bf789a6e0b`.
- Official source: Leader.ir book, questions 228–230, https://www.leader.ir/fa/book/215/احکام-خمس (daily income starts at beginning of work; periodic income at first receipt; agriculture when profit has financial value; cheque income at cashing date).
- Resolver validates ISO calendar dates and returns separate periods for occasional income; ambiguous patterns and invalid dates return review. 19 assertions.
- GitHub Actions run 47977938156 (546) passed the new test/regression step; Android was subsequently in emulator-upgrade testing. Latest run 47977998214 (548) had Android regression validation passed and Windows regression step in progress at checkpoint time.
- The helper is an isolated source-rule resolver only. It is not yet wired to actual UI fields, does not calculate calendar anniversaries, does not allocate expenses/debts by period, and does not complete the Khamenei annual ledger. Keep Khamenei automatic calculation blocked.
- Updated source audit and validation scope: commits `05cc942cd425b8b19d04473fd76c7cb7e04cc0db` and `3351363d74cbe1a845cade1a17a2cff5ee66abab`.
- Next engineering work: add explicit per-income pattern capture to the production record, resolve per-pattern periods using the selected calendar, allocate expenses and debts to those periods, and keep all unsupported asset categories blocked. Do not reuse Sistani's annual-ledger logic.


## Checkpoint update — v2.38.176 Khamenei income-pattern UI capture
- Patch script: `.github/scripts/patch-v2.38.176.cjs`; includes UI capture, save/restore, visibility rules, release metadata bump, source marker and compatibility updates.
- UI regression: `.github/scripts/test-khamenei-income-pattern-ui-v176.cjs` verifies five income patterns, marja/type visibility, persistence, explanatory text, and compiles the complete inline application script with `vm.Script`.
- Runtime compatibility fixture updated: `.github/scripts/test-marja-all-item-types-runtime-v2.38.85.cjs` supplies a valid Khamenei pattern for its representative Khamenei income case.
- Release version regression updated: `.github/scripts/test-sistani-rule-version-v2.38.96.cjs` now expects the v2.38.176 engine version marker.
- Workflow applies patch 176 in Android and Windows builds; artifacts named v2.38.176. Workflow commit: `6c9b7b694bf5d3ab22406ff9bc8410ea88bd29a8`.
- Patch correction commits: `92c25d51d507bc85a24a2d2c5764c9999f1f05c3`, `243761452c4b35075d1c5d7f33d010140ab03302`, `4579e865b1decdb3e2e1c2c544ee1aedede0aad3`, `2472da7f5825160d6d3b59ad418e7e5cdf6cff49`, `620089df8d683fc316f06170fabef66a0f46a636`, `32a78a9213a618c98985a10c7b639d710d0d9239`, `1531390f24990b314a7d54f42d98fdff0259483e`, `8e49099dfedbd69932a037435c196c1ceff3751e`, `1879964213d38b745d6e7a340ab1bdf3f9930244`.
- Local clean-source verification of UI patch: test passed (13 assertions); `npm run verify` passed; inline JavaScript `node --check` passed.
- CI run 577 (run id `47980686873`) reached Android SDK/Gradle and signed APK build, with Android emulator upgrade/launch still in progress; Windows regression validation passed and Windows packaging was in progress at checkpoint time.
- The UI field is optional at save time to preserve older records; missing patterns are rejected by the independent resolver. This does not yet connect the resolver to the production calculator.
- Remaining Khamenei tasks: connect saved patterns to resolver; compute period anniversaries in the selected lunar/solar/Gregorian calendar; split occasional incomes into independent periods; map expenses/debts/receivables/assets to the proper periods; only then integrate the annual calculation. Keep fail-closed guard active.
- Sistani coverage and other marja engines remain incomplete; no claim of final project completion.


## Checkpoint — Khamenei limited production calculation v2.38.177
- The Khamenei engine, adapter and runtime are now connected to the production Android/desktop HTML application. The calculation button routes to the Khamenei runtime; Sistani still uses its own calculation path, and other unverified marjas remain blocked.
- Supported scope is deliberately limited to one matured fiscal year for a single regular business/income stream, using daily-business start or first periodic receipt. Supported recorded expenses are restricted to current-income expenses that are lawful, used within the year, within customary standing, and classified as direct business cost or annual consumable. The adapter checks each expense date and linked-income reference.
- Before calculation, the user must explicitly confirm that all income and expenses are recorded and that no unsupported debt, capital, receivable, family fund, household goods, agricultural asset, company, or special asset exists. The confirmation is saved and reset when an item or fiscal-year details are edited/deleted.
- Any unsupported item type, occasional income, agriculture/cheque patterns not yet mapped to annual periods, multiple businesses, mismatched income pattern, invalid date, unexpired period, or unqualified expense blocks a payable result. No rules from Sistani are used in the Khamenei path.
- The desktop package now includes all three Khamenei runtime assets (khamenei-engine.js, khamenei-adapter.js, khamenei-runtime.js). Android assets are copied during the patch workflow.
- Regression additions: adapter audit-confirmation checks and runtime confirmation/save/cancel tests. CI workflow applies patch 177 after patches 172–176 on Android and Windows. Version target: 2.38.177, Android versionCode 220.
- This is not a complete Khamenei engine and does not complete the entire project. Debts, capital, receivables, family funds, household goods, agricultural assets, companies, special assets, multiple businesses and occasional-income period splitting remain blocked. Sistani audit gaps and other marja engines also remain incomplete.
- Next: complete independent Khamenei ledgers and period splitting, while continuing Sistani's remaining rule audit; do not remove fail-closed checks.


## Build verification 2026-12-08 — v2.38.177

- Source archive: `khoms-patched-source-v2.38.177.tar.gz`, generated by workflow run 598 (commit `3ccec56f07283011fef80fc90819be9b16c8f2ce`).
- Local verification of the extracted archive: `npm run verify`, Khamenei engine/adapter/fiscal-period tests, Sistani selected 642–645 and 717–718 tests, and all 156 `.github/scripts/test-*.cjs` regression files passed.
- Android: signed release APK built; package `ir.khoms.app`, versionCode 220, versionName 2.38.177; signature verification passed; upgrade/install/launch smoke test passed on API 35 emulator. Artifact: `khoms-android-release-v2.38.177` (workflow run 598).
- Windows: installer and portable EXE built; updater metadata version/path/SHA-512 checks passed. Artifact: `khoms-windows-v2.38.177` (workflow run 598).
- These are verified build outputs, not proof of complete fiqh coverage. Sistani remains `verified_partial`; Khamenei remains `limited_verified`; all other marja engines remain `not_verified` and blocked. Outstanding rule coverage, end-to-end scenarios, and independent fiqh review remain release blockers for the user's requested final all-marja product.
- Follow-up workflow run 599 (commit `dc11b817756b8eb9e7a3a3f81339b45e227fb83d`) repeats the build after aligning the repository smoke-test version marker; Android emulator verification is pending at checkpoint creation.


## Follow-up verification — workflow run 599

- Workflow run 599 (`48007438099`, commit `dc11b817756b8eb9e7a3a3f81339b45e227fb83d`) completed successfully on 2026-12-08.
- Android build, signature verification, upgrade from v2.38.87, install, launch, and process-survival smoke test all passed; package metadata reported `ir.khoms.app`, versionCode 220, versionName `2.38.177`.
- Windows installer and portable EXE build plus updater metadata/hash validation passed.
- Final workflow artifacts: `khoms-android-release-v2.38.177`, `khoms-windows-v2.38.177`, and `khoms-tested-source-v2.38.177`.
- The user-requested full functional release is still blocked by incomplete jurisprudential coverage: Sistani is partial, Khamenei is limited to a narrow income-period path, and other listed marjas remain disabled pending independent extraction and tests. Do not mark the overall project complete based only on build/smoke success.



## Checkpoint update — Sistani selected-rule boundary hardening (2026-12-08)

- Continued from the existing 2.38.177 source and the latest committed issue-646 audit; no restart or replacement of prior work.
- Engine change: commit `edbb1c8033dba7e6f7919c15247fe7507e8ff11b` rejects impossible zero-animal livestock records in issues 643–644 (the previous guard allowed total_count=0 with a positive aggregate value).
- Regression expansion: commit `675828607130dea79db4d01b62898f02aba7e31e`; selected Sistani rules 642–646 now have 32 assertions, including issue-646 inheritance/exchange/gift branches, sale and year-end-retention boundaries, and invalid monetary input.
- Validation scope documentation: commit `98930aa9937ecc6e4717ac27e162d9227a625129`.
- CI run 613 (`48009612829`) was triggered on the final documentation commit and was still in progress when this checkpoint was written. Runs 611 and 612 were also triggered by the preceding sequential commits; verify run 613 before relying on the changes as CI-validated.
- Important scope: issues 642–646 remain isolated rule modules and are not connected to the production annual calculator. This work does not complete Sistani or activate any other marja.
- Next: verify run 613's Android and Windows jobs, then continue issue-by-issue Sistani source extraction and production adapter integration. Keep unsupported/ambiguous cases fail-closed; do not mark the overall project final based on build success alone.



## Checkpoint update — isolated Javadi Amoli engine tranche (2026-12-08)

- Continued from v2.38.177; no project restart.
- Added independent module `engines/javadi-amoli.js` (commit `f3bb79f29f9d90fb967169d47bdd0046626da693`). It covers only selected branches supported by the already-recorded official Q&A audit: annual income surplus and qualified expenses, narrowly qualified same-year debts, capital/workplace excess over shan, mahr above 500 dirhams, necessary house savings, gradual dowry savings, tuition, woman's income transfer timing, and one narrow rental-deposit case.
- Added 24 unit assertions in `engines/tests/javadi-amoli.test.cjs` (commit `d699ce9aaec80e05e4e68dde4034173dbb9b107d`).
- Android and Windows workflow now execute the new engine test (workflow commits `9b378d302b34708027e832de278a249bb4969b20` and `4c0378cadbf0fda27d5a037bc554a7f3771c0071`).
- Audit and validation scope updated (commits `8f5754dab2753ccc5545bb410558e34fdc9f9579`, `288b8f0ecf96ff4fcacf0041dd41306e1525f7ff`, `fa9c0ab35f90b8ca52b35b2513900fa5a2917f58`).
- This tranche is **isolated only**: it is not connected to the production UI or annual-ledger runtime and does not constitute a complete Javadi Amoli engine. Unknown/ambiguous branches deliberately return review.
- CI runs 614–618 were triggered during the sequential commits; at checkpoint time they were still running. Confirm the latest run after all commits before treating this tranche as CI-validated.
- Remaining marja-engine sequence: complete Sistani source/coverage and integrate its isolated rules; expand Khamenei from the limited one-income-period route to debts, capital, receivables, assets, multiple businesses and occasional-income periods; then implement each remaining marja independently (Sadeq Shirazi, Imam Khomeini, Behjat, Fadil Lankarani, Makarem, and others). No unverified marja may use a generic or another marja's calculator.



## Checkpoint update — Imam Khomeini selected-rule tranche (2026-12-08)

- Added `engines/imam-khomeini.js` (commit `4bc8302ee716e6fd3565cc04ea15fa655a4a1fb5`) and `engines/tests/imam-khomeini.test.cjs` (commit `d2599f55b9ffef05a0c45ddbd2f31b1390744e95`).
- The isolated module handles only the audited durable-asset exit-from-household-use branches and deliberately returns review for legitimate goodwill valuation where the source basis is not fully extracted.
- Added the test to Android and Windows CI (workflow commit `e862cf65abf70ebe4255a9ffc352cfd75f02281f`); the workflow now runs both the Javadi Amoli and Imam Khomeini independent test suites.
- Updated Imam audit, source matrix and validation scope (commits `daa18bad5c925bcc4bc7b4555c3b2fef89bfede4`, `cc92983a67663b86e97b763ffabc833ccc7cbb56`, `1b1ef1c63e755c72d64beaa0263b93375ff24bee`).
- This is not a full Imam Khomeini engine and is not connected to production calculation. Full Tahrir al-Wasilah khums chapter extraction remains required.
- The latest CI workflow now includes both newly added engines; verify the latest run after the workflow commit before treating them as CI-validated.



## CI verification update — new selected marja engines

- Workflow run 622 (`48010244159`, commit `e862cf65abf70ebe4255a9ffc352cfd75f02281f)) completed the full source validation and regression-test steps successfully on both Windows and Android jobs, including the 24-assertion Javadi Amoli suite and 10-assertion Imam Khomeini suite.
- At checkpoint time, Android had advanced to signed release APK build and Windows had advanced to Electron dependency installation; the overall run was still in progress, so final APK/emulator and Windows installer results were not yet confirmed.
- Run 623 (`48010286475`) is also queued/in progress for the latest validation-scope commit. Use its result for the most recent CI state.


## ادامه کار — ۸ دسامبر ۲۰۲۶، 07:30Z

- اجرای CI شماره ۶۲۳ (`48010286475`) به وضعیت نهایی `success` رسید. هر دو job موفق شدند: اعتبارسنجی سورس و رگرسیون، ساخت APK امضاشده، بررسی package/signature، نصب و اجرای APK در Android emulator، ساخت installer و portable EXE ویندوز، و تطبیق metadata به‌روزرسانی.
- artifactهای run 623: `khoms-android-release-v2.38.177`، `khoms-windows-v2.38.177`، `khoms-tested-source-v2.38.177` و `khoms-engine-audit-source`.
- Commit `1afefd285993a850cd1084870981334f6ec19ec4`: بسته ممیزی CI اکنون کل پوشه `engines/`، آزمون‌ها، اسناد ممیزی مراجع، ماتریس منابع و checkpoint را صادر می‌کند؛ پیش‌تر فقط چند فایل منتخب صادر می‌شدند.
- اجرای CI شماره ۶۲۴ (`48011025452`) برای تأیید تغییر بسته ممیزی در حال اجرا است. در زمان این checkpoint، مرحله Export audit source موفق شده و اعتبارسنجی Android و بسته‌بندی Windows در حال اجرا بوده‌اند.
- Commit `939e71a966203eab086a8f6961af83e958fac8bb`: ماتریس منابع با وضعیت واقعی موتورها به‌روز شد؛ خامنه‌ای فقط مسیر محدود درآمد منظم به runtime متصل است؛ جوادی و امام خمینی هنوز ماژول‌های منتخب ایزوله‌اند؛ سایر موتورها کامل نیستند.
- همچنان هیچ ادعایی درباره تکمیل موتور همه مراجع وجود ندارد. گام بعد: نتیجه نهایی run 624، سپس ممیزی و توسعه منبع‌محور هر مرجع و اتصال فقط پس از آزمون سرتاسری.


## Continuation checkpoint — 2026-12-09

- Continued from the v2.38.177 checkpoint; no restart of the project.
- Corrected stale validation-scope documentation: the Khamenei regular-income/qualified-expense path is connected to the production runtime, while the broader capital/share/debt/gift/insurance helpers are not thereby enabled in the annual UI ledger. Unsupported Khamenei item classes remain fail-closed.
- Corrected the Javadi Amoli audit header to match the actual isolated implementation: eight selected branches and 24 assertions, not a complete engine and not connected to the production UI/annual ledger.
- Corrected the Khamenei engine header comment to distinguish isolated helper functions from the limited production runtime.
- Commits: `b243b828ba8aa6e966e4fb0ee8a90213eeb3c7ff` (validation scope), `c74ea5b7acf7a09fcd4b55ed00cb9ecb5a13ddf3` (Javadi audit header), `81f88b1134877bc7ad784fdaa40afad8ddee86d9` (Khamenei core scope comment).
- CI run 625 (`48275321874`) was triggered for commit `b243b828ba8aa6e966e4fb0ee8a90213eeb3c7ff`; at checkpoint time both Android and Windows jobs were still in progress. This run does not include the later documentation-only commits `c74ea5b...` and `81f88b...`; verify a subsequent run or trigger a build against the latest head before treating the latest tree as release-validated.
- Existing installable artifacts remain v2.38.177 from successful run 624. They are technical test builds, not the requested final all-marja release.
- Overall release remains blocked: Sistani is partial; Khamenei is limited; Javadi Amoli and Imam Khomeini are isolated selected-rule engines; Seyyed Sadegh Shirazi, Behjat, Fazel Lankarani and Makarem Shirazi do not yet have complete independently audited and tested engines. Do not claim all-marja calculation is complete.
- Next work: resume issue-by-issue official source extraction and end-to-end ledger integration, starting with remaining Sistani coverage and its production mapping; then expand Khamenei's separate ledgers and build the remaining marja engines independently. Keep every unsupported case fail-closed.


## Continuation checkpoint — 2026-12-09, Sistani issues 647-651

- Continued from the audited source artifact and repository head; no project restart.
- Consulted the official Sistani Comprehensive Rulings, volume 2 (1403), issues 647-651:
  - 647 inflation-related appreciation: https://www.sistani.org/persian/book/26576/6358/
  - 648 trade goods bought on credit/current-year income: https://www.sistani.org/persian/book/26576/6359/
  - 649 conversion of taxed funds solely to preserve value: https://www.sistani.org/persian/book/26576/6360/
  - 650 same-year price rise and fall; 651 next-year decline: https://www.sistani.org/persian/book/26576/6361/
- Added isolated rule functions to `engines/sistani-selected.js`: `inflationAppreciation647`, `indebtedTradeGoods648`, `preserveValueConversion649`, `priceRiseThenFallSameYear650`, and `delayedSalePriceFall651`.
- Added 22 regression assertions while preserving the previous 642-646 tests. Inflation ambiguity and the obligatory precaution in issue 651 remain review-gated; the possible prior-year taxable base is reported only as a review candidate.
- Added the Persian source/rule audit `MARJA_RULES_SISTANI_647_651_FA.md` and updated `engines/VALIDATION_SCOPE.md`.
- Changes are isolated rule-engine work only. The new rules are not yet wired to the production annual ledger/UI; no claim of complete Sistani coverage or final all-marja calculation is made.
- Next: verify the automatically triggered Android/Windows CI for these exact commits; then continue official issue extraction after 651 and separately audit production ledger mappings before any activation.


## Continuation checkpoint — 2026-12-09, Sistani issues 652-658

- Continued the official issue-by-issue audit after issue 651 using the Sistani Comprehensive Rulings, volume 2 (1403), official pages 6362-6368.
- Added isolated rule functions for issues 652-658 and 23 regression assertions; all changes are in `engines/sistani-selected.js` and `engines/tests/sistani-selected.test.cjs`.
- Added Persian source audit `MARJA_RULES_SISTANI_652_658_FA.md`; audit source is included by the existing `MARJA_RULES_*.md` CI artifact glob.
- These rules remain isolated and not connected to the production annual calculator. Cases that require sale-year ledger allocation, unresolved contractual facts, or unsupported valuation remain review-gated.
- Next: verify CI for the latest engine/test commits; then continue issue extraction after 658 and separately map these rule paths to the actual production item schema before activation.


## Continuation checkpoint — 2026-12-09, Sistani issues 659-666

- Official source audit continued at issues 659-666 of the Comprehensive Rulings, vol. 2 (1403), official pages 6369-6374.
- Added selected functions to `engines/sistani-selected.js` and 25 regression assertions to `engines/tests/sistani-selected.test.cjs`.
- Added Persian audit `MARJA_RULES_SISTANI_659_666_FA.md`.
- Conservative boundaries: issue 659's proportional cost basis and issue 665's realized gain above the taxed basis remain review-gated. All selected rules remain isolated, not connected to the production annual ledger.
- Next: verify CI for these exact commits; continue official Sistani rulings after 666, then audit production data mappings and integration before enabling any additional branch.


## Continuation checkpoint — 2026-12-09, Sistani issues 667-670

- Official source audit continued at issues 667-670, Comprehensive Rulings vol. 2 (1403), official pages 6375-6378.
- Added selected functions to `engines/sistani-selected.js` and 17 regression assertions to `engines/tests/sistani-selected.test.cjs`.
- Added Persian source audit `MARJA_RULES_SISTANI_667_670_FA.md`.
- The new selected branches are isolated, not wired to the production annual ledger. Incomplete accounting method selection, expenses, legal conversion to benchmark, and expert valuation remain fail-closed/review.
- Next: verify CI for these exact changes, then continue official source extraction after 670 and audit integration of the selected rules with the production item schema.


## Continuation checkpoint — 2026-12-09, Sistani issues 671-675

- Official source audit continued at issues 671-675, Comprehensive Rulings vol. 2 (1403), official pages 6379-6380.
- Added selected functions to `engines/sistani-selected.js` and 14 regression assertions to `engines/tests/sistani-selected.test.cjs`.
- Added Persian source audit `MARJA_RULES_SISTANI_671_675_FA.md`.
- Corrected issue 674 candidate income: only current-year depreciation not consumed in current-year livelihood is a candidate; cases requiring depreciation/contract reconciliation remain review-gated.
- New functions remain isolated and not connected to the production annual ledger. Next: verify CI, continue official issues after 675, and reconcile production ledger mappings.


## Continuation checkpoint — 2026-12-09, Sistani issues 676-678

- Official source audit continued at issues 676-678, Comprehensive Rulings vol. 2 (1403), official page 6381.
- Added selected functions to `engines/sistani-selected.js` and 13 regression assertions to `engines/tests/sistani-selected.test.cjs`.
- Added Persian source audit `MARJA_RULES_SISTANI_676_678_FA.md`.
- Bank investment principal points to business-capital issue 640; realized/advance profits and non-agency withdrawals have separate gates. Private-bank consent/ownership remains unresolved review.
- New functions remain isolated, not connected to the production annual ledger. Next: verify CI, continue official rulings, and map each input to production records before activation.


## Continuation checkpoint — 2026-12-09, Sistani issues 679-683

- Official source audit continued at issues 679-683, Comprehensive Rulings vol. 2 (1403), official page 6382.
- Added selected functions to `engines/sistani-selected.js` and 16 regression assertions to `engines/tests/sistani-selected.test.cjs`.
- Added Persian source audit `MARJA_RULES_SISTANI_679_683_FA.md`.
- Corporate authorization, share purpose, sale/realization, accumulated profit and per-shareholder reconciliation remain review-gated where required. These functions are still isolated and not connected to the production annual ledger.
- Next: verify CI for these exact commits, continue official source extraction after 683, and map each rule to persisted production item fields before enabling.


## Verification update — 2026-12-09, Sistani selected tranche 642-683

- Downloaded the exact `khoms-engine-audit-source` artifact from CI run 629 (`48289882268`) and ran all standalone engine test files in the extracted artifact.
- Passed locally: Imam Khomeini selected tests (10), Javadi Amoli engine (24) and runtime (20), Khamenei adapter and fiscal-period tests (19), Sistani selected issues 642-646 (32), 647-651 (22), 652-658 (23), 659-666 (25), 667-670 (17), 671-675 (13), 676-678 (13), and Sistani special issues 717-718 (19).
- The audit-source artifact intentionally omits Gradle project files, so `npm run verify` cannot be run from that partial artifact; the corresponding full-source validation step in CI run 629 completed successfully on both Android and Windows jobs.
- Android/Windows build and emulator/installer steps for run 629 were still running at the last status check; no new final APK/installer is declared here.
- Critical coverage distinction: the new 659-666 and 671-675 functions are isolated helpers and are **not production-wired**. The production HTML already has guarded rules for 668-670 and 676-683 (including the existing gold/FX, bank investment, and share decision paths). Selected helper additions for those overlapping issues are supplementary test references, not a replacement for the production rules.
- Next: complete end-to-end production form-to-rule parity for the missing 659-666 and 671-675 paths, verify production guards and persisted metadata, then resume Sistani source coverage and the other marja engines. Do not mark the release complete.


## v2.38.180 production parity work — 2026-12-09

- Inspected the restored production HTML and confirmed the existing `DECISION_RULES.property_asset` already contains branches for 659-667 and 671-675. Kept that calculation path intact; removed the experimental adapter interception rather than overriding existing rules.
- Added 21 end-to-end regression decisions against the real production `decisionFor('property_asset', meta)` function, including positive, excluded, and review cases for 659-667 and 671-675; UI field persistence and active source-registry checks are included.
- Updated the production property rule registry and visible coverage label for issues 652-667 and 671-675. Version/package target is 2.38.180 / Android versionCode 223.
- The experimental adapter remains outside shipped assets. The standalone selected-rule helpers are audit references and are not the application calculation path.
- Next: verify the current CI run for v2.38.180, then continue Sistani coverage and marja-specific engine verification. Do not call the whole project final yet.
