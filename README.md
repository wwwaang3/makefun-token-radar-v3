# makefun-token-radar-v3

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar v4 scores all 758 DefiLlama protocols in the sealed snapshot using a clean-cohort Huber IRLS log-market-cap model (`n = 92` native tokens), a standalone peer L2-logistic token-odds model (`n = 310`: `112` standalone `gecko_id` vs `198` clean pre-token), a Two-Test Held-Out Feature Gate (Temporal Walk-Forward CV + 5-Fold Stratified CV + synthetic Box-Muller noise rejection), 200-draw residual bootstrap bounds, and auditable costed DeFi farm economics refitted live from raw tuples in the browser with `0.00%` drift.

## Key Capabilities

- **758/758 Complete Accounting**: Partitions every snapshot protocol into `198` clean pre-token candidates (`40` watchlist + `20` parent-linked >=$50M + `138` early <$50M, with `7` sibling-token alerts), `144` excluded derivatives/CEX/versioned protocols, and `416` tokenized references (`112` standalone native, `132` parent-inherited symbol-only, `172` excluded-category/derivative).
- **Clean-Cohort Huber Value + Standalone Token-Odds**: Fits Huber IRLS (`delta = 1.345`) on `n = 92` non-excluded native tokens (`mcap_usd > 0`, Walk-Forward MedAE `2.42x` vs `5.26x` Starter) and L2 logistic Token-Odds on `n = 310` (`5-Fold ROC-AUC = 0.814`, `WF Brier = 0.126`), keeping only features that improve both held-out validations.
- **Expected Launch Value & Browser Live-Refit**: Ranks rows monotonically by Expected Launch Value (`conditional_value_usd * token_odds`) with `[p10, p90]` and `[rank_best, rank_worst]` bootstrap intervals; `dashboard/model.js` refits both models live in the browser from raw training tuples (`max $0` drift, `0` step-sum mismatches).
- **Cheapest-Chain Costed Farm Playbooks**: Generates 6 concrete category-specific steps per protocol priced on the cheapest supported chain (`$10,000` default pro-rata ticket with `$1K–$50K` switcher and interactive What-If sliders).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../token-radar-01-kit/input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3hds5bwq&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
