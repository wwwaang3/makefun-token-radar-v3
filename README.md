# makefun-token-radar-v3

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar v7 (`board_checksum: dab2c8f3`) accounts for all `758` DefiLlama protocols in the sealed snapshot using a unified, leak-free clean-cohort Huber IRLS `log10(cap)` model (`n = 92` native tokens: `log10(Cond) = 4.657 + 0.395·log10(TVL) - 0.103·log1p(age)`), a `518`-dated-peer L2-logistic survival-age token-odds model (`327` tokenized + `191` pre-token) with `0.55×` off-list (`!in_watchlist && tvl >= $50M`) step-down, dual Walk-Forward + LOO/5-Fold held-out validation with dual placebo rejection (`permuted other's 7d growth` and `Box-Muller z1/z2 noise`), strict out-of-sample Walk-Forward `Range Honesty`, nearest priced live-token comparables, and unified Carry+Gas (`4.5%` APR over `30d`, `$10K`, `8%`) `8`-step DeFi farm economics refitted live from raw tuples in the browser with `0.00%` drift (`max $0`, `|Δβ| = 0`).

## Key Capabilities

- **758/758 Complete Accounting**: Partitions every snapshot protocol into `198` clean pre-token candidates (`40/40` watchlist + `20` off-list parent-linked `>=$50M` + `138` early `<$50M`, with `7` informational sibling-token flags), `144` excluded derivatives/CEX/bridges/versioned deployments, and `416` tokenized references (`112` standalone native, `132` parent-inherited symbol-only, `172` excluded-category/derivative).
- **Clean-92 Huber Value + 518-Peer Survival-Age Odds**: Fits direct `log10` Huber IRLS (`delta = 1.345`, Walk-Forward MedAE `2.2133x` vs `5.2635x` Starter; LOO `3.2238x` vs `4.4436x`) and leak-free `518`-peer L2 logistic odds (`5-Fold ROC-AUC = 0.8257`, `Brier = 0.1640`; `WF ROC-AUC = 0.7120`, `Brier = 0.2224`) keeping only terms passing both held-out gates while rejecting both placebos on both models.
- **Walk-Forward Range Honesty & Equation Parity**: Evaluates `200`-draw residual bootstrap intervals strictly out-of-sample on future Walk-Forward launches (`56.25%` on `IQR [P25–P75]`, `71.88%` on `[P10–P90]`; `5F OOF 50.0% / 78.26%`), with exact `0.395` `log10` slope matching across `1-board.png` and `4-validation.png` scatter chart. `dashboard/model.js` refits both models live (`0.00%` drift, `dab2c8f3` verified, `0` step-sum mismatches).
- **Unified Net-of-Gas & 4.5% Carry 8-Step Farm Economics**: Computes single consistent net EV & `$/hr` after deducting chain-specific gas AND `4.5%` APR T-bill carry (`125 Farm Now`, `35 Marginal`, `38 Skip` at `$10,000` / `8%` / `30d`), with interactive Capital, Drop %, Horizon, What-If sliders, 4 nearest priced live-token comparables, `Show/Hide model tests`, and `CSV`/`JSON` exports.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../token-radar-01-kit/input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3hds5bwq&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
