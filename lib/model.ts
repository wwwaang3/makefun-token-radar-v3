// Token Radar v3 statistical engine: 758/758 snapshot accounting, Huber IRLS log-mcap regression,
// L2-regularized logistic token-odds model, twice held-out cross-validation (Temporal Walk-Forward +
// 5-Fold Stratified CV with placebo noise rejection), 200-draw residual bootstrap, and costed farm EV.

export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

export interface FarmStepDetail {
  label: string;
  action: string;
  cost_usd: number;
  time_min: number;
  text: string;
}

export interface FarmPlanSummary {
  steps: FarmStepDetail[];
  total_cost_usd: number;
  total_minutes: number;
  total_hours: number;
  chain_tier: string;
  primary_chain: string;
  hold_days: number;
  recommended_capital_usd: number;
  expected_return_usd: number;
  net_ev_usd: number;
  net_usd_per_hour: number;
  verdict: 'STRONG FARM' | 'SELECTIVE' | 'LOW EV';
}

export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  cohort: 'watchlist' | 'subprotocol_50m' | 'early_under_50m';
  in_watchlist: boolean;
  age_days: number | null;
  implied_value_usd: number;
  p10_usd: number;
  p50_usd: number;
  p90_usd: number;
  rank_best: number;
  rank_worst: number;
  token_odds: number;
  farm_cost_usd: number;
  farm_hours: number;
  expected_return_usd: number;
  net_usd_per_hour: number;
  verdict: 'STRONG FARM' | 'SELECTIVE' | 'LOW EV';
  farm_steps: string[];
}

export interface ExcludedRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  listed_at: string | null;
  reason: string;
}

export interface TokenizedRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number | null;
  change_7d: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  derivative_flag: string | null;
}

export interface CompactRadarRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  listed_at: string | null;
  age_days: number | null;
  cohort: 'watchlist' | 'subprotocol_50m' | 'early_under_50m';
  in_watchlist: boolean;
  implied_value_usd: number;
  p10_usd: number;
  p50_usd: number;
  p90_usd: number;
  rank_best: number;
  rank_worst: number;
  token_odds: number;
  steps_meta: Array<{ label: string; action: string; cost_usd: number; time_min: number }>;
  farm_cost_usd: number;
  farm_hours: number;
  expected_return_usd: number;
  net_usd_per_hour: number;
  verdict: 'STRONG FARM' | 'SELECTIVE' | 'LOW EV';
}

export interface ValueModelParams {
  beta: number[];
  means: number[];
  stds: number[];
  eb_cat: Record<string, number>;
  med_age: number;
  c7_min: number;
  c7_max: number;
  l2_penalties: number[];
  huber_delta: number;
  n_train: number;
  baseline_tvl_beta: number[];
  residual_q10: number;
  residual_q50: number;
  residual_q90: number;
}

export interface OddsModelParams {
  beta: number[];
  means: number[];
  stds: number[];
  eb_cat: Record<string, number>;
  med_age: number;
  c7_min: number;
  c7_max: number;
  l2_penalty: number;
  n_train: number;
}

export interface ValidationReport {
  walk_forward: {
    value_split_date: string;
    value_n_train: number;
    value_n_test: number;
    huber_medae_factor: number;
    huber_r2_log: number;
    huber_rmse_log: number;
    starter_medae_factor: number;
    starter_rmse_log: number;
    odds_split_date: string;
    odds_n_train: number;
    odds_n_test: number;
    odds_roc_auc: number;
    odds_brier: number;
  };
  five_fold_cv: {
    value_n: number;
    huber_medae_factor: number;
    huber_r2_log: number;
    huber_rmse_log: number;
    starter_medae_factor: number;
    starter_rmse_log: number;
    noise_medae_factor: number;
    noise_r2_log: number;
    noise_rmse_log: number;
    value_noise_rejected: boolean;
    odds_n: number;
    odds_roc_auc: number;
    odds_brier: number;
    odds_logloss: number;
    noise_odds_roc_auc: number;
    noise_odds_brier: number;
    noise_odds_logloss: number;
    odds_noise_rejected: boolean;
  };
  calibration_bins: Array<{ bin: string; n: number; mean_pred: number; empirical_rate: number }>;
  scatter_sample: Array<{ name: string; tvl_usd: number; mcap_usd: number; pred_usd: number }>;
}

export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model_version: string;
  default_capital_usd: number;
  default_airdrop_share: number;
  accounting: {
    total_snapshot: number;
    ranked_pretoken: number;
    excluded: number;
    tokenized: number;
    tokenized_with_mcap: number;
    watchlist_total: number;
    watchlist_covered: number;
    subprotocol_50m: number;
    early_under_50m: number;
  };
  value_model: ValueModelParams;
  odds_model: OddsModelParams;
  validation: ValidationReport;
  rows: CompactRadarRow[];
  excluded: ExcludedRow[];
  tokenized: TokenizedRow[];
}

export class SnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotError';
  }
}

export const MODEL_VERSION = 'huber-irls-v3';
export const DEFAULT_CAPITAL_USD = 2500;
export const DEFAULT_AIRDROP_SHARE = 0.08;

const DAY_MS = 86_400_000;
const VERSIONED_RE = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const WORD_WRAPPED_STAKED_RE = /\b(wrapped|staked|staking)\b/i;
const EXCHANGE_PREFIX_RE = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/;
const EXCLUDED_CATEGORIES = new Set([
  'Bridge',
  'Canonical Bridge',
  'Liquid Staking',
  'Liquid Restaking',
  'Restaked BTC',
  'CEX',
]);

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const round2 = (x: number): number => Math.round(x * 100) / 100;
const round4 = (x: number): number => Math.round(x * 1e4) / 1e4;
const bySlugLex = (a: { slug: string }, b: { slug: string }): number => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

export function isTokenized(p: SnapshotProtocol): boolean {
  return p.gecko_id !== null || p.symbol !== null || p.mcap_usd !== null;
}

export function exclusionReason(p: SnapshotProtocol): string | null {
  if (p.category !== null && EXCLUDED_CATEGORIES.has(p.category)) {
    return `Category: ${p.category}`;
  }
  if (VERSIONED_RE.test(p.name)) {
    return 'Versioned deployment suffix';
  }
  if (WORD_WRAPPED_STAKED_RE.test(p.name)) {
    return 'Wrapped/staked derivative name';
  }
  if (EXCHANGE_PREFIX_RE.test(p.name)) {
    return 'Exchange-prefixed product';
  }
  return null;
}

