// Browser-side Token Radar v3 formula engine & integrity verifier.
// Executes the exact Huber IRLS log-mcap regression, L2 logistic token-odds equation,
// and costed pro-rata farm EV calculation live on window.RADAR.
(function (global) {
  'use strict';

  var DAY_MS = 86400000;

  function clamp(x, lo, hi) {
    return Math.max(lo, Math.min(hi, x));
  }

  function round2(x) {
    return Math.round(x * 100) / 100;
  }

  function round4(x) {
    return Math.round(x * 1e4) / 1e4;
  }

  function sigmoid(z) {
    if (z >= 0) return 1 / (1 + Math.exp(-z));
    var ez = Math.exp(z);
    return ez / (1 + ez);
  }

  function ageDays(asOf, listedAt) {
    if (!listedAt) return null;
    var a = Date.parse(asOf + 'T00:00:00Z');
    var b = Date.parse(listedAt + 'T00:00:00Z');
    if (!isFinite(a) || !isFinite(b)) return null;
    return Math.max(0, Math.floor((a - b) / DAY_MS));
  }

  function valueFeatureContributions(row, asOf, vm, overrides) {
    var tvl = overrides && overrides.tvl_usd !== undefined ? overrides.tvl_usd : row.tvl_usd;
    var c7raw = overrides && overrides.change_7d !== undefined ? overrides.change_7d : row.change_7d;
    var age = row.age_days !== null && row.age_days !== undefined ? row.age_days : ageDays(asOf, row.listed_at);
    var aUse = age === null ? vm.med_age : age;
    var cat = row.category || 'Other';
    var eb = vm.eb_cat[cat] !== undefined ? vm.eb_cat[cat] : 0;
    var raw = [
      Math.log(Math.max(1, tvl)),
      Math.log1p((row.chains || []).length),
      Math.log1p(aUse),
      clamp(c7raw === null || c7raw === undefined ? 0 : c7raw, vm.c7_min, vm.c7_max),
      eb
    ];
    var names = ['log(TVL)', 'log1p(Chains)', 'log1p(Age)', '7d Growth (wins.)', 'Category EB Effect'];
    var lp = vm.beta[0];
    var parts = [];
    for (var j = 0; j < raw.length; j++) {
      var z = (raw[j] - vm.means[j]) / vm.stds[j];
      var contrib = vm.beta[j + 1] * z;
      lp += contrib;
      parts.push({ name: names[j], raw: raw[j], z: z, weight: vm.beta[j + 1], contrib: contrib });
    }
    return { logPred: lp, implied: Math.max(1, Math.round(Math.exp(lp))), parts: parts };
  }

  function predictImplied(row, asOf, vm, overrides) {
    var out = valueFeatureContributions(row, asOf, vm, overrides);
    var scale = row.implied_value_usd > 0 ? out.implied / row.implied_value_usd : 1;
    var p10 = Math.max(1, Math.round(row.p10_usd * scale));
    var p50 = Math.max(1, Math.round(row.p50_usd * scale));
    var p90 = Math.max(p50, Math.round(row.p90_usd * scale));
    return {
      implied_value_usd: out.implied,
      p10_usd: p10,
      p50_usd: p50,
      p90_usd: p90,
      logPred: out.logPred,
      parts: out.parts
    };
  }

  function predictTokenOdds(row, asOf, om, overrides) {
    var tvl = overrides && overrides.tvl_usd !== undefined ? overrides.tvl_usd : row.tvl_usd;
    var c7raw = overrides && overrides.change_7d !== undefined ? overrides.change_7d : row.change_7d;
    var age = row.age_days !== null && row.age_days !== undefined ? row.age_days : ageDays(asOf, row.listed_at);
    var aUse = age === null ? om.med_age : age;
    var cat = row.category || 'Other';
    var eb = om.eb_cat[cat] !== undefined ? om.eb_cat[cat] : 0;
    var raw = [
      Math.log(Math.max(1, tvl)),
      Math.log1p((row.chains || []).length),
      Math.log1p(aUse),
      clamp(c7raw === null || c7raw === undefined ? 0 : c7raw, om.c7_min, om.c7_max),
      row.listed_at === null ? 1 : 0,
      eb
    ];
    var zSum = om.beta[0];
    for (var j = 0; j < raw.length; j++) {
      zSum += om.beta[j + 1] * ((raw[j] - om.means[j]) / om.stds[j]);
    }
    return round4(sigmoid(zSum));
  }

  function computeFarmEcon(row, impliedUsd, tokenOdds, tvlUsd, capitalUsd, airdropShare) {
    var steps = row.steps_meta || [];
    var totalCost = round2(steps.reduce(function (s, x) { return s + x.cost_usd; }, 0));
    var totalMin = steps.reduce(function (s, x) { return s + x.time_min; }, 0);
    var totalHours = round2(totalMin / 60);
    var expected = round2(impliedUsd * airdropShare * (capitalUsd / Math.max(1, tvlUsd)) * tokenOdds);
    var netEv = round2(expected - totalCost);
    var netPerHr = round2(netEv / Math.max(0.01, totalHours));
    var verdict = netPerHr >= 25 && netEv > 0 ? 'STRONG FARM' : (netPerHr >= 5 && netEv > 0 ? 'SELECTIVE' : 'LOW EV');
    return {
      total_cost_usd: totalCost,
      total_minutes: totalMin,
      total_hours: totalHours,
      expected_return_usd: expected,
      net_ev_usd: netEv,
      net_usd_per_hour: netPerHr,
      verdict: verdict
    };
  }

  function verifyIntegrity(data) {
    var maxPctDrift = 0;
    var maxUsdDrift = 0;
    var checked = 0;
    var stepSumMismatches = 0;
    for (var i = 0; i < data.rows.length; i++) {
      var r = data.rows[i];
      var pred = predictImplied(r, data.as_of, data.value_model);
      var diffUsd = Math.abs(pred.implied_value_usd - r.implied_value_usd);
      var diffPct = r.implied_value_usd > 0 ? (diffUsd / r.implied_value_usd) * 100 : 0;
      if (diffUsd > maxUsdDrift) maxUsdDrift = diffUsd;
      if (diffPct > maxPctDrift) maxPctDrift = diffPct;
      var econ = computeFarmEcon(r, r.implied_value_usd, r.token_odds, r.tvl_usd, data.default_capital_usd, data.default_airdrop_share);
      if (Math.abs(econ.total_cost_usd - r.farm_cost_usd) > 0.01 || Math.abs(econ.total_hours - r.farm_hours) > 0.01) {
        stepSumMismatches++;
      }
      checked++;
    }
    var acc = data.accounting;
    var sumOk = acc.ranked_pretoken + acc.excluded + acc.tokenized === acc.total_snapshot;
    var wlOk = acc.watchlist_covered === acc.watchlist_total;
    return {
      checked: checked,
      total_rows: data.rows.length,
      max_usd_drift: maxUsdDrift,
      max_pct_drift: round4(maxPctDrift),
      step_sum_mismatches: stepSumMismatches,
      accounting_ok: sumOk,
      watchlist_ok: wlOk,
      passed: checked === data.rows.length && maxPctDrift < 0.001 && stepSumMismatches === 0 && sumOk && wlOk
    };
  }

  global.RadarModel = {
    ageDays: ageDays,
    predictImplied: predictImplied,
    predictTokenOdds: predictTokenOdds,
    computeFarmEcon: computeFarmEcon,
    verifyIntegrity: verifyIntegrity
  };
})(window);
