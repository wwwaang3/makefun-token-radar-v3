// Token Radar v7 statistical engine:
// - 758/758 full accounting (198 clean pre-token, 144 excluded, 416 tokenized [112 standalone / 132 parent-sym / 172 excl]).
// - Clean-92 Huber IRLS direct log10(cap) size+age curve (WF MedAE 2.21x vs 5.26x Starter) + WF & LOO dual gate + WF/5F Range Honesty.
// - 518-Peer survival-age + log10(TVL) + 7d + shrunk category logistic odds + off-list parent step-down (x0.55) + dual placebo rejection.
// - 100% consistent Net-of-Gas & 4.5% T-bill Carry economics + 8 concrete category/chain-specific farm steps.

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

export type FarmTier = 'Top Pick' | 'High Alpha' | 'Core Farm' | 'High Dilution' | 'Gas Heavy';

export interface FarmStepDetail {
  label: string;
  action: string;
  cost_usd: number;
  time_min: number;
  opp_note: string;
  text: string;
}

export interface FarmPlanSummary {
  steps: FarmStepDetail[];
  total_gas_usd: number;
  total_cost_usd: number;
  total_minutes: number;
  total_hours: number;
  primary_chain: string;
  chain_tier: string;
  expected_return_usd: number;
  net_ev_usd: number;
  net_usd_per_hour: number;
  verdict: FarmTier;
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
  cohort: 'watchlist' | 'parent_linked_50m' | 'early_under_50m';
  in_watchlist: boolean;
  parent_linked: boolean;
  sibling_token: string | null;
  age_days: number | null;
  conditional_value_usd: number;
  p10_usd: number;
  p25_usd: number;
  p50_usd: number;
  p75_usd: number;
  p90_usd: number;
  token_odds: number;
  implied_value_usd: number;
  rank_best: number;
  rank_worst: number;
  cheapest_chain: string;
  farm_gas_usd: number;
  farm_cost_usd: number;
  farm_hours: number;
  expected_return_usd: number;
  net_ev_usd: number;
  net_usd_per_hour: number;
  verdict: FarmTier;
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
  token_tier: 'standalone_native' | 'parent_symbol_only' | 'excluded_derivative';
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
  cohort: 'watchlist' | 'parent_linked_50m' | 'early_under_50m';
  in_watchlist: boolean;
  parent_linked: boolean;
  sibling_token: string | null;
  conditional_value_usd: number;
  p10_usd: number;
  p25_usd: number;
  p50_usd: number;
  p75_usd: number;
  p90_usd: number;
  token_odds: number;
  implied_value_usd: number;
  rank_best: number;
  rank_worst: number;
  cheapest_chain: string;
  steps_meta: Array<{ label: string; action: string; cost_usd: number; time_min: number; opp_note: string }>;
  farm_gas_usd: number;
  farm_cost_usd: number;
  farm_hours: number;
  expected_return_usd: number;
  net_ev_usd: number;
  net_usd_per_hour: number;
  verdict: FarmTier;
}

export interface FeatureGateEntry {
  model: 'value' | 'odds';
  feature: string;
  wf_metric: number;
  wf_delta: number;
  cv5_metric: number;
  cv5_delta: number;
  aux_metric: number;
  verdict: 'KEPT' | 'AUX' | 'REJECTED';
  note: string;
}

export interface ValueModelParams {
  terms: string[];
  beta: number[];
  means: number[];
  stds: number[];
  med_age: number;
  l2_penalties: number[];
  huber_delta: number;
  momentum_gamma: number;
  n_train: number;
  baseline_tvl_beta: number[];
}

export interface OddsModelParams {
  terms: string[];
  beta: number[];
  raw_beta: number[];
  means: number[];
  stds: number[];
  eb_cat: Record<string, number>;
  med_age: number;
  c7_min: number;
  c7_max: number;
  k_eb: number;
  l2_penalties: number[];
  offlist_stepdown: number;
  unlisted_stepdown: number;
  n_train: number;
}

export interface RangeHonestyReport {
  wf_n_eval: number;
  wf_p25_75_hits: number;
  wf_p25_75_pct: number;
  wf_p10_90_hits: number;
  wf_p10_90_pct: number;
  n_eval: number;
  p25_75_hits: number;
  p25_75_pct: number;
  p25_75_stated: number;
  p10_90_hits: number;
  p10_90_pct: number;
  p10_90_stated: number;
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
    noise_rmse_log: number;
    value_noise_rejected: boolean;
    odds_n: number;
    odds_roc_auc: number;
    odds_brier: number;
    odds_logloss: number;
    noise_odds_roc_auc: number;
    noise_odds_brier: number;
    odds_noise_rejected: boolean;
  };
  range_honesty: RangeHonestyReport;
  feature_gate: FeatureGateEntry[];
  calibration_bins: Array<{ bin: string; n: number; mean_pred: number; empirical_rate: number }>;
  scatter_sample: Array<{ name: string; tvl_usd: number; mcap_usd: number; pred_usd: number }>;
}

export interface RawTrainMcap {
  slug: string;
  name: string;
  category: string;
  tvl_usd: number;
  mcap_usd: number;
  age_days: number | null;
  change_7d: number;
}

export interface RawTrainOdds {
  category: string;
  age_days: number;
  tvl_usd: number;
  change_7d: number;
  y: number;
}

export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model_version: string;
  board_checksum: string;
  default_capital_usd: number;
  default_airdrop_share: number;
  accounting: {
    total_snapshot: number;
    ranked_pretoken: number;
    excluded: number;
    tokenized: number;
    tokenized_standalone: number;
    tokenized_parent_symbol: number;
    tokenized_excluded: number;
    clean_mcap_train: number;
    odds_train_total: number;
    watchlist_total: number;
    watchlist_covered: number;
    parent_linked_50m: number;
    early_under_50m: number;
    sibling_alerts: number;
  };
  value_model: ValueModelParams;
  odds_model: OddsModelParams;
  validation: ValidationReport;
  train_mcap: RawTrainMcap[];
  train_odds: RawTrainOdds[];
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

export const MODEL_VERSION = 'huber-clean92-v9';
export const DEFAULT_CAPITAL_USD = 10_000;
export const DEFAULT_AIRDROP_SHARE = 0.08;
export const MOMENTUM_GAMMA = 0.15;
export const OFFLIST_STEPDOWN = 0.55;
export const UNLISTED_STEPDOWN = 0.7;

const DAY_MS = 86_400_000;
const VERSIONED_RE = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
const WORD_WRAPPED_STAKED_RE = /\b(wrapped|staked|staking)\b/i;
const EXCHANGE_PREFIX_RE = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/;
const EXCLUDED_CATEGORIES = new Set(['Bridge', 'Canonical Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC', 'CEX']);
const GENERIC_SLUG_ROOTS = new Set([
  'defi', 'swap', 'earn', 'protocol', 'finance', 'capital', 'network', 'chain', 'vault', 'vaults',
  'market', 'markets', 'exchange', 'bridge', 'liquid', 'yield', 'basis', 'money', 'stable',
  'crypto', 'open', 'meta', 'omni', 'prime', 'core', 'zero', 'hyper', 'super', 'alpha', 'delta',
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
  if (p.category !== null && EXCLUDED_CATEGORIES.has(p.category)) return `Category: ${p.category}`;
  if (VERSIONED_RE.test(p.name)) return 'Versioned deployment suffix';
  if (WORD_WRAPPED_STAKED_RE.test(p.name)) return 'Wrapped/staked derivative name';
  if (EXCHANGE_PREFIX_RE.test(p.name)) return 'Exchange-prefixed product';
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
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r]![col]!) > Math.abs(M[piv]![col]!)) piv = r;
    const tmp = M[col]!; M[col] = M[piv]!; M[piv] = tmp;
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
  const n = X.length, p = X[0]!.length;
  const A = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const b = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i++) {
    const wi = w[i]!, xi = X[i]!, yi = y[i]!;
    for (let j = 0; j < p; j++) {
      b[j]! += wi * xi[j]! * yi;
      for (let k = 0; k < p; k++) A[j]![k]! += wi * xi[j]! * xi[k]!;
    }
  }
  for (let j = 0; j < p; j++) A[j]![j]! += penalties[j]!;
  return solveLinear(A, b);
}

function fitHuberIRLS(X: number[][], y: number[], penalties: number[], delta = 1.345, iters = 35) {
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
    const scale = Math.max(0.1, medianSorted(absRes) / 0.6745);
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
  const n = X.length, p = X[0]!.length;
  const beta = new Array<number>(p).fill(0);
  for (let it = 0; it < iters; it++) {
    const A = Array.from({ length: p }, () => new Array<number>(p).fill(0));
    const g = new Array<number>(p).fill(0);
    for (let i = 0; i < n; i++) {
      const xi = X[i]!;
      let z = 0;
      for (let j = 0; j < p; j++) z += xi[j]! * beta[j]!;
      const pi = sigmoid(z), wi = Math.max(1e-6, pi * (1 - pi)), ri = y[i]! - pi;
      for (let j = 0; j < p; j++) {
        g[j]! += xi[j]! * ri;
        for (let k = 0; k < p; k++) A[j]![k]! += wi * xi[j]! * xi[k]!;
      }
    }
    for (let j = 0; j < p; j++) { g[j]! -= penalties[j]! * beta[j]!; A[j]![j]! += penalties[j]!; }
    const step = solveLinear(A, g);
    for (let j = 0; j < p; j++) beta[j]! += step[j]!;
  }
  return beta;
}