function medianSorted(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function quantileSorted(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = clamp(q, 0, 1) * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo]!;
  return sorted[lo]! * (1 - (pos - lo)) + sorted[hi]! * (pos - lo);
}

function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r]![col]!) > Math.abs(M[piv]![col]!)) piv = r;
    }
    const tmp = M[col]!;
    M[col] = M[piv]!;
    M[piv] = tmp;
    if (Math.abs(M[col]![col]!) < 1e-12) M[col]![col] = 1e-12;
    for (let r = col + 1; r < n; r++) {
      const f = M[r]![col]! / M[col]![col]!;
      for (let c = col; c <= n; c++) M[r]![c]! -= f * M[col]![c]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r]![n]!;
    for (let c = r + 1; c < n; c++) s -= M[r]![c]! * x[c]!;
    x[r] = s / M[r]![r]!;
  }
  return x;
}

function fitWeightedRidge(X: number[][], y: number[], w: number[], penalties: number[]): number[] {
  const n = X.length;
  const p = X[0]!.length;
  const A = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const b = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i++) {
    const wi = w[i]!;
    const xi = X[i]!;
    const yi = y[i]!;
    for (let j = 0; j < p; j++) {
      b[j]! += wi * xi[j]! * yi;
      for (let k = 0; k < p; k++) A[j]![k]! += wi * xi[j]! * xi[k]!;
    }
  }
  for (let j = 0; j < p; j++) A[j]![j]! += penalties[j]!;
  return solveLinear(A, b);
}

function fitHuberIRLS(
  X: number[][],
  y: number[],
  penalties: number[],
  delta = 1.345,
  iters = 35,
): { beta: number[]; residuals: number[]; weights: number[] } {
  const n = X.length;
  const w = new Array<number>(n).fill(1);
  let beta = new Array<number>(X[0]!.length).fill(0);
  let residuals = new Array<number>(n).fill(0);
  for (let it = 0; it < iters; it++) {
    beta = fitWeightedRidge(X, y, w, penalties);
    residuals = y.map((yi, i) => {
      let pred = 0;
      const xi = X[i]!;
      for (let j = 0; j < beta.length; j++) pred += xi[j]! * beta[j]!;
      return yi - pred;
    });
    const absRes = residuals.map((r) => Math.abs(r)).sort((a, b) => a - b);
    const scale = Math.max(0.25, medianSorted(absRes) / 0.6745);
    for (let i = 0; i < n; i++) {
      const u = Math.abs(residuals[i]!) / scale;
      w[i] = u <= delta ? 1 : delta / u;
    }
  }
  return { beta, residuals, weights: w };
}

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

function fitLogisticL2(X: number[][], y: number[], penalties: number[], iters = 30): number[] {
  const n = X.length;
  const p = X[0]!.length;
  const beta = new Array<number>(p).fill(0);
  for (let it = 0; it < iters; it++) {
    const A = Array.from({ length: p }, () => new Array<number>(p).fill(0));
    const g = new Array<number>(p).fill(0);
    for (let i = 0; i < n; i++) {
      const xi = X[i]!;
      let z = 0;
      for (let j = 0; j < p; j++) z += xi[j]! * beta[j]!;
      const pi = sigmoid(z);
      const wi = Math.max(1e-6, pi * (1 - pi));
      const ri = y[i]! - pi;
      for (let j = 0; j < p; j++) {
        g[j]! += xi[j]! * ri;
        for (let k = 0; k < p; k++) A[j]![k]! += wi * xi[j]! * xi[k]!;
      }
    }
    for (let j = 0; j < p; j++) {
      g[j]! -= penalties[j]! * beta[j]!;
      A[j]![j]! += penalties[j]!;
    }
    const step = solveLinear(A, g);
    for (let j = 0; j < p; j++) beta[j]! += step[j]!;
  }
  return beta;
}

function slugNoisePair(slug: string): [number, number] {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h += slug.charCodeAt(i) * (i + 1);
  return [Math.sin(h * 12.9898), Math.cos(h * 78.233)];
}

function standardizeFit(rawRows: number[][]): { means: number[]; stds: number[] } {
  const n = rawRows.length;
  const p = rawRows[0]!.length;
  const means = new Array<number>(p).fill(0);
  for (const row of rawRows) {
    for (let j = 0; j < p; j++) means[j]! += row[j]!;
  }
  for (let j = 0; j < p; j++) means[j]! /= n;
  const stds = new Array<number>(p).fill(0);
  for (const row of rawRows) {
    for (let j = 0; j < p; j++) {
      const d = row[j]! - means[j]!;
      stds[j]! += d * d;
    }
  }
  for (let j = 0; j < p; j++) stds[j] = Math.max(1e-6, Math.sqrt(stds[j]! / n));
  return { means, stds };
}

function standardizeApply(rawRows: number[][], means: number[], stds: number[]): number[][] {
  return rawRows.map((row) => [1, ...row.map((v, j) => (v - means[j]!) / stds[j]!)]);
}

