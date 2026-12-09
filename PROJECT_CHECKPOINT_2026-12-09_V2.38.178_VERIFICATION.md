# Checkpoint — 2026-12-09 — v2.38.178 source verification

## Verified baseline
- Repository: `tehrany2026-pixel/khoms-app-android`
- Release/source version: `2.38.178`
- Workflow run: [#634](https://github.com/tehrany2026-pixel/khoms-app-android/actions/runs/48279873161)
- Tested source artifact: `khoms-tested-source-v2.38.178`
- Workflow head commit: `2bf5c8cdbfd3f9aea33485b5df3366bfb2c3d277`

## Independent local verification on 2026-12-09
The exact tested-source artifact was downloaded and unpacked.
- `npm run verify`: PASS.
- `node --test engines/tests/*.test.cjs`: 7 test files passed, 0 failed.
- All `.github/scripts/test-*.cjs`: 157 scripts executed, 0 failed.

These are software validation results, not proof of complete jurisprudential coverage.

## Engine status — preserve fail-closed behavior
- Sistani: selected modules exist for issues 642–646 and 717–718; selected tests pass. This is not a full issue-by-issue implementation of the complete khums chapter. Other production branches must be checked against the official 1403 source, form mapping, annual ledger, and runtime routing before being described as complete.
- Khamenei: a limited production adapter/runtime exists. Unsupported item types and unresolved facts must continue to return review. It is not a complete engine.
- Javadi Amoli and Imam Khomeini: independent selected-rule modules and unit tests exist; neither is a complete production engine.
- Sadeq Shirazi: source/audit notes exist; rule extraction and complete engine remain unfinished. Keep separate from Makarem Shirazi.
- Bahjat, Fazel Lankarani, and other requested marjas: independent source verification, rule extraction, implementation, form mapping, and regression coverage remain outstanding.
- Do not route one marja through another marja's rules. Do not enable a marja's automatic calculation until its own verified source matrix, input coverage, boundary tests, persistence, and end-to-end routing are complete.

## Next development sequence
1. Continue Sistani source-to-code parity from the official comprehensive risalah, issue by issue; record source URL, applicability, required inputs, production function, and positive/negative/boundary tests for each rule.
2. For every gap, add the rule only when its official wording and conditions are unambiguous. Otherwise return a review result rather than guessing.
3. Complete Sistani end-to-end coverage: form-to-ledger mapping, persistence, fiscal-year boundaries, asset/debt/receivable links, and no double counting.
4. Then complete Khamenei's independent source matrix and ledger coverage.
5. Implement each remaining marja independently from that marja's own verified primary sources.
6. Run all unit and regression tests, then signed Android/emulator and Windows CI for each release.
7. Device-level checks (microphone, notifications, print, backup/restore) and qualified fiqh review remain necessary before calling the product final.

## Commands used
```sh
npm run verify
node --test engines/tests/*.test.cjs
for f in .github/scripts/test-*.cjs; do node "$f"; done
```

This checkpoint records the verified baseline and next work. It does not claim that the all-marja calculator is complete.
