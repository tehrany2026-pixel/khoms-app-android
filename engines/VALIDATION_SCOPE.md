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

## Production routing audit — 2026-12-09 (tested source v2.38.177)

The production app is not in the same state as the original note above. Current verified routing is:

| Marja | Production status | Actual route | Safe interpretation |
|---|---|---|---|
| Ayatollah Sistani | `verified_partial` | Existing Sistani decision registry, income ledger and guarded special-item handlers | Partial coverage only; the complete risalah is not yet proven issue-by-issue. Review flags block definitive payment when unresolved. |
| Ayatollah Khamenei | `limited_verified` | `KhomsKhameneiRuntime` → `KhomsKhameneiAdapter` → `KhomsKhameneiEngine` | A narrow annual-income route only: one matured regular-income period, with supported and qualified expenses. Explicit source-scope confirmation is required. Any unsupported item, unclassified income pattern, multiple-business case, invalid date, or unresolved expense blocks the calculation. |
| Javadi Amoli | `not_verified` | Selected-rule module in `engines/javadi-amoli.js`; no production calculation route | Unit-tested selected rules are not a complete engine and must not be described as active. |
| Imam Khomeini | `not_verified` | Selected-rule module in `engines/imam-khomeini.js`; no production calculation route | Unit-tested selected rules are not a complete engine and must not be described as active. |
| Sadeq Shirazi | `not_verified` | Source audit only; no complete production rule module | Keep distinct from Makarem Shirazi. |
| Bahjat and remaining listed marjas | `not_verified` | Profile/source records only | No automatic result may be emitted. |

The earlier sentence saying the Khamenei module is “deliberately not wired into the production UI” is obsolete. It is wired through the independent runtime, but only for the narrow scope above. This correction does **not** upgrade its coverage status.

### Required guard invariants

- Only `sistani` and `khamenei` may expose a calculation action in this build.
- Khamenei must route to `KhomsKhameneiRuntime` before the Sistani calculation code; it must never call `RULES.sistani`.
- All other profiles must stop before the Sistani rule registry and must not reuse another marja's rulings.
- Khamenei adapter must reject all item types except its explicitly mapped income and expense types until their own source-to-form mappings and tests are completed.
- A user confirmation is not a substitute for missing input mappings: unsupported items still force `review`.

A new regression guard, `.github/scripts/test-marja-activation-safety-v2.38.178.cjs`, checks profile statuses, route isolation, source-audit confirmation, and fail-closed handling of debt and trade-asset records. It runs automatically in the workflow's `test-*.cjs` loop.

### Source basis for Khamenei's distinct capital rules

The official Leader.ir book explicitly distinguishes circulating and fixed capital, the first year-end valuation, real appreciation after inflation, sale timing, installment-purchased capital, and the livelihood-sufficiency exception. These are not safely represented by a generic annual-income formula. See the official book sections on capital and capital goods, especially questions 178–184, 237–260, and 282–313: https://www.leader.ir/fa/book/215/احکام-خمس .

**Result:** the routing guard is now regression-protected; the app is still not an all-marja final release. The next substantive implementation work remains source-to-form mapping and independently tested adapter branches, beginning with the outstanding Sistani coverage and Khamenei capital/receivable/debt ledgers.


## Sistani issues 647-651 — isolated source-audited tranche (2026-12-09)

- Added independent rules for inflation-related appreciation (647), trade goods bought on credit/current-year income (648), conversion of taxed funds solely to preserve value (649), same-year price rise and fall (650), and next-year price decline after year-end appreciation (651).
- Added 22 positive, negative, boundary, and incomplete-input assertions in `engines/tests/sistani-selected.test.cjs`; prior 642-646 cases remain.
- The inflation branch and issue 651's obligatory precaution do not yield an unconditional payable result. Ambiguous source amounts, dates, sale ability, or purpose return review.
- Official issue-by-issue source extraction and decision boundaries are recorded in `MARJA_RULES_SISTANI_647_651_FA.md`.
- **Not production-integrated:** these rules remain isolated testable functions. The annual UI ledger, full source coverage, and end-to-end reconciliation remain incomplete; do not activate or describe the Sistani engine as complete.


## Sistani issues 652-658 — isolated source-audited tranche (2026-12-09)

- Added seven isolated rule functions for sale of gifted residences (652), reset of the taxed value basis (653), construction-land appreciation (654), direct exchange of business premises (655), apartment construction contract against a former household residence (656), shop renovations funded by income/taxed funds/loans (657), and commercial-permit appreciation (658).
- Added 23 regression assertions for positive, negative, boundary, and incomplete-input paths.
- Official source extraction and boundaries are recorded in `MARJA_RULES_SISTANI_652_658_FA.md`.
- **Not production-integrated:** these remain selected isolated rules. The production annual ledger and end-to-end reconciliation remain incomplete; no complete Sistani coverage is claimed.