function fitValueCore(trainRows: SnapshotProtocol[], asOf: string, addNoise = false): ValueModelParams & { residuals: number[]; weights: number[] } {
  const lt = trainRows.map((r) => Math.log(r.tvl_usd));
  const ym = trainRows.map((r) => Math.log(r.mcap_usd!));
  const base = fitHuberIRLS(
    lt.map((v) => [1, v]),
    ym,
    [0, 0.2],
    1.345,
    20,
  );
  const sr0 = [...base.residuals].sort((a, b) => a - b);
  const loR = quantileSorted(sr0, 0.05);
  const hiR = quantileSorted(sr0, 0.95);
  const catRes = new Map<string, number[]>();
  for (let i = 0; i < trainRows.length; i++) {
    const c = trainRows[i]!.category ?? 'Other';
    const arr = catRes.get(c) ?? [];
    arr.push(clamp(base.residuals[i]!, loR, hiR));
    catRes.set(c, arr);
  }
  const eb_cat: Record<string, number> = {};
  const kEb = 25;
  for (const [c, vals] of catRes.entries()) {
    const sum = vals.reduce((s, v) => s + v, 0);
    eb_cat[c] = sum / (vals.length + kEb);
  }
  const knownAges = trainRows
    .map((r) => ageDays(asOf, r.listed_at))
    .filter((a): a is number => a !== null)
    .sort((a, b) => a - b);
  const med_age = knownAges.length > 0 ? medianSorted(knownAges) : 365;
  const c7_min = -30;
  const c7_max = 30;
  const feat = (r: SnapshotProtocol): number[] => {
    const a = ageDays(asOf, r.listed_at) ?? med_age;
    const v = [
      Math.log(r.tvl_usd),
      Math.log1p(r.chains.length),
      Math.log1p(a),
      clamp(r.change_7d ?? 0, c7_min, c7_max),
      eb_cat[r.category ?? 'Other'] ?? 0,
    ];
    if (addNoise) {
      const [n1, n2] = slugNoisePair(r.slug);
      v.push(n1, n2);
    }
    return v;
  };
  const raw = trainRows.map(feat);
  const { means, stds } = standardizeFit(raw);
  const X = standardizeApply(raw, means, stds);
  const l2_penalties = addNoise ? [0, 0.5, 40, 40, 40, 40, 2, 2] : [0, 0.5, 40, 40, 40, 40];
  const fit = fitHuberIRLS(X, ym, l2_penalties, 1.345, 35);
  const sortedRes = [...fit.residuals].sort((a, b) => a - b);
  return {
    beta: fit.beta,
    means,
    stds,
    eb_cat,
    med_age,
    c7_min,
    c7_max,
    l2_penalties,
    huber_delta: 1.345,
    n_train: trainRows.length,
    baseline_tvl_beta: base.beta,
    residual_q10: quantileSorted(sortedRes, 0.1),
    residual_q50: quantileSorted(sortedRes, 0.5),
    residual_q90: quantileSorted(sortedRes, 0.9),
    residuals: fit.residuals,
    weights: fit.weights,
  };
}

function predictValueLog(p: SnapshotProtocol, asOf: string, m: ValueModelParams, addNoise = false): number {
  const a = ageDays(asOf, p.listed_at) ?? m.med_age;
  const v = [
    Math.log(p.tvl_usd),
    Math.log1p(p.chains.length),
    Math.log1p(a),
    clamp(p.change_7d ?? 0, m.c7_min, m.c7_max),
    m.eb_cat[p.category ?? 'Other'] ?? 0,
  ];
  if (addNoise) {
    const [n1, n2] = slugNoisePair(p.slug);
    v.push(n1, n2);
  }
  let lp = m.beta[0]!;
  for (let j = 0; j < v.length; j++) lp += m.beta[j + 1]! * ((v[j]! - m.means[j]!) / m.stds[j]!);
  return lp;
}

function fitOddsCore(trainRows: SnapshotProtocol[], asOf: string, addNoise = false): OddsModelParams {
  const y = trainRows.map((r) => (isTokenized(r) ? 1 : 0));
  const pGlob = y.reduce((s, v) => s + v, 0) / y.length;
  const catTok = new Map<string, number[]>();
  for (let i = 0; i < trainRows.length; i++) {
    const c = trainRows[i]!.category ?? 'Other';
    const arr = catTok.get(c) ?? [];
    arr.push(y[i]!);
    catTok.set(c, arr);
  }
  const eb_cat: Record<string, number> = {};
  const kTok = 10;
  for (const [c, vals] of catTok.entries()) {
    const sum = vals.reduce((s, v) => s + v, 0);
    eb_cat[c] = (sum + kTok * pGlob) / (vals.length + kTok) - pGlob;
  }
  const knownAges = trainRows
    .map((r) => ageDays(asOf, r.listed_at))
    .filter((a): a is number => a !== null)
    .sort((a, b) => a - b);
  const med_age = knownAges.length > 0 ? medianSorted(knownAges) : 365;
  const c7_min = -40;
  const c7_max = 40;
  const feat = (r: SnapshotProtocol): number[] => {
    const a = ageDays(asOf, r.listed_at) ?? med_age;
    const v = [
      Math.log(r.tvl_usd),
      Math.log1p(r.chains.length),
      Math.log1p(a),
      clamp(r.change_7d ?? 0, c7_min, c7_max),
      r.listed_at === null ? 1 : 0,
      eb_cat[r.category ?? 'Other'] ?? 0,
    ];
    if (addNoise) {
      const [n1, n2] = slugNoisePair(r.slug);
      v.push(n1, n2);
    }
    return v;
  };
  const raw = trainRows.map(feat);
  const { means, stds } = standardizeFit(raw);
  const X = standardizeApply(raw, means, stds);
  const l2_penalty = 10;
  const penalties = addNoise ? [0, l2_penalty, l2_penalty, l2_penalty, l2_penalty, l2_penalty, l2_penalty, 2, 2] : [0, l2_penalty, l2_penalty, l2_penalty, l2_penalty, l2_penalty, l2_penalty];
  const beta = fitLogisticL2(X, y, penalties, 30);
  return { beta, means, stds, eb_cat, med_age, c7_min, c7_max, l2_penalty, n_train: trainRows.length };
}

function predictOdds(p: SnapshotProtocol, asOf: string, m: OddsModelParams, addNoise = false): number {
  const a = ageDays(asOf, p.listed_at) ?? m.med_age;
  const v = [
    Math.log(p.tvl_usd),
    Math.log1p(p.chains.length),
    Math.log1p(a),
    clamp(p.change_7d ?? 0, m.c7_min, m.c7_max),
    p.listed_at === null ? 1 : 0,
    m.eb_cat[p.category ?? 'Other'] ?? 0,
  ];
  if (addNoise) {
    const [n1, n2] = slugNoisePair(p.slug);
    v.push(n1, n2);
  }
  let z = m.beta[0]!;
  for (let j = 0; j < v.length; j++) z += m.beta[j + 1]! * ((v[j]! - m.means[j]!) / m.stds[j]!);
  return sigmoid(z);
}

function starterBaselineLog(p: SnapshotProtocol, asOf: string): number {
  const age = ageDays(asOf, p.listed_at) ?? 365;
  const g = clamp(p.change_7d ?? 0, -60, 120);
  const gm = 1 + (g / 100) * 0.5;
  const am = 0.6 + (Math.min(Math.max(age, 0), 1095) / 1095) * 0.4;
  return Math.log(Math.max(1, Math.round(p.tvl_usd * 0.25 * gm * am)));
}

