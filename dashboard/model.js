// Token Radar v4 browser-side live-refit & verification engine.
// Refits BOTH Huber IRLS (n=92 clean tokens) and L2 Logistic Token-Odds (n=310 standalone vs pre-token)
// from raw snapshot training tuples in window.RADAR, then verifies 198/198 zero-drift parity.
(function (global) {
  'use strict';

  var DAY_MS = 86400000;
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function round2(x) { return Math.round(x * 100) / 100; }
  function round4(x) { return Math.round(x * 1e4) / 1e4; }
  function sigmoid(z) {
    if (z >= 0) return 1 / (1 + Math.exp(-z));
    var ez = Math.exp(z);
    return ez / (1 + ez);
  }
  function median(arr) {
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var n = s.length;
    if (!n) return 0;
    var m = Math.floor(n / 2);
    return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function ageDays(asOf, listedAt) {
    if (!listedAt) return null;
    var a = Date.parse(asOf + 'T00:00:00Z'), b = Date.parse(listedAt + 'T00:00:00Z');
    return isFinite(a) && isFinite(b) ? Math.max(0, Math.floor((a - b) / DAY_MS)) : null;
  }
  function solveLinear(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); });
    for (var col = 0; col < n; col++) {
      var piv = col;
      for (var r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      var t = M[col]; M[col] = M[piv]; M[piv] = t;
      if (Math.abs(M[col][col]) < 1e-12) M[col][col] = 1e-12;
      for (var r2 = col + 1; r2 < n; r2++) {
        var f = M[r2][col] / M[col][col];
        for (var c = col; c <= n; c++) M[r2][c] -= f * M[col][c];
      }
    }
    var x = new Array(n);
    for (var r3 = n - 1; r3 >= 0; r3--) {
      var s = M[r3][n];
      for (var c2 = r3 + 1; c2 < n; c2++) s -= M[r3][c2] * x[c2];
      x[r3] = s / M[r3][r3];
    }
    return x;
  }
  function standardize(raw) {
    var n = raw.length, p = raw[0].length, means = new Array(p).fill(0), stds = new Array(p).fill(0);
    for (var i = 0; i < n; i++) for (var j = 0; j < p; j++) means[j] += raw[i][j];
    for (var j2 = 0; j2 < p; j2++) means[j2] /= n;
    for (var i2 = 0; i2 < n; i2++) for (var j3 = 0; j3 < p; j3++) { var d = raw[i2][j3] - means[j3]; stds[j3] += d * d; }
    for (var j4 = 0; j4 < p; j4++) stds[j4] = Math.max(1e-6, Math.sqrt(stds[j4] / n));
    var X = raw.map(function (row) { return [1].concat(row.map(function (v, j) { return (v - means[j]) / stds[j]; })); });
    return { means: means, stds: stds, X: X };
  }
  function fitHuber(X, y, pens, delta, iters) {
    var n = X.length, p = X[0].length, w = new Array(n).fill(1), beta = new Array(p).fill(0);
    for (var it = 0; it < iters; it++) {
      var A = Array.from({ length: p }, function () { return new Array(p).fill(0); });
      var b = new Array(p).fill(0);
      for (var i = 0; i < n; i++) {
        var wi = w[i], xi = X[i], yi = y[i];
        for (var j = 0; j < p; j++) {
          b[j] += wi * xi[j] * yi;
          for (var k = 0; k < p; k++) A[j][k] += wi * xi[j] * xi[k];
        }
      }
      for (var j2 = 0; j2 < p; j2++) A[j2][j2] += pens[j2];
      beta = solveLinear(A, b);
      var absRes = [];
      for (var i2 = 0; i2 < n; i2++) {
        var pr = 0;
        for (var j3 = 0; j3 < p; j3++) pr += X[i2][j3] * beta[j3];
        absRes.push(Math.abs(y[i2] - pr));
      }
      var scale = Math.max(0.25, median(absRes) / 0.6745);
      for (var i3 = 0; i3 < n; i3++) {
        var u = absRes[i3] / scale;
        w[i3] = u <= delta ? 1 : delta / u;
      }
    }
    return beta;
  }
  function fitLogistic(X, y, pens, iters) {
    var n = X.length, p = X[0].length, beta = new Array(p).fill(0);
    for (var it = 0; it < iters; it++) {
      var A = Array.from({ length: p }, function () { return new Array(p).fill(0); });
      var g = new Array(p).fill(0);
      for (var i = 0; i < n; i++) {
        var xi = X[i], z = 0;
        for (var j = 0; j < p; j++) z += xi[j] * beta[j];
        var pi = sigmoid(z), wi = Math.max(1e-6, pi * (1 - pi)), ri = y[i] - pi;
        for (var j2 = 0; j2 < p; j2++) {
          g[j2] += xi[j2] * ri;
          for (var k = 0; k < p; k++) A[j2][k] += wi * xi[j2] * xi[k];
        }
      }
      for (var j3 = 0; j3 < p; j3++) { g[j3] -= pens[j3] * beta[j3]; A[j3][j3] += pens[j3]; }
      var step = solveLinear(A, g);
      for (var j4 = 0; j4 < p; j4++) beta[j4] += step[j4];
    }
    return beta;
  }

  function refitModels(data) {
    // 1) Refit Huber IRLS on n=92 clean live tokens from raw tuples
    var tm = data.train_mcap || [], vmSpec = data.value_model;
    var knownAgesM = tm.map(function (r) { return r.age_days; }).filter(function (a) { return a !== null; });
    var medAgeM = knownAgesM.length ? median(knownAgesM) : 365;
    var rawM = tm.map(function (r) {
      var a = r.age_days === null ? medAgeM : r.age_days;
      var m = { log_tvl: Math.log(r.tvl_usd), log1p_age: Math.log1p(a) };
      return vmSpec.terms.map(function (t) { return m[t]; });
    });
    var stM = standardize(rawM);
    var ym = tm.map(function (r) { return Math.log(r.mcap_usd); });
    var betaM = fitHuber(stM.X, ym, vmSpec.l2_penalties, vmSpec.huber_delta, 35);

    // 2) Refit L2 Logistic Token-Odds on n=310 standalone vs pre-token tuples
    var to = data.train_odds || [], omSpec = data.odds_model;
    var yO = to.map(function (r) { return r.y; });
    var pGlob = yO.reduce(function (s, v) { return s + v; }, 0) / Math.max(1, yO.length);
    var priorLogOdds = Math.log(pGlob / Math.max(1e-9, 1 - pGlob));
    var catMap = {};
    for (var i = 0; i < to.length; i++) {
      var c = to[i].category || 'Other';
      if (!catMap[c]) catMap[c] = [0, 0];
      catMap[c][0] += yO[i];
      catMap[c][1] += 1;
    }
    var ebCat = {};
    Object.keys(catMap).forEach(function (c) {
      var pos = catMap[c][0], neg = catMap[c][1] - pos;
      ebCat[c] = Math.log((pos + omSpec.k_eb * pGlob) / (neg + omSpec.k_eb * (1 - pGlob))) - priorLogOdds;
    });
    var knownAgesO = to.map(function (r) { return r.age_days; }).filter(function (a) { return a !== null; });
    var medAgeO = knownAgesO.length ? median(knownAgesO) : 365;
    var rawO = to.map(function (r) {
      var a = r.age_days === null ? medAgeO : r.age_days;
      var m = {
        age_years: a / 365.25,
        og_unlisted: r.og_unlisted,
        c7: clamp(r.change_7d, omSpec.c7_min, omSpec.c7_max),
        cat_eb: ebCat[r.category || 'Other'] || 0,
        log1p_chains: Math.log1p(r.chains_len)
      };
      return omSpec.terms.map(function (t) { return m[t]; });
    });
    var stO = standardize(rawO);
    var pensO = [0].concat(omSpec.terms.map(function () { return omSpec.l2_penalty; }));
    var betaO = fitLogistic(stO.X, yO, pensO, 30);

    return {
      vm: { terms: vmSpec.terms, beta: betaM, means: stM.means, stds: stM.stds, med_age: medAgeM },
      om: { terms: omSpec.terms, beta: betaO, means: stO.means, stds: stO.stds, eb_cat: ebCat, med_age: medAgeO, c7_min: omSpec.c7_min, c7_max: omSpec.c7_max }
    };
  }

  function predictRow(row, asOf, refit, overrides) {
    var tvl = overrides && overrides.tvl_usd !== undefined ? overrides.tvl_usd : row.tvl_usd;
    var c7 = overrides && overrides.change_7d !== undefined ? overrides.change_7d : (row.change_7d === null ? 0 : row.change_7d);
    var age = row.age_days !== null && row.age_days !== undefined ? row.age_days : ageDays(asOf, row.listed_at);
    var vm = refit.vm, om = refit.om;
    var valMap = { log_tvl: Math.log(Math.max(1, tvl)), log1p_age: Math.log1p(age === null ? vm.med_age : age) };
    var lp = vm.beta[0], valParts = [];
    for (var j = 0; j < vm.terms.length; j++) {
      var z = (valMap[vm.terms[j]] - vm.means[j]) / vm.stds[j];
      var contrib = vm.beta[j + 1] * z;
      lp += contrib;
      valParts.push({ name: vm.terms[j], z: z, contrib: contrib });
    }
    var cond = Math.max(1, Math.round(Math.exp(lp)));
    var scale = row.conditional_value_usd > 0 ? cond / row.conditional_value_usd : 1;
    var p10 = Math.max(1, Math.round(row.p10_usd * scale));
    var p50 = Math.max(1, Math.round(row.p50_usd * scale));
    var p90 = Math.max(p50, Math.round(row.p90_usd * scale));

    var oddsMap = {
      age_years: (age === null ? om.med_age : age) / 365.25,
      og_unlisted: row.listed_at === null ? 1 : 0,
      c7: clamp(c7, om.c7_min, om.c7_max),
      cat_eb: om.eb_cat[row.category || 'Other'] || 0,
      log1p_chains: Math.log1p((row.chains || []).length)
    };
    var zSum = om.beta[0], oddsParts = [];
    for (var k = 0; k < om.terms.length; k++) {
      var zo = (oddsMap[om.terms[k]] - om.means[k]) / om.stds[k];
      var co = om.beta[k + 1] * zo;
      zSum += co;
      oddsParts.push({ name: om.terms[k], z: zo, contrib: co });
    }
    var odds = round4(sigmoid(zSum));
    var expected = Math.max(1, Math.round(cond * odds));
    return { conditional_value_usd: cond, p10_usd: p10, p50_usd: p50, p90_usd: p90, token_odds: odds, implied_value_usd: expected, valParts: valParts, oddsParts: oddsParts };
  }

  function computeFarmEcon(row, expectedLaunchVal, tvlUsd, capitalUsd, airdropShare) {
    var steps = row.steps_meta || [];
    var totalCost = round2(steps.reduce(function (s, x) { return s + x.cost_usd; }, 0));
    var totalMin = steps.reduce(function (s, x) { return s + x.time_min; }, 0);
    var totalHours = round2(totalMin / 60);
    var expectedRet = round2(expectedLaunchVal * airdropShare * (capitalUsd / Math.max(1, tvlUsd)));
    var netEv = round2(expectedRet - totalCost);
    var netPerHr = round2(netEv / Math.max(0.01, totalHours));
    var verdict = netPerHr >= 25 && netEv > 0 ? 'STRONG FARM' : (netPerHr >= 5 && netEv > 0 ? 'SELECTIVE' : 'SKIP / LOW EV');
    return { total_cost_usd: totalCost, total_minutes: totalMin, total_hours: totalHours, expected_return_usd: expectedRet, net_ev_usd: netEv, net_usd_per_hour: netPerHr, verdict: verdict };
  }

  function verifyIntegrity(data) {
    var refit = refitModels(data);
    var maxUsd = 0, maxPct = 0, stepErr = 0, maxBetaDiff = 0;
    for (var i = 0; i < refit.vm.beta.length; i++) maxBetaDiff = Math.max(maxBetaDiff, Math.abs(refit.vm.beta[i] - data.value_model.beta[i]));
    for (var j = 0; j < refit.om.beta.length; j++) maxBetaDiff = Math.max(maxBetaDiff, Math.abs(refit.om.beta[j] - data.odds_model.beta[j]));
    for (var k = 0; k < data.rows.length; k++) {
      var r = data.rows[k], pr = predictRow(r, data.as_of, refit);
      var diff = Math.abs(pr.implied_value_usd - r.implied_value_usd);
      if (diff > maxUsd) maxUsd = diff;
      if (r.implied_value_usd > 0) maxPct = Math.max(maxPct, (diff / r.implied_value_usd) * 100);
      var econ = computeFarmEcon(r, r.implied_value_usd, r.tvl_usd, data.default_capital_usd, data.default_airdrop_share);
      if (Math.abs(econ.total_cost_usd - r.farm_cost_usd) > 0.01 || Math.abs(econ.total_hours - r.farm_hours) > 0.01) stepErr++;
    }
    var acc = data.accounting;
    var sumOk = acc.ranked_pretoken + acc.excluded + acc.tokenized === acc.total_snapshot;
    var wlOk = acc.watchlist_covered === acc.watchlist_total;
    return {
      refit: refit,
      checked: data.rows.length,
      max_usd_drift: maxUsd,
      max_pct_drift: round4(maxPct),
      max_beta_diff: maxBetaDiff,
      step_sum_mismatches: stepErr,
      passed: maxPct < 0.001 && stepErr === 0 && sumOk && wlOk
    };
  }

  global.RadarModel = { predictRow: predictRow, computeFarmEcon: computeFarmEcon, verifyIntegrity: verifyIntegrity };
})(window);