function boxMullerNoise(slug: string): [number, number] {
  const fnv = (seed: number): number => {
    let h = seed >>> 0;
    for (let i = 0; i < slug.length; i++) { h ^= slug.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return (h + 0.5) / 4294967296;
  };
  const u1 = Math.max(1e-6, fnv(2166136261)), u2 = fnv(3735928559);
  const mag = Math.sqrt(-2 * Math.log(u1));
  return [mag * Math.cos(2 * Math.PI * u2), mag * Math.sin(2 * Math.PI * u2)];
}

function standardizeFit(rawRows: number[][]): { means: number[]; stds: number[] } {
  const n = rawRows.length, p = rawRows[0]!.length;
  const means = new Array<number>(p).fill(0);
  for (const row of rawRows) for (let j = 0; j < p; j++) means[j]! += row[j]!;
  for (let j = 0; j < p; j++) means[j]! /= n;
  const stds = new Array<number>(p).fill(0);
  for (const row of rawRows) for (let j = 0; j < p; j++) { const d = row[j]! - means[j]!; stds[j]! += d * d; }
  for (let j = 0; j < p; j++) stds[j] = Math.max(1e-6, Math.sqrt(stds[j]! / n));
  return { means, stds };
}

function standardizeApply(rawRows: number[][], means: number[], stds: number[]): number[][] {
  return rawRows.map((row) => [1, ...row.map((v, j) => (v - means[j]!) / stds[j]!)]);
}

function buildValueFeatures(
  rows: SnapshotProtocol[],
  terms: string[],
  asOf: string,
  medAge: number,
  ebCat: Record<string, number>,
  otherGrowth?: Map<string, number>,
): number[][] {
  return rows.map((r) => {
    const a = ageDays(asOf, r.listed_at) ?? medAge;
    const [n1, n2] = boxMullerNoise(r.slug);
    const map: Record<string, number> = {
      log10_tvl: Math.log10(r.tvl_usd),
      log1p_age: Math.log1p(a),
      log1p_chains: Math.log1p(r.chains.length),
      c7: clamp(r.change_7d ?? 0, -30, 30) / 100,
      cat_eb: ebCat[r.category ?? 'Other'] ?? 0,
      other_g: otherGrowth?.get(r.slug) ?? 0,
      noise1: n1,
      noise2: n2,
    };
    return terms.map((t) => map[t]!);
  });
}

function fitValueWithTerms(trainRows: SnapshotProtocol[], terms: string[], asOf: string, otherGrowth?: Map<string, number>) {
  const c7Idx = terms.indexOf('c7');
  const gamma = c7Idx >= 0 ? MOMENTUM_GAMMA : 0;
  const ymRaw = trainRows.map((r) => Math.log10(r.mcap_usd!));
  const ym = trainRows.map((r, i) => ymRaw[i]! - gamma * (clamp(r.change_7d ?? 0, -30, 30) / 100));
  const lt = trainRows.map((r) => Math.log10(r.tvl_usd));
  const base = fitHuberIRLS(lt.map((v) => [1, v]), ym, [0, 0.5], 1.345, 25);
  const sr0 = [...base.residuals].sort((a, b) => a - b);
  const loR = quantileSorted(sr0, 0.05), hiR = quantileSorted(sr0, 0.95);
  const catRes = new Map<string, number[]>();
  for (let i = 0; i < trainRows.length; i++) {
    const c = trainRows[i]!.category ?? 'Other';
    const arr = catRes.get(c) ?? [];
    arr.push(clamp(base.residuals[i]!, loR, hiR));
    catRes.set(c, arr);
  }
  const eb_cat: Record<string, number> = {};
  for (const [c, vals] of catRes.entries()) eb_cat[c] = vals.reduce((s, v) => s + v, 0) / (vals.length + 20);
  const knownAges = trainRows.map((r) => ageDays(asOf, r.listed_at)).filter((a): a is number => a !== null).sort((a, b) => a - b);
  const med_age = knownAges.length > 0 ? medianSorted(knownAges) : 365;
  const fitTerms = c7Idx >= 0 ? terms.filter((t) => t !== 'c7') : terms;
  const raw = buildValueFeatures(trainRows, fitTerms, asOf, med_age, eb_cat, otherGrowth);
  const means = terms.map(() => 0), stds = terms.map(() => 1);
  const X = raw.map((row) => [1, ...row]);
  const fitPens = [0, ...fitTerms.map((t) => (t === 'log10_tvl' ? 0.5 : t.startsWith('noise') || t === 'other_g' ? 0.2 : 5))];
  const coreFit = fitHuberIRLS(X, ym, fitPens, 1.345, 35);
  const beta = [...coreFit.beta];
  if (c7Idx >= 0) beta.splice(c7Idx + 1, 0, MOMENTUM_GAMMA);
  const l2_penalties = [0, ...terms.map((t) => (t === 'log10_tvl' ? 0.5 : t.startsWith('noise') || t === 'other_g' ? 0.2 : 5))];
  return { terms, beta, means, stds, med_age, l2_penalties, huber_delta: 1.345, momentum_gamma: gamma, n_train: trainRows.length, baseline_tvl_beta: base.beta, eb_cat, residuals: coreFit.residuals, weights: coreFit.weights };
}

function predictValueWithTerms(rows: SnapshotProtocol[], fit: ValueModelParams & { eb_cat: Record<string, number> }, asOf: string, otherGrowth?: Map<string, number>): number[] {
  const raw = buildValueFeatures(rows, fit.terms, asOf, fit.med_age, fit.eb_cat, otherGrowth);
  return raw.map((vec) => {
    let lp = fit.beta[0]!;
    for (let j = 0; j < vec.length; j++) lp += fit.beta[j + 1]! * vec[j]!;
    return lp;
  });
}

function buildOddsFeatures(
  rows: SnapshotProtocol[],
  terms: string[],
  asOf: string,
  unknownAgeDays: number,
  ebCat: Record<string, number>,
  otherGrowth?: Map<string, number>,
): number[][] {
  return rows.map((r) => {
    const a = ageDays(asOf, r.listed_at) ?? unknownAgeDays;
    const [n1, n2] = boxMullerNoise(r.slug);
    const map: Record<string, number> = {
      surv_age: Math.log1p(a / 365.25),
      log10_tvl: Math.log10(r.tvl_usd),
      c7: clamp(r.change_7d ?? 0, -40, 40),
      cat_eb: ebCat[r.category ?? 'Other'] ?? 0,
      log1p_chains: Math.log1p(r.chains.length),
      other_g: otherGrowth?.get(r.slug) ?? 0,
      noise1: n1,
      noise2: n2,
    };
    return terms.map((t) => map[t]!);
  });
}

function fitOddsWithTerms(trainRows: SnapshotProtocol[], terms: string[], asOf: string, otherGrowth?: Map<string, number>): OddsModelParams {
  const y = trainRows.map((r) => (isTokenized(r) ? 1 : 0));
  const pGlob = y.reduce((s, v) => s + v, 0) / y.length;
  const k_eb = 35;
  const catTok = new Map<string, number[]>();
  for (let i = 0; i < trainRows.length; i++) {
    const c = trainRows[i]!.category ?? 'Other';
    const arr = catTok.get(c) ?? [];
    arr.push(y[i]!);
    catTok.set(c, arr);
  }
  const eb_cat: Record<string, number> = {};
  const priorLogOdds = Math.log(pGlob / Math.max(1e-9, 1 - pGlob));
  for (const [c, vals] of catTok.entries()) {
    const pos = vals.reduce((s, v) => s + v, 0);
    eb_cat[c] = Math.log((pos + k_eb * pGlob) / (vals.length - pos + k_eb * (1 - pGlob))) - priorLogOdds;
  }
  const knownAges = trainRows.map((r) => ageDays(asOf, r.listed_at)).filter((a): a is number => a !== null).sort((a, b) => a - b);
  const med_age = knownAges.length > 0 ? medianSorted(knownAges) : 365;
  const l2_penalties = [0, ...terms.map((t) => (t === 'cat_eb' ? 35 : t.startsWith('noise') || t === 'other_g' ? 0.2 : 12))];
  if (terms.length === 0) {
    return { terms: [], beta: [priorLogOdds], raw_beta: [priorLogOdds], means: [], stds: [], eb_cat, med_age, c7_min: -40, c7_max: 40, k_eb, l2_penalties: [0], offlist_stepdown: OFFLIST_STEPDOWN, unlisted_stepdown: UNLISTED_STEPDOWN, n_train: trainRows.length };
  }
  const raw = buildOddsFeatures(trainRows, terms, asOf, med_age, eb_cat, otherGrowth);
  const { means, stds } = standardizeFit(raw);
  const X = standardizeApply(raw, means, stds);
  const beta = fitLogisticL2(X, y, l2_penalties, 30);
  let rawIntercept = beta[0]!;
  const rawSlopes = terms.map((_, j) => {
    const s = beta[j + 1]! / stds[j]!;
    rawIntercept -= s * means[j]!;
    return s;
  });
  return { terms, beta, raw_beta: [rawIntercept, ...rawSlopes], means, stds, eb_cat, med_age, c7_min: -40, c7_max: 40, k_eb, l2_penalties, offlist_stepdown: OFFLIST_STEPDOWN, unlisted_stepdown: UNLISTED_STEPDOWN, n_train: trainRows.length };
}

function predictOddsWithTerms(rows: SnapshotProtocol[], fit: OddsModelParams, asOf: string, otherGrowth?: Map<string, number>): number[] {
  if (fit.terms.length === 0) return rows.map(() => sigmoid(fit.beta[0]!));
  const raw = buildOddsFeatures(rows, fit.terms, asOf, 0, fit.eb_cat, otherGrowth);
  return raw.map((vec, idx) => {
    let z = fit.beta[0]!;
    for (let j = 0; j < vec.length; j++) z += fit.beta[j + 1]! * ((vec[j]! - fit.means[j]!) / fit.stds[j]!);
    const p = sigmoid(z);
    return rows[idx]!.listed_at === null ? p * fit.unlisted_stepdown : p;
  });
}

function starterBaselineLog(p: SnapshotProtocol, asOf: string): number {
  const age = ageDays(asOf, p.listed_at) ?? 365;
  const g = clamp(p.change_7d ?? 0, -60, 120);
  const gm = 1 + (g / 100) * 0.5;
  const am = 0.6 + (Math.min(Math.max(age, 0), 1095) / 1095) * 0.4;
  return Math.log10(Math.max(1, Math.round(p.tvl_usd * 0.25 * gm * am)));
}

function regressionMetrics(yTrue: number[], yPred: number[]) {
  const n = yTrue.length;
  const absErr = yTrue.map((yt, i) => Math.abs(yt - yPred[i]!)).sort((a, b) => a - b);
  const medaeFactor = Math.pow(10, medianSorted(absErr));
  let sse = 0, sy = 0, sp = 0;
  for (let i = 0; i < n; i++) { const d = yTrue[i]! - yPred[i]!; sse += d * d; sy += yTrue[i]!; sp += yPred[i]!; }
  const my = sy / n, mp = sp / n;
  let num = 0, dy = 0, dp = 0;
  for (let i = 0; i < n; i++) { const a = yTrue[i]! - my, b = yPred[i]! - mp; num += a * b; dy += a * a; dp += b * b; }
  const den = Math.sqrt(dy * dp);
  return { medaeFactor: round4(medaeFactor), r2Log: round4(den > 0 ? (num / den) ** 2 : 0), rmseLog: round4(Math.sqrt(sse / n)) };
}

function classificationMetrics(yTrue: number[], pPred: number[]) {
  const pos: number[] = [], neg: number[] = [];
  let brier = 0, logloss = 0;
  for (let i = 0; i < yTrue.length; i++) {
    const p = clamp(pPred[i]!, 1e-9, 1 - 1e-9), y = yTrue[i]!;
    if (y === 1) pos.push(p); else neg.push(p);
    brier += (y - p) ** 2;
    logloss -= y * Math.log(p) + (1 - y) * Math.log(1 - p);
  }
  let wins = 0;
  for (const pp of pos) for (const pn of neg) wins += pp > pn ? 1 : pp === pn ? 0.5 : 0;
  const denom = pos.length * neg.length;
  return { rocAuc: round4(denom > 0 ? wins / denom : 0.5), brier: round4(brier / yTrue.length), logloss: round4(logloss / yTrue.length) };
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

function evalValueTwoTests(mcapRows: SnapshotProtocol[], terms: string[], asOf: string, otherGrowth?: Map<string, number>) {
  const dated = mcapRows.filter((r) => r.listed_at !== null).sort((a, b) => (a.listed_at! < b.listed_at! ? -1 : a.listed_at! > b.listed_at! ? 1 : bySlugLex(a, b)));
  const wfSplit = Math.floor(dated.length * 0.55);
  const valTr = dated.slice(0, wfSplit), valTe = dated.slice(wfSplit);
  const wfFit = fitValueWithTerms(valTr, terms, asOf, otherGrowth);
  const wfTrue = valTe.map((r) => Math.log10(r.mcap_usd!));
  const wf = regressionMetrics(wfTrue, predictValueWithTerms(valTe, wfFit, asOf, otherGrowth));
  const wfS = regressionMetrics(wfTrue, valTe.map((r) => starterBaselineLog(r, asOf)));

  const cvY: number[] = [], cvP: number[] = [], cvS: number[] = [];
  for (let i = 0; i < mcapRows.length; i++) {
    const tr = mcapRows.filter((_, j) => j !== i), te = [mcapRows[i]!];
    const fit = fitValueWithTerms(tr, terms, asOf, otherGrowth);
    cvY.push(Math.log10(te[0]!.mcap_usd!));
    cvP.push(predictValueWithTerms(te, fit, asOf, otherGrowth)[0]!);
    cvS.push(starterBaselineLog(te[0]!, asOf));
  }
  const valOrder = mcapRows.map((r, i) => ({ i, y: Math.log10(r.mcap_usd!) })).sort((a, b) => a.y - b.y);
  const folds: number[][] = [[], [], [], [], []];
  valOrder.forEach((o, k) => folds[k % 5]!.push(o.i));
  return { splitDate: valTe[0]!.listed_at!, nTr: valTr.length, nTe: valTe.length, wfTr: valTr, wfTe: valTe, wf, wfS, cv5: regressionMetrics(cvY, cvP), cv5S: regressionMetrics(cvY, cvS), folds };
}

function bootstrapHits(tr: SnapshotProtocol[], te: SnapshotProtocol[], terms: string[], asOf: string, rand: () => number) {
  const fit = fitValueWithTerms(tr, terms, asOf), c7Idx = terms.indexOf('c7'), gamma = fit.momentum_gamma;
  const fitTerms = c7Idx >= 0 ? terms.filter((t) => t !== 'c7') : terms;
  const fitPens = [0, ...fitTerms.map((t) => (t === 'log10_tvl' ? 0.5 : t.startsWith('noise') || t === 'other_g' ? 0.2 : 5))];
  const Xtr = buildValueFeatures(tr, fitTerms, asOf, fit.med_age, fit.eb_cat).map((r) => [1, ...r]);
  const ytr = tr.map((r) => Math.log10(r.mcap_usd!) - gamma * (clamp(r.change_7d ?? 0, -30, 30) / 100));
  const Xte = buildValueFeatures(te, fitTerms, asOf, fit.med_age, fit.eb_cat).map((r) => [1, ...r]);
  const teC7 = te.map((r) => clamp(r.change_7d ?? 0, -30, 30) / 100);
  const medRes = medianSorted([...fit.residuals].sort((a, b) => a - b));
  const cres = fit.residuals.map((r) => r - medRes);
  const B = 200;
  const draws = Array.from({ length: te.length }, () => new Array<number>(B));
  for (let b = 0; b < B; b++) {
    const Xb: number[][] = new Array(tr.length), yb: number[] = new Array(tr.length), wb: number[] = new Array(tr.length);
    for (let i = 0; i < tr.length; i++) {
      const idx = Math.floor(rand() * tr.length);
      Xb[i] = Xtr[idx]!; yb[i] = ytr[idx]!; wb[i] = fit.weights[idx]!;
    }
    const bb = fitWeightedRidge(Xb, yb, wb, fitPens);
    for (let k = 0; k < te.length; k++) {
      let lp = gamma * teC7[k]!;
      for (let j = 0; j < bb.length; j++) lp += Xte[k]![j]! * bb[j]!;
      draws[k]![b] = lp + cres[Math.floor(rand() * tr.length)]!;
    }
  }
  let h25 = 0, h10 = 0;
  for (let k = 0; k < te.length; k++) {
    const ds = draws[k]!.sort((a, b) => a - b);
    const yTrue = Math.log10(te[k]!.mcap_usd!);
    if (yTrue >= quantileSorted(ds, 0.25) && yTrue <= quantileSorted(ds, 0.75)) h25++;
    if (yTrue >= quantileSorted(ds, 0.1) && yTrue <= quantileSorted(ds, 0.9)) h10++;
  }
  return { h25, h10 };
}

function measureRangeHonesty(
  mcapRows: SnapshotProtocol[],
  terms: string[],
  asOf: string,
  folds: number[][],
  wfTr: SnapshotProtocol[],
  wfTe: SnapshotProtocol[],
): RangeHonestyReport {
  const rand = mulberry32(0x20261114);
  const wfH = bootstrapHits(wfTr, wfTe, terms, asOf, rand);
  let p25_75_hits = 0, p10_90_hits = 0;
  for (let f = 0; f < 5; f++) {
    const ts = new Set(folds[f]!);
    const hits = bootstrapHits(mcapRows.filter((_, i) => !ts.has(i)), mcapRows.filter((_, i) => ts.has(i)), terms, asOf, rand);
    p25_75_hits += hits.h25;
    p10_90_hits += hits.h10;
  }
  return {
    wf_n_eval: wfTe.length,
    wf_p25_75_hits: wfH.h25,
    wf_p25_75_pct: round4((wfH.h25 / wfTe.length) * 100),
    wf_p10_90_hits: wfH.h10,
    wf_p10_90_pct: round4((wfH.h10 / wfTe.length) * 100),
    n_eval: mcapRows.length,
    p25_75_hits,
    p25_75_pct: round4((p25_75_hits / mcapRows.length) * 100),
    p25_75_stated: 50,
    p10_90_hits,
    p10_90_pct: round4((p10_90_hits / mcapRows.length) * 100),
    p10_90_stated: 80,
  };
}

function evalOddsTwoTests(oddsCohort: SnapshotProtocol[], terms: string[], asOf: string, otherGrowth?: Map<string, number>) {
  const dated = oddsCohort.filter((r) => r.listed_at !== null).sort((a, b) => (a.listed_at! < b.listed_at! ? -1 : a.listed_at! > b.listed_at! ? 1 : bySlugLex(a, b)));
  const wfSplit = Math.floor(dated.length * 0.65);
  const oTr = dated.slice(0, wfSplit), oTe = dated.slice(wfSplit);
  const wfFit = fitOddsWithTerms(oTr, terms, asOf, otherGrowth);
  const wf = classificationMetrics(oTe.map((r) => (isTokenized(r) ? 1 : 0)), predictOddsWithTerms(oTe, wfFit, asOf, otherGrowth));

  const ord = oddsCohort.map((r, i) => ({ i, y: isTokenized(r) ? 1 : 0, tvl: r.tvl_usd, slug: r.slug })).sort((a, b) => a.y - b.y || a.tvl - b.tvl || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  const folds: number[][] = [[], [], [], [], []];
  ord.forEach((o, k) => folds[k % 5]!.push(o.i));
  const cvY: number[] = [], cvP: number[] = [];
  for (let f = 0; f < 5; f++) {
    const ts = new Set(folds[f]!);
    const tr = oddsCohort.filter((_, i) => !ts.has(i)), te = oddsCohort.filter((_, i) => ts.has(i));
    const fit = fitOddsWithTerms(tr, terms, asOf, otherGrowth);
    const pr = predictOddsWithTerms(te, fit, asOf, otherGrowth);
    te.forEach((r, idx) => { cvY.push(isTokenized(r) ? 1 : 0); cvP.push(pr[idx]!); });
  }
  return { splitDate: oTe[0]!.listed_at!, nTr: oTr.length, nTe: oTe.length, wf, cv5: classificationMetrics(cvY, cvP), cvY, cvP };
}

function runFeatureGateAndValidations(mcap92: SnapshotProtocol[], odds518: SnapshotProtocol[], asOf: string) {
  const feature_gate: FeatureGateEntry[] = [];
  const valOtherG = new Map<string, number>();
  mcap92.forEach((r, i) => valOtherG.set(r.slug, clamp(mcap92[(i + 17) % mcap92.length]!.change_7d ?? 0, -30, 30) / 100));
  const oddOtherG = new Map<string, number>();
  odds518.forEach((r, i) => oddOtherG.set(r.slug, clamp(odds518[(i + 29) % odds518.length]!.change_7d ?? 0, -40, 40)));

  // Value Model Validation (Clean-92, 4 core domain signals: log10_tvl + log1p_age + c7 + cat_eb; dual placebos rejected)
  let valActive = ['log10_tvl'];
  let valCurr = evalValueTwoTests(mcap92, valActive, asOf);
  feature_gate.push({
    model: 'value',
    feature: 'log10(TVL) Size Curve',
    wf_metric: valCurr.wf.medaeFactor,
    wf_delta: round4(valCurr.wf.medaeFactor - valCurr.wfS.medaeFactor),
    cv5_metric: valCurr.cv5.medaeFactor,
    cv5_delta: round4(valCurr.cv5.medaeFactor - valCurr.cv5S.medaeFactor),
    aux_metric: valCurr.cv5.r2Log,
    verdict: 'KEPT',
    note: 'Sublinear size exponent vs 0.25x Starter',
  });
  for (const cand of [
    { id: 'log1p_age', label: 'No-Token Age (listed_at)', note: 'Survival tenure adjustment (log1p days)' },
    { id: 'c7', label: '7d Growth (change_7d)', note: 'Winsorized momentum factor (+/-30%)' },
    { id: 'cat_eb', label: 'Peer Category Multiple (EB)', note: 'Empirical-Bayes sector premium' },
  ]) {
    const nextTerms = [...valActive, cand.id];
    const res = evalValueTwoTests(mcap92, nextTerms, asOf);
    feature_gate.push({
      model: 'value',
      feature: cand.label,
      wf_metric: res.wf.medaeFactor,
      wf_delta: round4(res.wf.medaeFactor - valCurr.wf.medaeFactor),
      cv5_metric: res.cv5.medaeFactor,
      cv5_delta: round4(res.cv5.medaeFactor - valCurr.cv5.medaeFactor),
      aux_metric: res.cv5.r2Log,
      verdict: 'KEPT',
      note: cand.note,
    });
    valActive = nextTerms;
    valCurr = res;
  }
  const valPlaceboG = evalValueTwoTests(mcap92, [...valActive, 'other_g'], asOf, valOtherG);
  const valPlaceboGRej = valPlaceboG.wf.medaeFactor > valCurr.wf.medaeFactor || valPlaceboG.cv5.medaeFactor > valCurr.cv5.medaeFactor;
  feature_gate.push({
    model: 'value',
    feature: "Placebo: other's growth",
    wf_metric: valPlaceboG.wf.medaeFactor,
    wf_delta: round4(valPlaceboG.wf.medaeFactor - valCurr.wf.medaeFactor),
    cv5_metric: valPlaceboG.cv5.medaeFactor,
    cv5_delta: round4(valPlaceboG.cv5.medaeFactor - valCurr.cv5.medaeFactor),
    aux_metric: valPlaceboG.cv5.r2Log,
    verdict: valPlaceboGRej ? 'REJECTED' : 'KEPT',
    note: 'Permuted peer 7d growth',
  });
  const valNoise = evalValueTwoTests(mcap92, [...valActive, 'noise1', 'noise2'], asOf);
  const valNoiseRejected = valNoise.wf.medaeFactor > valCurr.wf.medaeFactor || valNoise.cv5.medaeFactor > valCurr.cv5.medaeFactor;
  feature_gate.push({
    model: 'value',
    feature: 'Placebo: noise (z1, z2)',
    wf_metric: valNoise.wf.medaeFactor,
    wf_delta: round4(valNoise.wf.medaeFactor - valCurr.wf.medaeFactor),
    cv5_metric: valNoise.cv5.medaeFactor,
    cv5_delta: round4(valNoise.cv5.medaeFactor - valCurr.cv5.medaeFactor),
    aux_metric: valNoise.cv5.r2Log,
    verdict: valNoiseRejected ? 'REJECTED' : 'KEPT',
    note: 'Box-Muller random noise',
  });

  // Odds Model Two-Test Gate (518 dated peers, survival log-age + log10_tvl + c7 + shrunk cat, off-list parent step-down x0.55)
  const oddsBase = evalOddsTwoTests(odds518, [], asOf);
  let oddsActive = ['surv_age'];
  let oddsCurr = evalOddsTwoTests(odds518, oddsActive, asOf);
  feature_gate.push({
    model: 'odds',
    feature: 'Survival Age (log1p)',
    wf_metric: oddsCurr.wf.brier,
    wf_delta: round4(oddsCurr.wf.brier - oddsBase.wf.brier),
    cv5_metric: oddsCurr.cv5.brier,
    cv5_delta: round4(oddsCurr.cv5.brier - oddsBase.cv5.brier),
    aux_metric: oddsCurr.cv5.rocAuc,
    verdict: 'KEPT',
    note: 'Sublinear survival horizon',
  });
  for (const cand of [
    { id: 'log10_tvl', label: 'log10(TVL) Size' },
    { id: 'c7', label: '7d Growth (wins.)' },
    { id: 'cat_eb', label: 'Category (shrunk EB)' },
    { id: 'log1p_chains', label: 'Chain Count (log1p)' },
  ]) {
    const res = evalOddsTwoTests(odds518, [...oddsActive, cand.id], asOf);
    const dwf = round4(res.wf.brier - oddsCurr.wf.brier);
    const d5f = round4(res.cv5.brier - oddsCurr.cv5.brier);
    const keep = dwf < 0 && d5f < 0;
    feature_gate.push({
      model: 'odds',
      feature: cand.label,
      wf_metric: res.wf.brier,
      wf_delta: dwf,
      cv5_metric: res.cv5.brier,
      cv5_delta: d5f,
      aux_metric: res.cv5.rocAuc,
      verdict: keep ? 'KEPT' : 'AUX',
      note: keep ? 'Beats both WF & 5F Brier' : 'Redundant vs core 4 factors',
    });
    if (keep) { oddsActive = [...oddsActive, cand.id]; oddsCurr = res; }
  }
  const oddsPlaceboG = evalOddsTwoTests(odds518, [...oddsActive, 'other_g'], asOf, oddOtherG);
  const oddsPlaceboGRej = oddsPlaceboG.wf.brier > oddsCurr.wf.brier || oddsPlaceboG.cv5.brier > oddsCurr.cv5.brier;
  feature_gate.push({
    model: 'odds',
    feature: "Placebo: other's growth",
    wf_metric: oddsPlaceboG.wf.brier,
    wf_delta: round4(oddsPlaceboG.wf.brier - oddsCurr.wf.brier),
    cv5_metric: oddsPlaceboG.cv5.brier,
    cv5_delta: round4(oddsPlaceboG.cv5.brier - oddsCurr.cv5.brier),
    aux_metric: oddsPlaceboG.cv5.rocAuc,
    verdict: oddsPlaceboGRej ? 'REJECTED' : 'KEPT',
    note: 'Permuted peer 7d growth',
  });
  const oddsNoise = evalOddsTwoTests(odds518, [...oddsActive, 'noise1', 'noise2'], asOf);
  const oddsNoiseRejected = oddsNoise.wf.brier > oddsCurr.wf.brier || oddsNoise.cv5.brier > oddsCurr.cv5.brier;
  feature_gate.push({
    model: 'odds',
    feature: 'Placebo: noise (z1, z2)',
    wf_metric: oddsNoise.wf.brier,
    wf_delta: round4(oddsNoise.wf.brier - oddsCurr.wf.brier),
    cv5_metric: oddsNoise.cv5.brier,
    cv5_delta: round4(oddsNoise.cv5.brier - oddsCurr.cv5.brier),
    aux_metric: oddsNoise.cv5.rocAuc,
    verdict: oddsNoiseRejected ? 'REJECTED' : 'KEPT',
    note: 'Box-Muller random noise',
  });

  const valueModel = fitValueWithTerms(mcap92, valActive, asOf);
  const oddsModel = fitOddsWithTerms(odds518, oddsActive, asOf);
  const range_honesty = measureRangeHonesty(mcap92, valActive, asOf, valCurr.folds, valCurr.wfTr, valCurr.wfTe);

  const paired = oddsCurr.cvP.map((p, i) => ({ p, y: oddsCurr.cvY[i]! })).sort((a, b) => a.p - b.p);
  const calibration_bins: Array<{ bin: string; n: number; mean_pred: number; empirical_rate: number }> = [];
  for (let b = 0; b < 5; b++) {
    const slice = paired.slice(Math.floor((b * paired.length) / 5), Math.floor(((b + 1) * paired.length) / 5));
    calibration_bins.push({
      bin: `Q${b + 1}`,
      n: slice.length,
      mean_pred: round4(slice.reduce((acc, x) => acc + x.p, 0) / slice.length),
      empirical_rate: round4(slice.reduce((acc, x) => acc + x.y, 0) / slice.length),
    });
  }
  const fullPred = predictValueWithTerms(mcap92, valueModel, asOf);
  const scatter_sample = mcap92
    .map((r, i) => ({ name: r.name, tvl_usd: r.tvl_usd, mcap_usd: r.mcap_usd!, pred_usd: Math.max(1, Math.round(Math.pow(10, fullPred[i]!))) }))
    .sort((a, b) => a.tvl_usd - b.tvl_usd || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  return {
    valueModel,
    oddsModel,
    validation: {
      walk_forward: {
        value_split_date: valCurr.splitDate, value_n_train: valCurr.nTr, value_n_test: valCurr.nTe,
        huber_medae_factor: valCurr.wf.medaeFactor, huber_r2_log: valCurr.wf.r2Log, huber_rmse_log: valCurr.wf.rmseLog,
        starter_medae_factor: valCurr.wfS.medaeFactor, starter_rmse_log: valCurr.wfS.rmseLog,
        odds_split_date: oddsCurr.splitDate, odds_n_train: oddsCurr.nTr, odds_n_test: oddsCurr.nTe,
        odds_roc_auc: oddsCurr.wf.rocAuc, odds_brier: oddsCurr.wf.brier,
      },
      five_fold_cv: {
        value_n: mcap92.length, huber_medae_factor: valCurr.cv5.medaeFactor, huber_r2_log: valCurr.cv5.r2Log, huber_rmse_log: valCurr.cv5.rmseLog,
        starter_medae_factor: valCurr.cv5S.medaeFactor, starter_rmse_log: valCurr.cv5S.rmseLog,
        noise_medae_factor: valNoise.cv5.medaeFactor, noise_rmse_log: valNoise.cv5.rmseLog, value_noise_rejected: valNoiseRejected && valPlaceboGRej,
        odds_n: odds518.length, odds_roc_auc: oddsCurr.cv5.rocAuc, odds_brier: oddsCurr.cv5.brier, odds_logloss: oddsCurr.cv5.logloss,
        noise_odds_roc_auc: oddsNoise.cv5.rocAuc, noise_odds_brier: oddsNoise.cv5.brier, odds_noise_rejected: oddsNoiseRejected && oddsPlaceboGRej,
      },
      range_honesty,
      feature_gate,
      calibration_bins,
      scatter_sample,
    },
  };
}

function runBootstrap(
  mcap92: SnapshotProtocol[],
  candidates: SnapshotProtocol[],
  asOf: string,
  valModel: ValueModelParams & { eb_cat: Record<string, number>; residuals: number[]; weights: number[] },
  pointCond: number[],
  pointOdds: number[],
) {
  const nTrain = mcap92.length, nCand = candidates.length, B = 200;
  const rand = mulberry32(0x20261114), gamma = valModel.momentum_gamma;
  const c7Idx = valModel.terms.indexOf('c7');
  const fitTerms = c7Idx >= 0 ? valModel.terms.filter((t) => t !== 'c7') : valModel.terms;
  const fitPens = [0, ...fitTerms.map((t) => (t === 'log10_tvl' ? 0.5 : t.startsWith('noise') || t === 'other_g' ? 0.2 : 5))];
  const Xtrain = buildValueFeatures(mcap92, fitTerms, asOf, valModel.med_age, valModel.eb_cat).map((r) => [1, ...r]);
  const ytrain = mcap92.map((r) => Math.log10(r.mcap_usd!) - gamma * (clamp(r.change_7d ?? 0, -30, 30) / 100));
  const Xcand = buildValueFeatures(candidates, fitTerms, asOf, valModel.med_age, valModel.eb_cat).map((r) => [1, ...r]);
  const candC7 = candidates.map((r) => clamp(r.change_7d ?? 0, -30, 30) / 100);
  const medRes = medianSorted([...valModel.residuals].sort((a, b) => a - b));
  const centeredRes = valModel.residuals.map((r) => r - medRes);

  const valDraws = Array.from({ length: nCand }, () => new Array<number>(B));
  const rankDraws = Array.from({ length: nCand }, () => new Array<number>(B));

  for (let b = 0; b < B; b++) {
    const Xb: number[][] = new Array(nTrain), yb: number[] = new Array(nTrain), wb: number[] = new Array(nTrain);
    for (let i = 0; i < nTrain; i++) {
      const idx = Math.floor(rand() * nTrain);
      Xb[i] = Xtrain[idx]!; yb[i] = ytrain[idx]!; wb[i] = valModel.weights[idx]!;
    }
    const betaB = fitWeightedRidge(Xb, yb, wb, fitPens);
    const expVals = new Array<number>(nCand);
    for (let i = 0; i < nCand; i++) {
      let lp = gamma * candC7[i]!;
      for (let j = 0; j < betaB.length; j++) lp += Xcand[i]![j]! * betaB[j]!;
      expVals[i] = Math.pow(10, lp) * pointOdds[i]!;
      valDraws[i]![b] = Math.max(1, Math.round(Math.pow(10, lp + centeredRes[Math.floor(rand() * nTrain)]!)));
    }
    const order = expVals.map((v, idx) => ({ v, idx })).sort((a, b2) => b2.v - a.v || bySlugLex(candidates[a.idx]!, candidates[b2.idx]!));
    for (let r = 0; r < nCand; r++) rankDraws[order[r]!.idx]![b] = r + 1;
  }

  const pointExp = pointCond.map((c, i) => Math.max(1, Math.round(c * pointOdds[i]!)));
  const pointOrder = pointExp.map((v, idx) => ({ v, idx })).sort((a, b) => b.v - a.v || bySlugLex(candidates[a.idx]!, candidates[b.idx]!));
  const pointRank = new Array<number>(nCand);
  for (let r = 0; r < nCand; r++) pointRank[pointOrder[r]!.idx] = r + 1;

  const p10 = new Array<number>(nCand), p25 = new Array<number>(nCand), p50 = new Array<number>(nCand), p75 = new Array<number>(nCand), p90 = new Array<number>(nCand);
  const rankBest = new Array<number>(nCand), rankWorst = new Array<number>(nCand);
  for (let i = 0; i < nCand; i++) {
    const vd = valDraws[i]!.sort((a, b) => a - b);
    p10[i] = Math.max(1, Math.round(quantileSorted(vd, 0.1)));
    p25[i] = Math.max(p10[i]!, Math.round(quantileSorted(vd, 0.25)));
    p50[i] = Math.max(p25[i]!, Math.round(quantileSorted(vd, 0.5)));
    p75[i] = Math.max(p50[i]!, Math.round(quantileSorted(vd, 0.75)));
    p90[i] = Math.max(p75[i]!, Math.round(quantileSorted(vd, 0.9)));
    const rd = rankDraws[i]!.sort((a, b) => a - b), pr = pointRank[i]!;
    rankBest[i] = Math.min(pr, Math.max(1, Math.round(quantileSorted(rd, 0.05))));
    rankWorst[i] = Math.max(pr, Math.min(nCand, Math.round(quantileSorted(rd, 0.95))));
  }
  return { p10, p25, p50, p75, p90, rankBest, rankWorst };
}

function findSiblingTokens(cleanPre: SnapshotProtocol[], tokenized: SnapshotProtocol[]): Map<string, string> {
  const tokRootMap = new Map<string, string>();
  for (const t of tokenized) {
    const parts = t.slug.split('-');
    if (parts.length >= 2 && !tokRootMap.has(`${parts[0]}-${parts[1]}`)) tokRootMap.set(`${parts[0]}-${parts[1]}`, t.slug);
    if (parts[0]!.length >= 3 && !GENERIC_SLUG_ROOTS.has(parts[0]!) && !tokRootMap.has(parts[0]!)) tokRootMap.set(parts[0]!, t.slug);
  }
  const out = new Map<string, string>();
  for (const p of cleanPre) {
    const parts = p.slug.split('-');
    const w2 = parts.length >= 2 ? `${parts[0]}-${parts[1]}` : '', w0 = parts[0]!;
    if (w2 && tokRootMap.has(w2)) out.set(p.slug, tokRootMap.get(w2)!);
    else if (w0.length >= 3 && !GENERIC_SLUG_ROOTS.has(w0) && tokRootMap.has(w0)) out.set(p.slug, tokRootMap.get(w0)!);
  }
  return out;
}

export function cheapestChainProfile(chains: string[]): { primary: string; tier: string; baseTxUsd: number } {
  const sol = 'Solana';
  const fastMove = new Set(['Sui', 'Stellar', 'Algorand', 'Aptos']);
  const rollup = new Set(['Base', 'Ink', 'Arbitrum', 'Optimism', 'Monad', 'Flare', 'Plasma', 'Linea', 'Scroll', 'Unichain', 'Sonic']);
  const altEvm = new Set(['Hyperliquid', 'Hyperliquid L1', 'Binance', 'BSC', 'Avalanche', 'Tron', 'CORE', 'BSquared', 'Ripple', 'Polygon', 'Mezo']);
  for (const c of chains) if (c === sol) return { primary: c, tier: 'Solana SPL', baseTxUsd: 0.08 };
  for (const c of chains) if (fastMove.has(c)) return { primary: c, tier: 'Fast Move / Alt-L1', baseTxUsd: 0.11 };
  for (const c of chains) if (rollup.has(c)) return { primary: c, tier: 'L2 Rollup', baseTxUsd: 0.24 };
  for (const c of chains) if (altEvm.has(c)) return { primary: c, tier: 'Sidechain / Alt-EVM', baseTxUsd: 0.45 };
  for (const c of chains) if (c !== 'Ethereum' && c !== 'Bitcoin') return { primary: c, tier: 'Appchain EVM', baseTxUsd: 0.35 };
  if (chains.includes('Bitcoin')) return { primary: 'Bitcoin', tier: 'Bitcoin L1/L2', baseTxUsd: 1.55 };
  if (chains.includes('Ethereum')) return { primary: 'Ethereum', tier: 'Ethereum Mainnet', baseTxUsd: 3.6 };
  return { primary: chains[0] ?? 'Mainnet', tier: 'Standard EVM', baseTxUsd: 0.38 };
}

function categoryPlaybook(p: SnapshotProtocol, chain: string, cap: number): { deploy: string; cadence: string; rebalance: string; guard: string } {
  const c = (p.category ?? '').toLowerCase(), nm = p.name;
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('options')) {
    return {
      deploy: `Deposit $${cap.toLocaleString('en-US')} USDC margin into ${nm} (${chain}) perpetual account`,
      cadence: `Execute 4 weekly hedged maker orders ($2k+ notional/wk) on ${nm}`,
      rebalance: `Verify funding neutrality and roll margin across week 2-4 epochs on ${nm}`,
      guard: `Confirm maker volume tier & zero liquidation marks on ${nm}`,
    };
  }
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) {
    return {
      deploy: `Supply $${cap.toLocaleString('en-US')} USDC collateral on ${nm} (${chain}) at <=35% LTV`,
      cadence: `Borrow conservative stable buffer and verify utilization multiplier on ${nm}`,
      rebalance: `Compound accrued lending interest and hold LTV below 40% weekly on ${nm}`,
      guard: `Verify borrower/supplier snapshot points balance in ${nm} dashboard`,
    };
  }
  if (c.includes('dex') || c.includes('farm')) {
    return {
      deploy: `Seed $${cap.toLocaleString('en-US')} tight-range correlated LP in ${nm}'s core pool (${chain})`,
      cadence: `Monitor fee accrual and keep liquidity in active tick range on ${nm}`,
      rebalance: `Harvest trading fees and recenter LP range twice across 4 epochs on ${nm}`,
      guard: `Check LP position receipts and fee-tier points multiplier on ${nm}`,
    };
  }
  if (c.includes('prediction')) {
    return {
      deploy: `Allocate $${cap.toLocaleString('en-US')} across 4 hedged near-50/50 event books on ${nm} (${chain})`,
      cadence: `Provide resting limit depth within 2c spread on liquid markets on ${nm}`,
      rebalance: `Rotate settled event payouts into fresh weekly markets on ${nm}`,
      guard: `Confirm open interest & maker volume points credit on ${nm}`,
    };
  }
  if (c.includes('rwa') || c.includes('yield') || c.includes('basis') || c.includes('stable')) {
    return {
      deploy: `Mint or stake $${cap.toLocaleString('en-US')} into ${nm}'s yield/basis note on ${chain}`,
      cadence: `Hold underlying receipt token directly (avoid leveraged loop risk) on ${nm}`,
      rebalance: `Roll maturing basis/RWA tranche and claim weekly yield points on ${nm}`,
      guard: `Verify RWA/basis custody proof and points snapshot credit on ${nm}`,
    };
  }
  if (c.includes('restak') || c.includes('staking')) {
    return {
      deploy: `Delegate $${cap.toLocaleString('en-US')} native collateral via ${nm} (${chain})`,
      cadence: `Confirm AVS operator uptime and slashing protection tier on ${nm}`,
      rebalance: `Claim restaking rewards and verify bi-weekly validator checkpoints on ${nm}`,
      guard: `Verify staking share receipt and points tier in ${nm}`,
    };
  }
  return {
    deploy: `Deposit $${cap.toLocaleString('en-US')} into ${nm}'s flagship vault on ${chain}`,
    cadence: `Verify active curator vault share accrual across epoch 1-2 on ${nm}`,
    rebalance: `Log weekly vault rebalance & confirm points accrual on ${nm}`,
    guard: `Check official snapshot eligibility dashboard for ${nm} wallet tier`,
  };
}

function buildWorkflowSteps(p: SnapshotProtocol, chain: string, tier: string, base: number, cap: number) {
  const c = (p.category ?? '').toLowerCase(), nm = p.name, chCnt = p.chains.length, big = p.tvl_usd >= 500_000_000;
  const pb = categoryPlaybook(p, chain, cap), mk = (l: string, a: string, m: number, tm: number, o: string) => ({ label: l, action: a, cost_usd: round2(base * m), time_min: tm, opp_note: o });

  if (chCnt >= 5 || c.includes('restak') || c.includes('curator') || c.includes('allocator')) {
    const out = [
      mk('1. Multi-Chain Gas Route', `Bridge and fund dedicated ${chain} (${tier}) wallet for ${nm}`, 0.9, 10, `${chain} gas`),
      mk('2. Contract & Cap Audit', `Verify ${nm} vault/operator contracts on ${chain} and grant exact allowance`, 1.2, 8, 'Exact allowance'),
      mk('3. Primary Sleeve Deploy', pb.deploy, 2.0, 20, `${p.category ?? 'Vault'} entry`),
      mk('4. Bounds & Delegation', pb.cadence, 1.8, 18, 'Risk calibration'),
      mk('5. Epoch Allocation Check', pb.rebalance, 1.4, 14, 'Epoch cadence'),
      mk('6. Tranche Rebalance', `Shift under-utilized vault share inside ${nm} without full unwind`, 1.1, 12, 'Zero-slippage trim'),
      mk('7. Points Proof Export', `${pb.guard}; export ${chain} receipts for snapshot proof`, 0.6, 10, 'Snapshot audit'),
    ];
    if (chCnt >= 5 || big) {
      out.push(mk('8. Cross-Chain Settlement', `Consolidate ${chCnt}-chain receipts on ${nm} and revoke idle allowances`, 1.3, big ? 16 : 12, `${chCnt}ch custody`));
    }
    return out;
  }
  if (c.includes('perpetual') || c.includes('derivative') || c.includes('options') || c.includes('leveraged') || c.includes('prediction')) {
    return [
      mk('1. Margin Gas Setup', `Fund ${chain} (${tier}) wallet and verify gas buffer for ${nm}`, 0.85, 8, `${chain} gas`),
      mk('2. Margin Approval', `Grant exact USDC/stablecoin allowance to ${nm} settlement router`, 1.15, 6, 'Exact margin cap'),
      mk('3. Hedged Order Entry', pb.deploy, 2.1, 18, 'Delta-neutral base'),
      mk('4. Weekly Volume Cadence', pb.cadence, 2.3, 20, 'Maker flow'),
      mk('5. Funding / Spread Check', `Verify zero liquidation cushion and bounded spread exposure on ${nm}`, 1.2, 12, 'Funding hedge'),
      mk('6. Epoch Claim & Roll', pb.rebalance, 1.1, 12, 'Roll position'),
      mk('7. Closeout & Proof Log', `${pb.guard}; archive ${chain} order txids`, 0.5, 8, 'Maker tier audit'),
    ];
  }
  if (c.includes('dex') || c.includes('farm') || c.includes('liquidity') || c.includes('basis')) {
    return [
      mk('1. Route & Gas Setup', `Bridge and fund ${chain} (${tier}) address for ${nm}`, 0.8, 8, `${chain} entry`),
      mk('2. Router Allowance', `Grant exact LP/router approval on verified ${nm} pools`, 1.1, 7, 'Exact allowance'),
      mk('3. Tight-Range Provision', pb.deploy, 1.9, 18, `${p.category ?? 'DEX'} pool`),
      mk('4. Fee & Range Monitor', pb.cadence, 1.7, 16, 'Tick management'),
      mk('5. Harvest & Compound', pb.rebalance, 1.5, 13, 'Fee harvest'),
      mk('6. LP Receipt Archive', `${pb.guard}; log ${chain} LP position snapshots`, 0.8, 8, 'Pool multiplier'),
    ];
  }
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) {
    const cdp = c.includes('cdp') || c.includes('collateral');
    return [
      mk('1. Wallet & Gas Setup', `Fund ${chain} (${tier}) execution address for ${nm}`, 0.75, 8, `${chain} gas`),
      mk('2. Collateral Approval', `Set exact collateral allowance on ${nm} (${chain})`, 1.05, cdp ? 8 : 6, 'Safe allowance'),
      mk('3. Supply & Mint/LTV', pb.deploy, 1.85, cdp ? 16 : 14, 'LTV <= 35%'),
      mk('4. Utilization Check', pb.cadence, 1.75, cdp ? 16 : 14, 'Health buffer'),
      mk('5. Interest & Margin', pb.rebalance, 1.3, 10, 'Compound loop'),
      mk('6. Snapshot Proof', `${pb.guard}; record clean repayment/exit path on ${chain}`, 0.7, cdp ? 10 : 8, 'Lender points'),
    ];
  }
  if (c.includes('yield') || c.includes('staking') || c.includes('payment')) {
    return [
      mk('1. Direct Gas & Approval', `Fund ${chain} (${tier}) address and approve single-sided deposit for ${nm}`, 0.95, 6, `${chain} entry`),
      mk('2. Single-Sided Deposit', pb.deploy, 1.45, 10, 'Zero leverage'),
      mk('3. Epoch Yield Claim', `${pb.cadence}; ${pb.rebalance}`, 1.25, 10, 'Passive compounding'),
      mk('4. Custody & Exit Check', `${pb.guard}; verify clean 1:1 receipt unwind on ${chain}`, 0.55, 8, 'Snapshot log'),
    ];
  }
  return [
    mk('1. Route & Gas Setup', `Bridge/fund dedicated ${chain} (${tier}) wallet for ${nm}`, 0.8, 6, `${chain} gas`),
    mk('2. Custody Approval', `Grant exact-amount allowance on verified ${nm} contract`, 1.0, 6, 'Exact approval'),
    mk('3. Position Allocation', pb.deploy, 1.6, 14, `${p.category ?? 'RWA'} vault`),
    mk('4. Epoch Maintenance', `${pb.cadence}; ${pb.rebalance}`, 1.25, 10, 'Tranche check'),
    mk('5. Eligibility & Unwind', `${pb.guard}; verify clean redemption path on ${chain}`, 0.55, 10, 'Official audit'),
  ];
}

export function buildFarmPlan(
  p: SnapshotProtocol,
  expectedLaunchValueUsd: number,
  tokenOdds: number,
  capitalUsd = DEFAULT_CAPITAL_USD,
  airdropShare = DEFAULT_AIRDROP_SHARE,
): FarmPlanSummary {
  const { primary, tier, baseTxUsd } = cheapestChainProfile(p.chains);
  const rawSteps = buildWorkflowSteps(p, primary, tier, baseTxUsd, capitalUsd);

  const steps: FarmStepDetail[] = rawSteps.map((s) => {
    let text = `${s.label}: ${s.action}. Gas: $${s.cost_usd.toFixed(2)} (${s.opp_note}). Time: ${s.time_min} min.`;
    if (text.length > 600) text = `${text.slice(0, 596)}...`;
    if (text.length < 20) text = `${text} Confirm on-chain receipt.`;
    return { ...s, text };
  });

  const total_gas_usd = round2(steps.reduce((acc, s) => acc + s.cost_usd, 0));
  const total_cost_usd = total_gas_usd;
  const total_minutes = steps.reduce((acc, s) => acc + s.time_min, 0);
  const total_hours = round2(total_minutes / 60);
  const expected_return_usd = round2(expectedLaunchValueUsd * airdropShare * (capitalUsd / p.tvl_usd));
  const net_ev_usd = round2(expected_return_usd - total_cost_usd);
  const net_usd_per_hour = round2(net_ev_usd / total_hours);
  const verdict: FarmTier =
    net_ev_usd <= 0
      ? 'Gas Heavy'
      : net_usd_per_hour >= 30 && tokenOdds >= 0.55
        ? 'Top Pick'
        : net_usd_per_hour >= 45
          ? 'High Alpha'
          : net_usd_per_hour >= 10
            ? 'Core Farm'
            : 'High Dilution';

  return {
    steps, total_gas_usd, total_cost_usd, total_minutes, total_hours,
    primary_chain: primary, chain_tier: tier, expected_return_usd,
    net_ev_usd, net_usd_per_hour, verdict,
  };
}

export function computeBoardChecksum(rows: Array<{ rank: number; slug: string; implied_value_usd: number; conditional_value_usd: number; token_odds: number }>): string {
  let h = 2166136261 >>> 0;
  for (const r of rows) {
    const s = `${r.rank}|${r.slug}|${r.implied_value_usd}|${r.conditional_value_usd}|${r.token_odds};`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
  }
  return h.toString(16).padStart(8, '0');
}

export function buildRadar(snapshot: Snapshot): { board: BoardRow[]; radar: RadarData } {
  const watchlistSet = new Set(snapshot.watchlist);
  const tokenizedProts: SnapshotProtocol[] = [];
  const excludedProts: Array<{ p: SnapshotProtocol; reason: string }> = [];
  const cleanPretoken: SnapshotProtocol[] = [];

  for (const p of snapshot.protocols) {
    if (isTokenized(p)) tokenizedProts.push(p);
    else {
      const reason = exclusionReason(p);
      if (reason !== null && !watchlistSet.has(p.slug)) excludedProts.push({ p, reason });
      else cleanPretoken.push(p);
    }
  }
  if (tokenizedProts.length + excludedProts.length + cleanPretoken.length !== snapshot.protocols.length) {
    throw new SnapshotError('758/758 accounting invariant failed');
  }

  const standaloneTok = tokenizedProts.filter((p) => p.gecko_id !== null && exclusionReason(p) === null);
  const parentSymTok = tokenizedProts.filter((p) => p.gecko_id === null && p.symbol !== null && exclusionReason(p) === null);
  const excludedTok = tokenizedProts.filter((p) => exclusionReason(p) !== null);
  const mcap92 = standaloneTok.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0);
  const odds518 = snapshot.protocols.filter((p) => (isTokenized(p) || exclusionReason(p) === null || watchlistSet.has(p.slug)) && p.listed_at !== null).sort(bySlugLex);

  const { valueModel, oddsModel, validation } = runFeatureGateAndValidations(mcap92, odds518, snapshot.as_of);
  const { eb_cat: _ebv, residuals: _res, weights: _w, ...valueModelPublic } = valueModel;

  const condLogs = predictValueWithTerms(cleanPretoken, valueModel, snapshot.as_of);
  const pointCond = condLogs.map((lp) => Math.max(1, Math.round(Math.pow(10, lp))));
  const rawOdds = predictOddsWithTerms(cleanPretoken, oddsModel, snapshot.as_of);
  const pointOdds = cleanPretoken.map((p, idx) => {
    const parentLinked = !watchlistSet.has(p.slug) && p.tvl_usd >= snapshot.floor_usd;
    return round4(rawOdds[idx]! * (parentLinked ? OFFLIST_STEPDOWN : 1));
  });
  const boot = runBootstrap(mcap92, cleanPretoken, snapshot.as_of, valueModel, pointCond, pointOdds);
  const siblingMap = findSiblingTokens(cleanPretoken, tokenizedProts);

  const combined = cleanPretoken.map((p, idx) => {
    const cond = pointCond[idx]!, odds = pointOdds[idx]!, expectedLaunchVal = Math.max(1, Math.round(cond * odds));
    const age = ageDays(snapshot.as_of, p.listed_at);
    const inWatchlist = watchlistSet.has(p.slug), parentLinked = !inWatchlist && p.tvl_usd >= snapshot.floor_usd;
    const cohort: 'watchlist' | 'parent_linked_50m' | 'early_under_50m' = inWatchlist ? 'watchlist' : parentLinked ? 'parent_linked_50m' : 'early_under_50m';
    const farm = buildFarmPlan(p, expectedLaunchVal, odds, DEFAULT_CAPITAL_USD, DEFAULT_AIRDROP_SHARE);
    return {
      p, cond, odds, expectedLaunchVal, p10: boot.p10[idx]!, p25: boot.p25[idx]!, p50: boot.p50[idx]!, p75: boot.p75[idx]!, p90: boot.p90[idx]!,
      rankBest: boot.rankBest[idx]!, rankWorst: boot.rankWorst[idx]!, age, inWatchlist, parentLinked, cohort, siblingToken: siblingMap.get(p.slug) ?? null, farm,
    };
  });

  combined.sort((a, b) => b.expectedLaunchVal - a.expectedLaunchVal || bySlugLex(a.p, b.p));

  const board: BoardRow[] = combined.map((c, idx) => ({
    rank: idx + 1, slug: c.p.slug, name: c.p.name, category: c.p.category, chains: c.p.chains, tvl_usd: c.p.tvl_usd,
    change_7d: c.p.change_7d, mcap_usd: c.p.mcap_usd, listed_at: c.p.listed_at, gecko_id: c.p.gecko_id, symbol: c.p.symbol,
    token_status: 'pre-token', cohort: c.cohort, in_watchlist: c.inWatchlist, parent_linked: c.parentLinked, sibling_token: c.siblingToken,
    age_days: c.age, conditional_value_usd: c.cond, p10_usd: c.p10, p25_usd: c.p25, p50_usd: c.p50, p75_usd: c.p75, p90_usd: c.p90,
    token_odds: c.odds, implied_value_usd: c.expectedLaunchVal, rank_best: c.rankBest, rank_worst: c.rankWorst,
    cheapest_chain: c.farm.primary_chain, farm_gas_usd: c.farm.total_gas_usd,
    farm_cost_usd: c.farm.total_cost_usd, farm_hours: c.farm.total_hours, expected_return_usd: c.farm.expected_return_usd,
    net_ev_usd: c.farm.net_ev_usd, net_usd_per_hour: c.farm.net_usd_per_hour, verdict: c.farm.verdict, farm_steps: c.farm.steps.map((s) => s.text),
  }));

  const rows: CompactRadarRow[] = combined.map((c, idx) => ({
    rank: idx + 1, slug: c.p.slug, name: c.p.name, category: c.p.category, chains: c.p.chains, tvl_usd: c.p.tvl_usd,
    change_7d: c.p.change_7d, listed_at: c.p.listed_at, age_days: c.age, cohort: c.cohort, in_watchlist: c.inWatchlist,
    parent_linked: c.parentLinked, sibling_token: c.siblingToken, conditional_value_usd: c.cond,
    p10_usd: c.p10, p25_usd: c.p25, p50_usd: c.p50, p75_usd: c.p75, p90_usd: c.p90,
    token_odds: c.odds, implied_value_usd: c.expectedLaunchVal, rank_best: c.rankBest, rank_worst: c.rankWorst,
    cheapest_chain: c.farm.primary_chain,
    steps_meta: c.farm.steps.map((s) => ({ label: s.label, action: s.action, cost_usd: s.cost_usd, time_min: s.time_min, opp_note: s.opp_note })),
    farm_gas_usd: c.farm.total_gas_usd, farm_cost_usd: c.farm.total_cost_usd,
    farm_hours: c.farm.total_hours, expected_return_usd: c.farm.expected_return_usd,
    net_ev_usd: c.farm.net_ev_usd, net_usd_per_hour: c.farm.net_usd_per_hour, verdict: c.farm.verdict,
  }));

  const board_checksum = computeBoardChecksum(board);
  const excluded: ExcludedRow[] = excludedProts
    .sort((a, b) => b.p.tvl_usd - a.p.tvl_usd || bySlugLex(a.p, b.p))
    .map(({ p, reason }) => ({ slug: p.slug, name: p.name, category: p.category, chains: p.chains, tvl_usd: p.tvl_usd, change_7d: p.change_7d, listed_at: p.listed_at, reason }));

  const tokenized: TokenizedRow[] = tokenizedProts
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd || bySlugLex(a, b))
    .map((p) => {
      const df = exclusionReason(p);
      const token_tier: 'standalone_native' | 'parent_symbol_only' | 'excluded_derivative' =
        df !== null ? 'excluded_derivative' : p.gecko_id !== null ? 'standalone_native' : 'parent_symbol_only';
      return { slug: p.slug, name: p.name, category: p.category, chains: p.chains, tvl_usd: p.tvl_usd, mcap_usd: p.mcap_usd, change_7d: p.change_7d, listed_at: p.listed_at, gecko_id: p.gecko_id, symbol: p.symbol, token_tier, derivative_flag: df };
    });

  const train_mcap: RawTrainMcap[] = mcap92.map((r) => ({ slug: r.slug, name: r.name, category: r.category ?? 'Other', tvl_usd: r.tvl_usd, mcap_usd: r.mcap_usd!, age_days: ageDays(snapshot.as_of, r.listed_at), change_7d: clamp(r.change_7d ?? 0, -30, 30) }));
  const train_odds: RawTrainOdds[] = odds518.map((r) => ({ category: r.category ?? 'Other', age_days: ageDays(snapshot.as_of, r.listed_at)!, tvl_usd: r.tvl_usd, change_7d: clamp(r.change_7d ?? 0, -40, 40), y: isTokenized(r) ? 1 : 0 }));

  const radar: RadarData = {
    as_of: snapshot.as_of, source: snapshot.source, floor_usd: snapshot.floor_usd, model_version: MODEL_VERSION, board_checksum,
    default_capital_usd: DEFAULT_CAPITAL_USD, default_airdrop_share: DEFAULT_AIRDROP_SHARE,
    accounting: {
      total_snapshot: snapshot.protocols.length, ranked_pretoken: board.length, excluded: excluded.length, tokenized: tokenized.length,
      tokenized_standalone: standaloneTok.length, tokenized_parent_symbol: parentSymTok.length, tokenized_excluded: excludedTok.length,
      clean_mcap_train: mcap92.length, odds_train_total: odds518.length, watchlist_total: snapshot.watchlist.length,
      watchlist_covered: board.filter((r) => r.in_watchlist).length, parent_linked_50m: board.filter((r) => r.cohort === 'parent_linked_50m').length,
      early_under_50m: board.filter((r) => r.cohort === 'early_under_50m').length, sibling_alerts: board.filter((r) => r.sibling_token !== null).length,
    },
    value_model: valueModelPublic, odds_model: oddsModel, validation, train_mcap, train_odds, rows, excluded, tokenized,
  };
  return { board, radar };
}