function regressionMetrics(yTrue: number[], yPred: number[]): { medaeFactor: number; r2Log: number; rmseLog: number } {
  const n = yTrue.length;
  const absErr = yTrue.map((yt, i) => Math.abs(yt - yPred[i]!)).sort((a, b) => a - b);
  const medaeFactor = Math.exp(medianSorted(absErr));
  let sse = 0;
  let sy = 0;
  let sp = 0;
  for (let i = 0; i < n; i++) {
    const d = yTrue[i]! - yPred[i]!;
    sse += d * d;
    sy += yTrue[i]!;
    sp += yPred[i]!;
  }
  const my = sy / n;
  const mp = sp / n;
  let num = 0;
  let dy = 0;
  let dp = 0;
  for (let i = 0; i < n; i++) {
    const a = yTrue[i]! - my;
    const b = yPred[i]! - mp;
    num += a * b;
    dy += a * a;
    dp += b * b;
  }
  const den = Math.sqrt(dy * dp);
  return {
    medaeFactor: round4(medaeFactor),
    r2Log: round4(den > 0 ? (num / den) ** 2 : 0),
    rmseLog: round4(Math.sqrt(sse / n)),
  };
}

function classificationMetrics(yTrue: number[], pPred: number[]): { rocAuc: number; brier: number; logloss: number } {
  const pos: number[] = [];
  const neg: number[] = [];
  let brier = 0;
  let logloss = 0;
  for (let i = 0; i < yTrue.length; i++) {
    const p = clamp(pPred[i]!, 1e-9, 1 - 1e-9);
    const y = yTrue[i]!;
    if (y === 1) pos.push(p);
    else neg.push(p);
    brier += (y - p) ** 2;
    logloss -= y * Math.log(p) + (1 - y) * Math.log(1 - p);
  }
  let wins = 0;
  for (const pp of pos) {
    for (const pn of neg) {
      if (pp > pn) wins += 1;
      else if (pp === pn) wins += 0.5;
    }
  }
  const denom = pos.length * neg.length;
  return {
    rocAuc: round4(denom > 0 ? wins / denom : 0.5),
    brier: round4(brier / yTrue.length),
    logloss: round4(logloss / yTrue.length),
  };
}

