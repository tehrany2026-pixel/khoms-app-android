# Engine validation scope

This directory contains independent rule implementations and tests. Production activation is permitted only for an explicitly bounded, source-audited path; it must not be represented as complete marja coverage. As of 2026-12-09, the Khamenei engine has a narrow production runtime for one matured regular-income period and qualified current-income expenses. Unsupported ledgers and income patterns remain fail-closed. Sistani's selected rules and the Javadi Amoli and Imam Khomeini modules remain partly isolated and do not establish complete coverage.


## Sistani issues 717-718 — isolated test tranche

- Added `sistani-special-717-718.js` for the official Sistani rules on rental deposits and rotating family funds.
- Added 16 unit assertions covering payer/borrower paths, taxed and current-year sources, year-boundary checks, returned deposits, recoverability and cash/deferred receivables, installment partition reconciliation, and actual-loan separation.
- The test is now invoked in both Android and Windows CI validation jobs.
- This module is **not yet wired into the production UI**. Do not mark the production Sistani calculator complete until the UI input mapping, annual-ledger reconciliation, and end-to-end tests are finished.


## Sistani issue 718 correction — v2.38.169

- Official issue 718 example checked against the Sistani website: the immediately taxable part is only the contribution receivable from previous khums years (1,200,000 in the official example). Current-year contributions (600,000) remain current-year income; the remaining 8,200,000 is an actual interest-free loan and is not income.
- Corrected both the isolated engine and the production UI rule. Removed the unnecessary question asking whether the current-year contributions had matured, because issue 718 classifies them as current-year income in the stated case.
- Added unit coverage for the official numeric example and a UI regression test. The change ships only after Android/Windows CI passes.
- Official sources: https://www.sistani.org/persian/book/26576/6388/ (issues 715-716), https://www.sistani.org/persian/book/26576/6389/ (717), https://www.sistani.org/persian/book/26576/6390/ (718).


## Khamenei fiscal-year start resolver — v2.38.175

- Added `khameneiFiscalPeriod` for the official Leader.ir questions 228–230.
- Explicit patterns: daily business start, first periodic-income receipt, agricultural profit with financial value, cheque cashing date, and separate periods for occasional income.
- Invalid dates, missing agricultural realization, missing cheque cashing date, and unknown patterns return review.
- 19 assertions are in `engines/tests/khamenei-fiscal-period.test.cjs`.
- This helper is not yet a production UI adapter and does not complete the Khamenei annual ledger. Do not enable final calculation based on this helper alone.


## Production UI input — Khamenei income pattern v2.38.176

- Production income records can now persist `khameneiIncomePattern` for Khamenei years.
- The field is hidden for other marjas and non-income item types, and is restored on edit.
- The field is optional at save time for backward compatibility. The Khamenei fiscal resolver still rejects missing/unknown patterns at calculation time.
- UI input capture is not yet a production adapter. No automatic Khamenei calculation is enabled.


## Khamenei limited production runtime — v2.38.177

- The browser-safe engine is copied to Android assets as khamenei-engine.js; the adapter and runtime are copied as khamenei-adapter.js and khamenei-runtime.js. Electron packaging includes all three assets.
- The adapter only accepts a single matured regular-income period (daily business or periodic income) and explicitly classified current-income expenses (direct business cost or annual consumable) that are lawful, consumed, within customary standing, and dated within the same period.
- It rejects all unsupported item types, multiple businesses, occasional income, agriculture/cheque annual-period mapping, unqualified expenses, invalid dates and unexpired periods.
- A persisted user audit confirmation is required before the adapter sets sourceAuditComplete; it is reset on item edits/deletes and fiscal-year edits. Runtime tests cover confirm, cancel and failed-save behavior.
- This is limited operational coverage, not full Khamenei coverage. All non-income/non-expense ledgers remain fail-closed until independently mapped.


## Sistani issue 646 — isolated appreciation rule

- Added `nonTradeAppreciation646` as an isolated rule using the official Comprehensive Rulings, volume 2 (1403), issue 646: https://www.sistani.org/persian/book/26576/6357/.
- Branches: inherited non-trade property (no appreciation khums even after sale); exchange-acquired non-trade property (appreciation only enters sale-year income if retained to year-end); non-exchange gift where khums was paid from the asset itself (no appreciation khums); and gift where khums was paid from another asset (one-fifth of appreciation follows the exchange-property rule).
- Household-use property, unclear acquisition route, missing amounts, and unsupported cases fail closed to review.
- The selected engine now also rejects duplicate/missing livestock IDs, zero/negative animal counts, and blank/null monetary inputs. Issue 646 tests cover inheritance, exchange-acquired property, both gift khums-payment routes, sale/retention boundaries, and invalid amounts. The isolated suite has 32 assertions. These selected rules remain isolated test modules and are not, by themselves, a complete production Sistani engine.



## Javadi Amoli — isolated selected-rule tranche (2026-12-08)

- Added `javadi-amoli.js` with independent functions for the selected official-Q&A branches: annual surplus, capital/workplace excess over shan, mahr above 500 dirhams, necessary house savings, gradual dowry savings, tuition, woman's income transfer timing, and a narrow rental-deposit case.
- Added 24 unit assertions in `tests/javadi-amoli.test.cjs`; Android and Windows validation workflows execute the suite.
- Source identifiers are recorded per rule in the engine and in `MARJA_AUDIT_JAVADI_AMOLI_FA.md`.
- All unknown income kinds, ambiguous debts, unsupported deposit scenarios, cash remaining from housing savings, and missing factual predicates return review.
- This module is isolated and is not connected to the production UI or annual-ledger runtime. It is not a complete Javadi Amoli engine and does not authorize production automatic calculation.



## Imam Khomeini — isolated selected-rule tranche (2026-12-08)

- Added `imam-khomeini.js` with conservative handling of the official cited durable-asset exit-from-household-use rule and a review-only path for legitimate goodwill where valuation basis is not established.
- Added 10 unit assertions in `tests/imam-khomeini.test.cjs`; both Android and Windows validation workflows execute the suite.
- The module is not integrated into the production UI or annual ledger. It is not a complete Imam Khomeini engine; full Tahrir al-Wasilah khums chapter extraction and source reconciliation remain release blockers.


## Verified project boundary — 2026-12-09

- **Khamenei:** the limited runtime is connected to the production Android/desktop calculator. It accepts only one matured regular-income period (daily business or periodic income), with narrowly qualified current-year expenses and explicit user confirmation. It is not a complete Khamenei engine; unsupported debts, assets, receivables, family funds, multiple businesses, occasional income, agriculture and cheque patterns must remain blocked.
- **Sistani:** selected production paths exist, while additional selected rules (including 642–646 and 717–718) are isolated modules. Full issue-by-issue coverage, complete input mapping and end-to-end annual-ledger reconciliation remain unfinished.
- **Javadi Amoli:** eight selected branches with 24 assertions; isolated from production UI and annual ledger.
- **Imam Khomeini:** two selected branches with 10 assertions; isolated from production UI and annual ledger.
- **Seyyed Sadegh Shirazi, Behjat, Fazel Lankarani and Makarem Shirazi:** no complete independently audited and tested engine is available.
- Passing CI, APK installation and desktop packaging verifies the build pipeline, not jurisprudential completeness. The overall all-marja release remains blocked until every requested marja meets the source, mapping, boundary-test and end-to-end criteria.
