# makefun-token-radar-v3

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/wwwaang3/makefun-token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar v6 (`board_checksum: ec9826e6`) accounts for all `758` DefiLlama protocols in the sealed snapshot using a clean-cohort Huber IRLS log-market-cap model (`n = 92` native tokens), a `518`-dated-peer L2-logistic token-odds model (`327` tokenized + `191` pre-token with strictly fold-local leak-free sibling-family signals), a Two-Test Held-Out Feature Gate (Temporal Walk-Forward CV + 5-Fold Stratified CV + synthetic Box-Muller noise rejection), empirical out-of-sample `Range Honesty` (`50.0%` on IQR `[P25–P75]` vs `50%` stated; `80.4%` on `[P10–P90]` vs `80%` stated), and net-of-gas & carry-adjusted (`4.5%` APR over `90d` default) DeFi farm economics refitted live from raw tuples in the browser with `0.00%` drift (`max $0`).

## Key Capabilities

- **758/758 Complete Accounting**: Partitions every snapshot protocol into `198` clean pre-token candidates (`40/40` watchlist + `20` parent-linked >=$50M + `138` early <$50M, with `7` sibling-token alerts), `144` excluded derivatives/CEX/bridges/versioned deployments, and `416` tokenized references (`112` standalone native, `132` parent-inherited symbol-only, `172` excluded-category/derivative).
- **Clean-92 Huber Value + 518-Peer Logistic Token-Odds**: Fits Huber IRLS (`delta = 1.345`, Walk-Forward MedAE `2.4198x` vs `5.2635x` Starter; 5-Fold `3.2424x` vs `4.4436x`) and L2 logistic Token-Odds on all `n = 518` dated peers (`5-Fold ROC-AUC = 0.8716`, `Brier = 0.1416`; `WF ROC-AUC = 0.8002`, `Brier = 0.1876`), keeping only features passing both held-out validations while rejecting Box-Muller noise (`log1p(Chains)` rejected on Odds, both placebos rejected).
- **Range Honesty & Live Browser Parity**: Displays empirical `50.0%` (`46/92`) / `80.4%` (`74/92`) out-of-sample bootstrap coverage alongside the stepwise Evidence Court right on `1-board.png`. `dashboard/model.js` refits both models live in the browser (`0.00%` drift, `checksum ec9826e6 verified`, `0` step-sum mismatches).
- **Net-of-Gas & 4.5% Carry Farm Playbooks**: Reports headline `net_gas_per_hr` (`MARGINAL` vs `STRONG FARM`, or `SKIP` only when `drop <= chain_gas`) alongside `net_after_carry_usd` (`4.5%` APR, `$10,000` / `7.5%` / `90d` defaults -> `51 STRONG FARM`, `143 MARGINAL`, `4 SKIP`), with interactive Capital, Drop %, Hold Horizon, What-If sliders, and `CSV`/`JSON` exports.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../token-radar-01-kit/input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=3hds5bwq&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
