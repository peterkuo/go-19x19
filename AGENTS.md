# 19×19 Go (`go-19x19`) — Project Guide

- Follow `../webapp-kit/AGENTS.md`, `../webapp-kit/docs/TWO-PLAYER-GAME-SPEC.md`, and `../webapp-kit/docs/KNOWLEDGE-TWO-PLAYER.md`.
- Always read `docs/HANDOFF.md` and `docs/KNOWLEDGE.md` before editing.
- License: **MIT** (pure-JS lightweight all-device edition; WebGPU + KataGo grandmaster edition lives in sibling `../go-19x19-master`).
- Rules baseline: **19×19 Go**, **Chinese Area Scoring** (default, Komi `7.5`) & **Japanese Territory Scoring** (Komi `6.5`), Handicap `0 / 2–9`, Simple Ko + Positional Superko, no suicide, double-Pass dead-stone marking confirmation, live territory estimator, mobile 19×19 floating magnifier loupe + two-step touch confirmation.
- Commands:
  - Build offline HTML: `node tools/offline.mjs`
  - Verify kit & 18 locales: `node --test tools/verify.mjs`
  - Run Gates 1–5: `node tools/audit-go.mjs && node tools/audit-mutation.mjs`
  - Calibrate L1–L6: `node tools/calibrate-levels.mjs 12`
  - Preview: `node tools/preview.mjs 4193`