function runValidations(
  allProtocols: SnapshotProtocol[],
  mcapRows: SnapshotProtocol[],
  asOf: string,
  fullValueModel: ValueModelParams,
): ValidationReport {
  // 1) Temporal Walk-Forward CV (Value: 50/50 dated; Odds: 60/40 dated)
  const datedMcap = mcapRows
    .filter((r) => r.listed_at !== null)
    .sort((a, b) => (a.listed_at! < b.listed_at! ? -1 : a.listed_at! > b.listed_at! ? 1 : bySlugLex(a, b)));
  const wfSplitVal = Math.floor(datedMcap.length * 0.5);
  const valTr = datedMcap.slice(0, wfSplitVal);
  const valTe = datedMcap.slice(wfSplitVal);
  const wfValFit = fitValueCore(valTr, asOf);
  const wfValTrue = valTe.map((r) => Math.log(r.mcap_usd!));
  const wfValPred = valTe.map((r) => predictValueLog(r, asOf, wfValFit));
  const wfValStarter = valTe.map((r) => starterBaselineLog(r, asOf));
  const wfValM = regressionMetrics(wfValTrue, wfValPred);
  const wfStarterM = regressionMetrics(wfValTrue, wfValStarter);

  const datedAll = allProtocols
    .filter((r) => r.listed_at !== null)
    .sort((a, b) => (a.listed_at! < b.listed_at! ? -1 : a.listed_at! > b.listed_at! ? 1 : bySlugLex(a, b)));
  const wfSplitOdds = Math.floor(datedAll.length * 0.6);
  const oddsTr = datedAll.slice(0, wfSplitOdds);
  const oddsTe = datedAll.slice(wfSplitOdds);
  const wfOddsFit = fitOddsCore(oddsTr, asOf);
  const wfOddsTrue = oddsTe.map((r) => (isTokenized(r) ? 1 : 0));
  const wfOddsPred = oddsTe.map((r) => predictOdds(r, asOf, wfOddsFit));
  const wfOddsM = classificationMetrics(wfOddsTrue, wfOddsPred);

  // 2) 5-Fold Stratified CV + Placebo Noise Rejection
  const valOrder = mcapRows
    .map((r, i) => ({ i, y: Math.log(r.mcap_usd!) }))
    .sort((a, b) => a.y - b.y);
  const valFolds: number[][] = [[], [], [], [], []];
  valOrder.forEach((o, k) => valFolds[k % 5]!.push(o.i));
  const cvValY: number[] = [];
  const cvValP: number[] = [];
  const cvValS: number[] = [];
  const cvValPN: number[] = [];
  for (let f = 0; f < 5; f++) {
    const teSet = new Set(valFolds[f]!);
    const tr = mcapRows.filter((_, i) => !teSet.has(i));
    const te = mcapRows.filter((_, i) => teSet.has(i));
    const fitClean = fitValueCore(tr, asOf, false);
    const fitNoise = fitValueCore(tr, asOf, true);
    for (const r of te) {
      cvValY.push(Math.log(r.mcap_usd!));
      cvValP.push(predictValueLog(r, asOf, fitClean, false));
      cvValS.push(starterBaselineLog(r, asOf));
      cvValPN.push(predictValueLog(r, asOf, fitNoise, true));
    }
  }
  const cvValM = regressionMetrics(cvValY, cvValP);
  const cvStarterM = regressionMetrics(cvValY, cvValS);
  const cvNoiseM = regressionMetrics(cvValY, cvValPN);

  const oddsOrder = allProtocols
    .map((r, i) => ({ i, y: isTokenized(r) ? 1 : 0, tvl: r.tvl_usd, slug: r.slug }))
    .sort((a, b) => a.y - b.y || a.tvl - b.tvl || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  const oddsFolds: number[][] = [[], [], [], [], []];
  oddsOrder.forEach((o, k) => oddsFolds[k % 5]!.push(o.i));
  const cvOddsY: number[] = [];
  const cvOddsP: number[] = [];
  const cvOddsPN: number[] = [];
  for (let f = 0; f < 5; f++) {
    const teSet = new Set(oddsFolds[f]!);
    const tr = allProtocols.filter((_, i) => !teSet.has(i));
    const te = allProtocols.filter((_, i) => teSet.has(i));
    const fitClean = fitOddsCore(tr, asOf, false);
    const fitNoise = fitOddsCore(tr, asOf, true);
    for (const r of te) {
      cvOddsY.push(isTokenized(r) ? 1 : 0);
      cvOddsP.push(predictOdds(r, asOf, fitClean, false));
      cvOddsPN.push(predictOdds(r, asOf, fitNoise, true));
    }
  }
  const cvOddsM = classificationMetrics(cvOddsY, cvOddsP);
  const cvOddsNoiseM = classificationMetrics(cvOddsY, cvOddsPN);

  // Calibration deciles (5 quantile bins for readability)
  const paired = cvOddsP.map((p, i) => ({ p, y: cvOddsY[i]! })).sort((a, b) => a.p - b.p);
  const calibration_bins: Array<{ bin: string; n: number; mean_pred: number; empirical_rate: number }> = [];
  for (let b = 0; b < 5; b++) {
    const s = Math.floor((b * paired.length) / 5);
    const e = Math.floor(((b + 1) * paired.length) / 5);
    const slice = paired.slice(s, e);
    const mp = slice.reduce((acc, x) => acc + x.p, 0) / slice.length;
    const mr = slice.reduce((acc, x) => acc + x.y, 0) / slice.length;
    calibration_bins.push({
      bin: `Q${b + 1}`,
      n: slice.length,
      mean_pred: round4(mp),
      empirical_rate: round4(mr),
    });
  }

  // Deterministic representative sample of mcap_rows for chart plotting (sorted by TVL, all 128 fit cleanly in SVG)
  const scatter_sample = [...mcapRows]
    .sort((a, b) => a.tvl_usd - b.tvl_usd || bySlugLex(a, b))
    .map((r) => ({
      name: r.name,
      tvl_usd: r.tvl_usd,
      mcap_usd: r.mcap_usd!,
      pred_usd: Math.max(1, Math.round(Math.exp(predictValueLog(r, asOf, fullValueModel, false)))),
    }));

  return {
    walk_forward: {
      value_split_date: valTe[0]!.listed_at!,
      value_n_train: valTr.length,
      value_n_test: valTe.length,
      huber_medae_factor: wfValM.medaeFactor,
      huber_r2_log: wfValM.r2Log,
      huber_rmse_log: wfValM.rmseLog,
      starter_medae_factor: wfStarterM.medaeFactor,
      starter_rmse_log: wfStarterM.rmseLog,
      odds_split_date: oddsTe[0]!.listed_at!,
      odds_n_train: oddsTr.length,
      odds_n_test: oddsTe.length,
      odds_roc_auc: wfOddsM.rocAuc,
      odds_brier: wfOddsM.brier,
    },
    five_fold_cv: {
      value_n: mcapRows.length,
      huber_medae_factor: cvValM.medaeFactor,
      huber_r2_log: cvValM.r2Log,
      huber_rmse_log: cvValM.rmseLog,
      starter_medae_factor: cvStarterM.medaeFactor,
      starter_rmse_log: cvStarterM.rmseLog,
      noise_medae_factor: cvNoiseM.medaeFactor,
      noise_r2_log: cvNoiseM.r2Log,
      noise_rmse_log: cvNoiseM.rmseLog,
      value_noise_rejected: cvNoiseM.medaeFactor > cvValM.medaeFactor || cvNoiseM.rmseLog > cvValM.rmseLog,
      odds_n: allProtocols.length,
      odds_roc_auc: cvOddsM.rocAuc,
      odds_brier: cvOddsM.brier,
      odds_logloss: cvOddsM.logloss,
      noise_odds_roc_auc: cvOddsNoiseM.rocAuc,
      noise_odds_brier: cvOddsNoiseM.brier,
      noise_odds_logloss: cvOddsNoiseM.logloss,
      odds_noise_rejected: cvOddsNoiseM.logloss > cvOddsM.logloss || cvOddsNoiseM.rocAuc < cvOddsM.rocAuc,
    },
    calibration_bins,
    scatter_sample,
  };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BootstrapIntervals {
  p10: number[];
  p50: number[];
  p90: number[];
  rankBest: number[];
  rankWorst: number[];
}

function runBootstrap(
  mcapRows: SnapshotProtocol[],
  candidates: SnapshotProtocol[],
  asOf: string,
  fullValueModel: ValueModelParams & { residuals: number[]; weights: number[] },
  pointImplied: number[],
): BootstrapIntervals {
  const nTrain = mcapRows.length;
  const nCand = candidates.length;
  const B = 200;
  const rand = mulberry32(0x20261114);

  const buildX = (rows: SnapshotProtocol[]): number[][] =>
    rows.map((r) => {
      const a = ageDays(asOf, r.listed_at) ?? fullValueModel.med_age;
      const v = [
        Math.log(r.tvl_usd),
        Math.log1p(r.chains.length),
        Math.log1p(a),
        clamp(r.change_7d ?? 0, fullValueModel.c7_min, fullValueModel.c7_max),
        fullValueModel.eb_cat[r.category ?? 'Other'] ?? 0,
      ];
      return [1, ...v.map((val, j) => (val - fullValueModel.means[j]!) / fullValueModel.stds[j]!)];
    });

  const Xtrain = buildX(mcapRows);
  const ytrain = mcapRows.map((r) => Math.log(r.mcap_usd!));
  const Xcand = buildX(candidates);
  const centeredRes = fullValueModel.residuals.map((r) => r - fullValueModel.residual_q50);

  const valDraws = Array.from({ length: nCand }, () => new Array<number>(B));
  const rankDraws = Array.from({ length: nCand }, () => new Array<number>(B));

  for (let b = 0; b < B; b++) {
    const Xb: number[][] = new Array(nTrain);
    const yb: number[] = new Array(nTrain);
    const wb: number[] = new Array(nTrain);
    for (let i = 0; i < nTrain; i++) {
      const idx = Math.floor(rand() * nTrain);
      Xb[i] = Xtrain[idx]!;
      yb[i] = ytrain[idx]!;
      wb[i] = fullValueModel.weights[idx]!;
    }
    const betaB = fitWeightedRidge(Xb, yb, wb, fullValueModel.l2_penalties);
    const paramPred = new Array<number>(nCand);
    for (let i = 0; i < nCand; i++) {
      const xi = Xcand[i]!;
      let lp = 0;
      for (let j = 0; j < betaB.length; j++) lp += xi[j]! * betaB[j]!;
      paramPred[i] = lp;
      const eDraw = centeredRes[Math.floor(rand() * nTrain)]!;
      valDraws[i]![b] = Math.max(1, Math.round(Math.exp(lp + eDraw)));
    }
    const order = paramPred.map((v, idx) => ({ v, idx })).sort((a, b2) => b2.v - a.v || bySlugLex(candidates[a.idx]!, candidates[b2.idx]!));
    for (let r = 0; r < nCand; r++) {
      rankDraws[order[r]!.idx]![b] = r + 1;
    }
  }

  // Compute point rank order for clamping bounds cleanly
  const pointOrder = pointImplied
    .map((v, idx) => ({ v, idx }))
    .sort((a, b) => b.v - a.v || bySlugLex(candidates[a.idx]!, candidates[b.idx]!));
  const pointRank = new Array<number>(nCand);
  for (let r = 0; r < nCand; r++) pointRank[pointOrder[r]!.idx] = r + 1;

  const p10 = new Array<number>(nCand);
  const p50 = new Array<number>(nCand);
  const p90 = new Array<number>(nCand);
  const rankBest = new Array<number>(nCand);
  const rankWorst = new Array<number>(nCand);

  for (let i = 0; i < nCand; i++) {
    const vd = valDraws[i]!.sort((a, b) => a - b);
    p10[i] = Math.max(1, Math.round(quantileSorted(vd, 0.1)));
    p50[i] = Math.max(1, Math.round(quantileSorted(vd, 0.5)));
    p90[i] = Math.max(p50[i]!, Math.round(quantileSorted(vd, 0.9)));
    const rd = rankDraws[i]!.sort((a, b) => a - b);
    const pr = pointRank[i]!;
    rankBest[i] = Math.min(pr, Math.max(1, Math.round(quantileSorted(rd, 0.05))));
    rankWorst[i] = Math.max(pr, Math.min(nCand, Math.round(quantileSorted(rd, 0.95))));
  }
  return { p10, p50, p90, rankBest, rankWorst };
}

function chainGasProfile(chains: string[]): { primary: string; tier: string; baseTxUsd: number } {
  const primary = chains.length > 0 ? chains[0]! : 'Mainnet';
  const lowSet = new Set(['Solana', 'Sui', 'Aptos', 'Base', 'Arbitrum', 'Optimism', 'Polygon', 'BSC', 'Avalanche', 'Tron', 'Ton', 'Stellar', 'Hyperliquid', 'Starknet', 'Ink', 'Sonic', 'Scroll', 'Linea', 'ZkSync Era', 'Mantle', 'Blast']);
  if (primary === 'Ethereum') return { primary, tier: 'L1 Mainnet Gas', baseTxUsd: 3.5 };
  if (primary === 'Bitcoin') return { primary, tier: 'Bitcoin L1/L2 Fee', baseTxUsd: 2.5 };
  if (lowSet.has(primary)) return { primary, tier: 'Low-Fee Rollup / Fast L1', baseTxUsd: 0.45 };
  return { primary, tier: 'Standard EVM / Alt-L1', baseTxUsd: 0.9 };
}

function recommendedCapitalFor(tvlUsd: number): number {
  if (tvlUsd >= 1_000_000_000) return 2500;
  if (tvlUsd >= 250_000_000) return 1500;
  if (tvlUsd >= 50_000_000) return 1000;
  return 500;
}

function holdDaysFor(age: number | null): number {
  if (age === null) return 30;
  if (age < 180) return 60;
  if (age < 365) return 45;
  return 30;
}

function categoryAction(p: SnapshotProtocol, chain: string, cap: number): string {
  const c = (p.category ?? '').toLowerCase();
  const nm = p.name;
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) {
    return `Supply $${cap} of USDC as collateral on ${nm} (${chain}) and keep utilization under 45%`;
  }
  if (c.includes('dex') || c.includes('yield') || c.includes('farm') || c.includes('basis')) {
    return `Provide $${cap} into ${nm}'s highest-depth pool on ${chain} and stake LP receipt tokens`;
  }
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('options')) {
    return `Deposit $${cap} margin on ${nm} (${chain}) and execute 2 hedged delta-neutral trades`;
  }
  if (c.includes('prediction')) {
    return `Fund $${cap} on ${nm} (${chain}) across 3 liquid binary markets with balanced hedges`;
  }
  if (c.includes('curator') || c.includes('allocator')) {
    return `Deposit $${cap} into a flagship ${nm} curated vault on ${chain} and hold vault shares`;
  }
  if (c.includes('restak') || c.includes('staking') || c.includes('btc')) {
    return `Delegate $${cap} of native or wrapped collateral through ${nm} on ${chain} for points accrual`;
  }
  if (c.includes('rwa') || c.includes('stable')) {
    return `Mint or hold $${cap} of ${nm}'s yield-bearing stable or RWA asset on ${chain}`;
  }
  return `Deploy $${cap} into ${nm}'s core liquidity module on ${chain} and retain the receipt position`;
}

