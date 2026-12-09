# makefun-token-radar-v3

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar v3 scores all 758 DefiLlama protocols in the sealed snapshot using a deterministic Huber IRLS log-market-cap model, an L2-regularized logistic token-odds model, twice held-out cross-validation (Temporal Walk-Forward CV + 5-Fold Stratified CV with synthetic noise feature rejection), 200-draw residual bootstrap uncertainty bounds, and auditable costed pro-rata farm economics recomputed live in the browser with 0.00% drift.

## Key Capabilities

- **758/758 Complete Accounting**: Partitions every snapshot protocol into `ranked_pretoken_candidate` (100% of the 40 watchlist protocols plus all clean pre-token candidates >= $5M TVL), `excluded_derivative_or_cex_or_versioned` (with explicit audit rules), and `tokenized` live references.
- **Twice Held-Out Huber Value + Token-Odds Model**: Fits Huber IRLS (`delta = 1.345`) on the `128` protocols with `mcap_usd > 0` and L2 logistic regression (`has_token`) across all `758` protocols using strictly snapshot-derived features (`log(tvl_usd)`, `log1p(chains.length)`, `log1p(age_days)`, winsorized `change_7d`, empirical-Bayes category effects).
- **200-Draw Residual Bootstrap & Live Browser Verification**: Computes `[p10_usd, p50_usd, p90_usd]` valuation bands, `[rank_best, rank_worst]` rank bounds, and verifies zero arithmetic drift across all ranked rows directly in `dashboard/model.js`.
- **Costed Pro-Rata Farm Economics**: Generates 6 concrete chain- and category-specific farm steps per protocol whose individual step costs and times sum identically to `totalCostUsd` and `totalHours`, powering interactive per-protocol What-If sliders.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../token-radar-01-kit/input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3hds5bwq&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