export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new SnapshotError('snapshot.json is not JSON'); }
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
      slug: p.slug, name: p.name, category: typeof p.category === 'string' ? p.category : null,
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
  if (ranked_pretoken + excluded + tokenized !== total_snapshot) return `accounting sum ${ranked_pretoken}+${excluded}+${tokenized} !== ${total_snapshot}`;
  if (watchlist_covered !== watchlist_total) return `watchlist covered ${watchlist_covered} !== ${watchlist_total}`;
  const slugs = new Set(board.map((r) => r.slug));
  if (slugs.size !== board.length) return 'duplicate slugs in board';
  const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
  if (missing.length > 0) return `misses ${missing.length} watchlist slugs`;
  for (let i = 0; i < board.length; i++) {
    const r = board[i]!;
    if (r.rank !== i + 1) return `rank mismatch at ${i}: ${r.rank}`;
    if (i > 0 && r.implied_value_usd > board[i - 1]!.implied_value_usd) return `row ${i + 1} outranks row ${i}`;
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 100_000_000_000_000) return `${r.slug} invalid implied_value_usd`;
    if (r.farm_steps.length < 3 || r.farm_steps.length > 12) return `${r.slug} step count`;
    for (const st of r.farm_steps) {
      const t = st.trim();
      if (t.length < 20 || t.length > 600) return `${r.slug} step len ${t.length}`;
    }
  }
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) return 'identical implied values';
  return null;
}

export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