export function buildFarmPlan(
  p: SnapshotProtocol,
  age: number | null,
  impliedValueUsd: number,
  tokenOdds: number,
  capitalUsd = DEFAULT_CAPITAL_USD,
  airdropShare = DEFAULT_AIRDROP_SHARE,
): FarmPlanSummary {
  const { primary, tier, baseTxUsd } = chainGasProfile(p.chains);
  const recCap = recommendedCapitalFor(p.tvl_usd);
  const holdDays = holdDaysFor(age);
  const c1 = round2(baseTxUsd * 1.0);
  const c2 = round2(baseTxUsd * 2.2);
  const c3 = round2(baseTxUsd * 4.0);
  const c4 = 0;
  const c5 = round2(baseTxUsd * 0.5);
  const c6 = round2(baseTxUsd * 1.8);

  const rawSteps: Array<{ label: string; action: string; cost_usd: number; time_min: number }> = [
    {
      label: 'Wallet & Gas Prep',
      action: `Isolate a dedicated farm wallet funded with gas on ${primary} (${tier}) and bookmark verified contracts`,
      cost_usd: c1,
      time_min: 10,
    },
    {
      label: 'Core Deployment',
      action: categoryAction(p, primary, recCap),
      cost_usd: c2,
      time_min: 20,
    },
    {
      label: 'Weekly Cadence',
      action: `Run 4 weekly qualifying interactions on ${p.name} (rebalance, claim accrued yield, or compound)`,
      cost_usd: c3,
      time_min: 30,
    },
    {
      label: 'Snapshot Hold',
      action: `Maintain active position across a ${holdDays}-day window so multiple points snapshots record continuous TVL`,
      cost_usd: c4,
      time_min: 10,
    },
    {
      label: 'Eligibility Check',
      action: `Verify points tier or leaderboard snapshot directly on ${p.name}'s official dashboard before closing`,
      cost_usd: c5,
      time_min: 10,
    },
    {
      label: 'Unwind & Ledger',
      action: `Withdraw principal cleanly on ${primary}, verify zero lingering approvals, and log realized tx hashes`,
      cost_usd: c6,
      time_min: 10,
    },
  ];

  const steps: FarmStepDetail[] = rawSteps.map((s) => {
    let text = `${s.action}. Cost: $${s.cost_usd.toFixed(2)} gas/fees. Time: ${s.time_min} min active.`;
    if (text.length > 600) text = `${text.slice(0, 596)}...`;
    if (text.length < 20) text = `${text} Verify transaction confirmation on chain.`;
    return { ...s, text };
  });

  const total_cost_usd = round2(steps.reduce((acc, s) => acc + s.cost_usd, 0));
  const total_minutes = steps.reduce((acc, s) => acc + s.time_min, 0);
  const total_hours = round2(total_minutes / 60);
  const expected_return_usd = round2(impliedValueUsd * airdropShare * (capitalUsd / p.tvl_usd) * tokenOdds);
  const net_ev_usd = round2(expected_return_usd - total_cost_usd);
  const net_usd_per_hour = round2(net_ev_usd / total_hours);
  const verdict: 'STRONG FARM' | 'SELECTIVE' | 'LOW EV' =
    net_usd_per_hour >= 25 && net_ev_usd > 0 ? 'STRONG FARM' : net_usd_per_hour >= 5 && net_ev_usd > 0 ? 'SELECTIVE' : 'LOW EV';

  return {
    steps,
    total_cost_usd,
    total_minutes,
    total_hours,
    chain_tier: tier,
    primary_chain: primary,
    hold_days: holdDays,
    recommended_capital_usd: recCap,
    expected_return_usd,
    net_ev_usd,
    net_usd_per_hour,
    verdict,
  };
}

