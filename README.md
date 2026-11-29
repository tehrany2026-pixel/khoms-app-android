# Khoms App

Current source version: **2.38.62** (2026-11-29).

Latest CI run: https://github.com/tehrany2026-pixel/khoms-app-android/actions

Android and Windows packages were successfully built in earlier CI runs (v2.38.60). The v2.38.62 run and the newly added regression guard for Sistani issues 717–718 must complete before treating these latest changes as build-verified.

The Android APK is a debug/test build, not a production-signed release. The Sistani rule engine is partial and conservative; cases lacking enough facts are routed to review. Other marja profiles are for record keeping only and do not have independently verified automatic calculation engines.

This project is **not yet approved for definitive religious calculations or public production release**. Remaining gates include complete jurisprudential review, independent marja rule packs, real-device end-to-end testing, data backup/restore validation, and release signing with the owner's private key. See `BUILD_STATUS.md`.
