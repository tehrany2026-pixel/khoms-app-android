# Checkpoint — 2026-12-09 — independent marja engine audit

## Exact source/build verified
- Repository: `tehrany2026-pixel/khoms-app-android`
- Tested source commit: `81f88b1134877bc7ad784fdaa40afad8ddee86d9`
- GitHub Actions run: [#626](https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/48275439607)
- Release/source version: `2.38.177`
- Run #626 completed successfully: Android signed release build, signature verification, emulator install/launch and upgrade smoke test; Windows installer and portable build.
- Downloaded the exact tested-source artifact and independently repeated `npm run verify` locally: PASS.
- Independently ran all 7 engine unit-test files: PASS.
- Independently ran every `.github/scripts/test-*.cjs` file in the tested source: 156 files, 0 failures.
- The latest branch head also contains a documentation-only checkpoint commit `b7dae40cabeb793ad093d80b8677c0b225d299a5` after the tested commit; compare confirms one Markdown file changed.

## Engine state — do not overstate activation
- Sistani: production calculation is active only for implemented/covered branches. It is not a complete issue-by-issue implementation of the full khums treatise. The selected independent modules for issues 642–646 and 717–718 pass their tests, but the latter/selected modules must be treated according to their actual production routing and remaining gaps.
- Khamenei: limited production runtime/adapter exists, but the adapter explicitly returns review for unsupported item types, unresolved income patterns, unconfirmed source audit and incomplete periods. It is not a complete marja engine.
- Javadi Amoli: independent selected-rule module passes 24 assertions, but it is not integrated as a full production engine.
- Imam Khomeini: independent selected-rule module passes 10 assertions, but it is not integrated as a full production engine.
- Sadeq Shirazi: source map exists, but the final rule extraction and engine are not complete.
- Bahjat and other requested marjas: source/version confirmation, issue-by-issue extraction, independent rule implementation, UI mapping and regression coverage remain outstanding.
- The UI currently enables the calculation card for Sistani and Khamenei only; other marjas can store records but are explicitly blocked from automatic calculation. Do not remove this guard or route one marja through another's rules.

## Immediate next work
1. Preserve the tested v2.38.177 source as baseline.
2. Continue Sistani source-to-production parity: inventory every khums issue/rule against the official edition, map each to a production item and runtime function, then add positive/negative/boundary tests. No blanket claim based on test count.
3. Complete Khamenei source matrix and fiscal-period/ledger coverage; add every item type and end-to-end UI routing test before enabling further branches.
4. Implement Javadi Amoli, Imam Khomeini, Sadeq Shirazi and Bahjat as separate rule modules from their own verified primary sources; never inherit fiqh rules from another marja.
5. Add per-marja end-to-end tests proving persistence, calculation routing, unsupported-item review, and no cross-marja leakage.
6. Only then enable each marja individually and run the full Android/Windows CI, signed APK/emulator tests and Windows builds.
7. Obtain qualified fiqh review and user-device QA before calling the application final.

## Important
A successful build and 156 passing regression scripts verify the current tested code, not complete jurisprudential coverage for every marja. The application is **not yet the requested final all-marja release**.