export function buildRadar(snapshot: Snapshot): { board: BoardRow[]; radar: RadarData } {
  const watchlistSet = new Set(snapshot.watchlist);
  const tokenizedProts: SnapshotProtocol[] = [];
  const excludedProts: Array<{ p: SnapshotProtocol; reason: string }> = [];
  const cleanPretoken: SnapshotProtocol[] = [];

  for (const p of snapshot.protocols) {
    if (isTokenized(p)) {
      tokenizedProts.push(p);
    } else {
      const reason = exclusionReason(p);
      if (reason !== null && !watchlistSet.has(p.slug)) {
        excludedProts.push({ p, reason });
      } else {
        cleanPretoken.push(p);
      }
    }
  }

  // Exact 758/758 accounting invariant check
  if (tokenizedProts.length + excludedProts.length + cleanPretoken.length !== snapshot.protocols.length) {
    throw new SnapshotError('758/758 accounting mismatch across partitioned cohorts');
  }

  const mcapRows = tokenizedProts.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0);
  const valueFit = fitValueCore(mcapRows, snapshot.as_of, false);
  const oddsFit = fitOddsCore(snapshot.protocols, snapshot.as_of, false);

  const { residuals: _r, weights: _w, ...valueModelPublic } = valueFit;
  const validation = runValidations(snapshot.protocols, mcapRows, snapshot.as_of, valueModelPublic);

  const pointImplied = cleanPretoken.map((p) => Math.max(1, Math.round(Math.exp(predictValueLog(p, snapshot.as_of, valueModelPublic, false)))));
  const pointOdds = cleanPretoken.map((p) => round4(predictOdds(p, snapshot.as_of, oddsFit, false)));
  const boot = runBootstrap(mcapRows, cleanPretoken, snapshot.as_of, valueFit, pointImplied);

  const combined = cleanPretoken.map((p, idx) => {
    const implied = pointImplied[idx]!;
    const odds = pointOdds[idx]!;
    const age = ageDays(snapshot.as_of, p.listed_at);
    const inWatchlist = watchlistSet.has(p.slug);
    const cohort: 'watchlist' | 'subprotocol_50m' | 'early_under_50m' = inWatchlist
      ? 'watchlist'
      : p.tvl_usd >= snapshot.floor_usd
        ? 'subprotocol_50m'
        : 'early_under_50m';
    const farm = buildFarmPlan(p, age, implied, odds, DEFAULT_CAPITAL_USD, DEFAULT_AIRDROP_SHARE);
    return {
      p,
      implied,
      p10: boot.p10[idx]!,
      p50: boot.p50[idx]!,
      p90: boot.p90[idx]!,
      rankBest: boot.rankBest[idx]!,
      rankWorst: boot.rankWorst[idx]!,
      odds,
      age,
      inWatchlist,
      cohort,
      farm,
    };
  });

  combined.sort((a, b) => b.implied - a.implied || bySlugLex(a.p, b.p));

  const board: BoardRow[] = combined.map((c, idx) => ({
    rank: idx + 1,
    slug: c.p.slug,
    name: c.p.name,
    category: c.p.category,
    chains: c.p.chains,
    tvl_usd: c.p.tvl_usd,
    change_7d: c.p.change_7d,
    mcap_usd: c.p.mcap_usd,
    listed_at: c.p.listed_at,
    gecko_id: c.p.gecko_id,
    symbol: c.p.symbol,
    token_status: 'pre-token',
    cohort: c.cohort,
    in_watchlist: c.inWatchlist,
    age_days: c.age,
    implied_value_usd: c.implied,
    p10_usd: c.p10,
    p50_usd: c.p50,
    p90_usd: c.p90,
    rank_best: c.rankBest,
    rank_worst: c.rankWorst,
    token_odds: c.odds,
    farm_cost_usd: c.farm.total_cost_usd,
    farm_hours: c.farm.total_hours,
    expected_return_usd: c.farm.expected_return_usd,
    net_usd_per_hour: c.farm.net_usd_per_hour,
    verdict: c.farm.verdict,
    farm_steps: c.farm.steps.map((s) => s.text),
  }));

  const rows: CompactRadarRow[] = combined.map((c, idx) => ({
    rank: idx + 1,
    slug: c.p.slug,
    name: c.p.name,
    category: c.p.category,
    chains: c.p.chains,
    tvl_usd: c.p.tvl_usd,
    change_7d: c.p.change_7d,
    listed_at: c.p.listed_at,
    age_days: c.age,
    cohort: c.cohort,
    in_watchlist: c.inWatchlist,
    implied_value_usd: c.implied,
    p10_usd: c.p10,
    p50_usd: c.p50,
    p90_usd: c.p90,
    rank_best: c.rankBest,
    rank_worst: c.rankWorst,
    token_odds: c.odds,
    steps_meta: c.farm.steps.map((s) => ({ label: s.label, action: s.action, cost_usd: s.cost_usd, time_min: s.time_min })),
    farm_cost_usd: c.farm.total_cost_usd,
    farm_hours: c.farm.total_hours,
    expected_return_usd: c.farm.expected_return_usd,
    net_usd_per_hour: c.farm.net_usd_per_hour,
    verdict: c.farm.verdict,
  }));

  const excluded: ExcludedRow[] = excludedProts
    .sort((a, b) => b.p.tvl_usd - a.p.tvl_usd || bySlugLex(a.p, b.p))
    .map(({ p, reason }) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      change_7d: p.change_7d,
      listed_at: p.listed_at,
      reason,
    }));

  const tokenized: TokenizedRow[] = tokenizedProts
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd || bySlugLex(a, b))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd,
      change_7d: p.change_7d,
      listed_at: p.listed_at,
      gecko_id: p.gecko_id,
      symbol: p.symbol,
      derivative_flag: exclusionReason(p),
    }));

  const watchlistCovered = board.filter((r) => r.in_watchlist).length;
  const subprotocol50m = board.filter((r) => r.cohort === 'subprotocol_50m').length;
  const earlyUnder50m = board.filter((r) => r.cohort === 'early_under_50m').length;

  const radar: RadarData = {
    as_of: snapshot.as_of,
    source: snapshot.source,
    floor_usd: snapshot.floor_usd,
    model_version: MODEL_VERSION,
    default_capital_usd: DEFAULT_CAPITAL_USD,
    default_airdrop_share: DEFAULT_AIRDROP_SHARE,
    accounting: {
      total_snapshot: snapshot.protocols.length,
      ranked_pretoken: board.length,
      excluded: excluded.length,
      tokenized: tokenized.length,
      tokenized_with_mcap: mcapRows.length,
      watchlist_total: snapshot.watchlist.length,
      watchlist_covered: watchlistCovered,
      subprotocol_50m: subprotocol50m,
      early_under_50m: earlyUnder50m,
    },
    value_model: valueModelPublic,
    odds_model: oddsFit,
    validation,
    rows,
    excluded,
    tokenized,
  };

  return { board, radar };
}

