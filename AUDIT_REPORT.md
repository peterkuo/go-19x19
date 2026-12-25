# Quality Audit Report — `go-19x19` (v002)

Date: 2026-12-25

| Gate | Scope | Result |
| --- | --- | --- |
| Gate 1 | Independent Reference Model differential test (`tools/audit-go.mjs`) | **PASS** (200 games, 13,870 moves, 4 captures, 0 diffs) |
| Gate 2 | Invariants, Handicap 2–9, Chinese/Japanese scoring, Undo/Redo, SGF, Position code, D4 symmetry | **PASS** |
| Gate 3 | 12 classics legality, L3–L6 1-move capture/escape 0% miss, `opponentLevel` monotonicity | **PASS** |
| Gate 4 | Isolated targeted mutation testing (`tools/audit-mutation.mjs`) | **PASS** (12/12, 100% KILLED) |
| Gate 5 | P2P fault injection (replay, wrong-color, illegal, scoring rev) | **PASS** |
| Gate 6 | `tools/verify.mjs` (11/11) + Headless Edge CDP smoke (`1280×800`, `390×844`, `file://offline.html`, `file://history/v001.html`) | **PASS** (0 errors, 0px overflow, ≥44px tap targets, QR `<svg>` rendered, R053 share+toast, schemaVersion+JP reload, corrupt JSON & error escape PASS) |
| Calibration | `tools/calibrate-levels.mjs 12` (L1–L6 monotonic, L4–L6 100% deterministic, P95 ≤ 8.1ms) | **WARN** (L2vL1 83.3%, L3vL2 66.7%, L4vL3 83.3%, L5vL4 91.7%, L6vL5 100.0% — pre-existing from v001; CI step advisory) |
