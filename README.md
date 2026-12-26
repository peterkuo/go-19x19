# 19×19 Go

Play online: https://peterkuo.github.io/go-19x19/

More tools: https://peterkuo.github.io/webApps/

A calm, offline-ready 19×19 Go (Weiqi / Baduk) web app built for phones, tablets, and desktops.

## Features

- **Full 19×19 Go rules**: Chinese Area Scoring (default Komi 7.5) and Japanese Territory Scoring (Komi 6.5), standard 2–9 stone handicap placement, Simple Ko, Positional Superko, no suicide, double-Pass dead-stone confirmation, and live territory/score estimation.
- **Mobile 19×19 anti-misclick**: Touch dragging displays a floating 5×5 magnifier loupe offset above your finger with live coordinates and a two-step confirm pill; desktop mouse keeps instant single-click placement.
- **6-level calibrated pure-JS AI**: Lightweight instant-load sparring AI from Beginner to Kyu-level play, deterministic at Lv.4–6, with opponent-strength-adjusted Evaluate win rates (for WebGPU + KataGo grandmaster strength, see `go-19x19-master`).
- **Study & Tsumego library**: 12 curated 19×19 classic games, openings (Shusaku, Sanrensei, Chinese, Kobayashi, AI 3-3), tsumego, and tesuji with auto-play, Guess Move, and Play From Here.
- **Endgame setup & SGF I/O**: Free board editor with rule/komi/turn toggles, standard SGF & text notation export/import, and position QR codes.
- **Online P2P & Local 2P**: 4-digit room code + QR scan, up to 8 read-only spectators, mutual-consent Undo and Computer Assist.
- **Offline & 18 languages**: Works offline via Service Worker or as a single portable HTML file (`Ctrl+S` / `⌘S`).

## Local Development

```powershell
node tools/offline.mjs
node --test tools/verify.mjs
node tools/audit-go.mjs
node tools/audit-mutation.mjs
node tools/calibrate-levels.mjs 12
node tools/preview.mjs 4193
```

I write under the pen name TaiOne, which sounds like Taiwan. I hope these little tools bring Taiwan a little closer to your heart.

[MIT License](LICENSE)