export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('snapshot.json is not JSON');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new SnapshotError('snapshot.json is not a JSON object');
  const o = raw as Record<string, unknown>;
  if (typeof o.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.as_of)) throw new SnapshotError('snapshot.json has no as_of date');
  if (typeof o.source !== 'string') throw new SnapshotError('snapshot.json has no source');
  if (typeof o.floor_usd !== 'number' || !Number.isSafeInteger(o.floor_usd) || o.floor_usd <= 0) throw new SnapshotError('snapshot.json has no floor_usd');
  if (!Array.isArray(o.protocols)) throw new SnapshotError('snapshot.json has no protocols array');
  if (!Array.isArray(o.watchlist) || o.watchlist.some((s) => typeof s !== 'string')) throw new SnapshotError('snapshot.json has no watchlist of slugs');
  const protocols = o.protocols.map((v, i) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new SnapshotError(`snapshot.json protocol ${i} is not an object`);
    const p = v as Record<string, unknown>;
    if (typeof p.slug !== 'string' || typeof p.name !== 'string' || typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd)) {
      throw new SnapshotError(`snapshot.json protocol ${i} lacks slug, name, or tvl_usd`);
    }
    return {
      slug: p.slug,
      name: p.name,
      category: typeof p.category === 'string' ? p.category : null,
      chains: Array.isArray(p.chains) ? p.chains.filter((c): c is string => typeof c === 'string') : [],
      tvl_usd: p.tvl_usd,
      change_7d: typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : null,
      mcap_usd: typeof p.mcap_usd === 'number' && Number.isFinite(p.mcap_usd) ? p.mcap_usd : null,
      listed_at: typeof p.listed_at === 'string' ? p.listed_at : null,
      gecko_id: typeof p.gecko_id === 'string' ? p.gecko_id : null,
      symbol: typeof p.symbol === 'string' ? p.symbol : null,
    };
  });
  return { as_of: o.as_of, source: o.source, floor_usd: o.floor_usd, protocols, watchlist: o.watchlist as string[] };
}

export function boardIssue(board: BoardRow[], snapshot: Snapshot, radar: RadarData): string | null {
  const { total_snapshot, ranked_pretoken, excluded, tokenized, watchlist_total, watchlist_covered } = radar.accounting;
  if (ranked_pretoken + excluded + tokenized !== total_snapshot) {
    return `accounting sum ${ranked_pretoken}+${excluded}+${tokenized} !== ${total_snapshot}`;
  }
  if (watchlist_covered !== watchlist_total) {
    return `watchlist covered ${watchlist_covered} !== ${watchlist_total}`;
  }
  const slugs = new Set(board.map((r) => r.slug));
  if (slugs.size !== board.length) return 'duplicate slugs in board';
  const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
  if (missing.length > 0) return `misses ${missing.length} watchlist slugs: ${missing.slice(0, 5).join(', ')}`;
  for (let i = 0; i < board.length; i++) {
    const r = board[i]!;
    if (r.rank !== i + 1) return `rank mismatch at index ${i}: ${r.rank}`;
    if (i > 0 && r.implied_value_usd > board[i - 1]!.implied_value_usd) {
      return `row ${i + 1} outranks row ${i} on implied_value_usd`;
    }
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 100_000_000_000_000) {
      return `${r.slug} has invalid implied_value_usd ${r.implied_value_usd}`;
    }
    if (r.farm_steps.length < 3 || r.farm_steps.length > 12) return `${r.slug} has ${r.farm_steps.length} farm steps`;
    for (const st of r.farm_steps) {
      const trimmed = st.trim();
      if (trimmed.length < 20 || trimmed.length > 600) return `${r.slug} step length ${trimmed.length} out of bounds`;
    }
  }
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) {
    return 'all rows share identical implied_value_usd';
  }
  return null;
}

export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
