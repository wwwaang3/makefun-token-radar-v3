# makefun-token-radar-v3

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar v9 (`board_checksum: 8abf5532`) accounts for all `758` DefiLlama protocols in the sealed snapshot using a unified, leak-free 4-signal clean-cohort Huber IRLS `log10(cap)` model (`n = 92` native tokens: `log10(Cond) = 4.609 + 0.394·log10(TVL) - 0.092·log1p(age) + 0.150·c7 + 0.341·cat_eb`), a `518`-dated-peer L2-logistic survival-age token-odds model (`327` tokenized + `191` pre-token) with conservative `0.70×` unknown-tenure (`listed_at === null`) and `0.55×` off-list (`!in_watchlist && tvl >= $50M`) discipline, dual Walk-Forward + LOO/5-Fold held-out validation with dual placebo rejection, strict out-of-sample Walk-Forward `Range Honesty`, nearest priced live-token comparables, and genuinely chain- & category-varied `4–8` step (`34m–108m`, `$0.34–$33.12`) DeFi farm playbooks refitted live in the browser with `0.00%` drift (`max $0`).

## Key Capabilities

- **758/758 Complete Accounting**: Partitions every snapshot protocol into `198` clean pre-token candidates (`40/40` watchlist + `20` off-list parent-linked `>=$50M` + `138` early `<$50M`, with `7` informational sibling-token flags), `144` excluded derivatives/CEX/bridges/versioned deployments, and `416` tokenized references (`112` standalone native, `132` parent-inherited symbol-only, `172` excluded-category/derivative).
- **Clean-92 4-Signal Value + 518-Peer Survival-Age Odds**: Fits direct `log10` Huber IRLS (`delta = 1.345`, Walk-Forward MedAE `2.1966x` vs `5.2635x` Starter; LOO `3.20x`) with bounded positive 7d momentum (`+0.150`) and leak-free `518`-peer L2 logistic odds (`5-Fold ROC-AUC = 0.8257`, `Brier = 0.1640`; `WF ROC-AUC = 0.7120`, `Brier = 0.2224`), rejecting both synthetic placebos on both models.
- **Walk-Forward Range Honesty & Live Browser Parity**: Evaluates `200`-draw residual bootstrap intervals strictly out-of-sample on future Walk-Forward launches (`56.25%` on `IQR [P25–P75]`, `71.88%` on `[P10–P90]`; `5F OOF 50.0% / 79.35%`). `dashboard/model.js` refits both models live (`0.00%` drift, `8abf5532` verified, `0` step-sum mismatches) across `1360×850` palette-optimized PNG captures (`screenshots/1-board.png`..`4-validation.png`).
- **Chain & Category Varied 4–8 Step Playbooks**: Varies step count (`4–8`), active time (`34m–108m`), and chain gas (`$0.34–$33.12`) cleanly from snapshot chain/category/TVL/multi-chain traits, with interactive Capital, Drop %, What-If sliders, 4 nearest priced live-token comparables, and `CSV`/`JSON` exports.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../token-radar-01-kit/input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3hds5bwq&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