## Sistani issues 659-666 — isolated source-audited tranche (2026-12-09)

- Added selected rules for rental-home construction costs (659), shroud inscription appreciation (660), yields on taxed assets (661-662), commercial timber trees (663), staggered harvest (664), orchards for produce (665), and orchards held for resale (666).
- Added 25 regression assertions. Issue 659's proportional valuation and issue 665's realized sale gain remain review-gated pending full ledger/valuation reconciliation.
- Source audit: `MARJA_RULES_SISTANI_659_666_FA.md`.
- **Not production-integrated:** selected functions do not establish full Sistani coverage or end-to-end annual ledger calculation.


## Sistani issues 667-670 — isolated source-audited tranche (2026-12-09)

- Added selected rules for originally dead land rights after tahjir/revival (667), gold/currency trader's two accounting methods (668), benchmark accounting for other trading capital (669), and fair quick-sale valuation of trade goods (670).
- Added 17 regression assertions. Profit bases and valuation cases requiring expense allocation, legal conversion, expert valuation, or annual-ledger reconciliation remain review-gated.
- Source audit: `MARJA_RULES_SISTANI_667_670_FA.md`.
- **Not production-integrated:** no full Sistani coverage or final annual calculator claim.


## Sistani issues 671-675 — isolated source-audited tranche (2026-12-09)

- Added selected rules for income allocation by work performed (671), multi-year orchard produce contracts (672), multi-year rental contracts (673), depreciation allowance release (674), and prepaid residential rent (675).
- Added 14 regression assertions; corrected issue 674 so only the unspent portion of the current-year depreciation amount is a candidate income.
- Source audit: `MARJA_RULES_SISTANI_671_675_FA.md`.
- **Not production-integrated:** contract-level allocation and depreciation reserve reconciliation remain review-gated.


## Sistani issues 676-678 — isolated source-audited tranche (2026-12-09)

- Added selected rules for Islamic-agency bank investment principal (676), realized/advance investment profit (677), and withdrawn non-agency bank profit (678).
- Added 13 regression assertions. Bank principal routes to capital rule 640; non-agency private-bank ownership/consent remains review-gated.
- Source audit: `MARJA_RULES_SISTANI_676_678_FA.md`.
- **Not production-integrated:** these functions do not establish complete Sistani annual accounting.


## Sistani issues 679-683 — isolated source-audited tranche (2026-12-09)

- Added selected rules for shareholder/manager authorization (679), taxed-fund shares held for trade or investment (680-681), shares bought with current-year income (682), and corporate dividends/retained profits (683).
- Added 16 regression assertions. Corporate allocation, manager authorization, unavailable profit and retained-profit accounting remain review-gated pending shareholder-level reconciliation.
- Source audit: `MARJA_RULES_SISTANI_679_683_FA.md`.
- **Not production-integrated:** no full Sistani coverage or end-to-end annual ledger claim.


## Production integration distinction (verified against v2.38.179 source artifact)

- The production HTML decision registry already contains guarded paths for gold/currency capital (668), non-gold trader benchmark (669), trade-goods valuation (670), bank investment/profit (676-678), and shares/dividends (679-683), in addition to earlier issue groups and the special 717-718 paths.
- The additional selected helper functions for 667-670 and 676-683 are supplementary isolated test references; they are not the production calculation path for those overlapping issues.
- The new selected functions for 659-666 and 671-675 are **not production-wired**. Production UI fields, persisted metadata, registry mapping, and end-to-end calculator tests still need to be added for those gaps.
- All selected standalone engine tests in the latest CI audit artifact passed locally; full-source validation passed in CI. The audit artifact does not include Gradle files, so it is not sufficient for a standalone full project build.


## v2.38.180 production parity clarification (2026-12-09)

- The actual application already contains production branches in `DECISION_RULES.property_asset` for issues 659-667 and 671-675. Version 2.38.180 preserves those existing rules; it does **not** inject or load the experimental `sistani-production-adapter.js`.
- The v2.38.180 patch expands the property rule registry and visible coverage label to include issues 652-667 and 671-675, and adds a 21-decision end-to-end regression suite against the actual production `decisionFor('property_asset', meta)` path, including UI metadata persistence and source registry guards.
- Existing separate production item types for 668-670 and 676-683 remain unchanged.
- `engines/sistani-selected.js` remains an independent auditable/testable rule reference. `engines/sistani-production-adapter.js` is experimental and is not included in Android or Windows app assets.
