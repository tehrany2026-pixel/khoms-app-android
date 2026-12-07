# Engine validation scope

This directory contains independent rule implementations and tests. The production Android/desktop calculator must not activate a marja engine until its source matrix, input mapping, annual-period ledger, special cases, and integration tests are complete. Current Khamenei module covers only annual income/eligible expense/debt windows and limited circulating/fixed capital branches; it is deliberately not wired into the production UI.


## Sistani issues 717-718 — isolated test tranche

- Added `sistani-special-717-718.js` for the official Sistani rules on rental deposits and rotating family funds.
- Added 16 unit assertions covering payer/borrower paths, taxed and current-year sources, year-boundary checks, returned deposits, recoverability and cash/deferred receivables, installment partition reconciliation, and actual-loan separation.
- The test is now invoked in both Android and Windows CI validation jobs.
- This module is **not yet wired into the production UI**. Do not mark the production Sistani calculator complete until the UI input mapping, annual-ledger reconciliation, and end-to-end tests are finished.
