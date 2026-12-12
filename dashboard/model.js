// Token Radar v8 browser live-refit, checksum, nearest-comp, and carry-free farm engine.
(function (global) {
  'use strict';
  var DAY = 86400000;
  var clamp = function (x, lo, hi) { return Math.max(lo, Math.min(hi, x)); };
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var r4 = function (x) { return Math.round(x * 1e4) / 1e4; };
  var sigmoid = function (z) { return z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)); };
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(s.length / 2); return !s.length ? 0 : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function quant(s, q) { if (!s.length) return 0; var p = clamp(q, 0, 1) * (s.length - 1), l = Math.floor(p), h = Math.ceil(p); return l === h ? s[l] : s[l] * (1 - (p - l)) + s[h] * (p - l); }
  function ageDays(a, l) { if (!l) return null; var d1 = Date.parse(a + 'T00:00:00Z'), d2 = Date.parse(l + 'T00:00:00Z'); return isFinite(d1) && isFinite(d2) ? Math.max(0, Math.floor((d1 - d2) / DAY)) : null; }

  function solveLinear(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.concat([b[i]]); });
    for (var col = 0; col < n; col++) {
      var piv = col;
      for (var r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      var t = M[col]; M[col] = M[piv]; M[piv] = t;
      if (Math.abs(M[col][col]) < 1e-12) M[col][col] = 1e-12;
      for (var r2i = col + 1; r2i < n; r2i++) { var f = M[r2i][col] / M[col][col]; for (var c = col; c <= n; c++) M[r2i][c] -= f * M[col][c]; }
    }
    var x = new Array(n);
    for (var r3 = n - 1; r3 >= 0; r3--) { var s = M[r3][n]; for (var c2 = r3 + 1; c2 < n; c2++) s -= M[r3][c2] * x[c2]; x[r3] = s / M[r3][r3]; }
    return x;
  }

  function stdize(raw) {
    var n = raw.length, p = raw[0].length, mu = new Array(p).fill(0), sd = new Array(p).fill(0);
    for (var i = 0; i < n; i++) for (var j = 0; j < p; j++) mu[j] += raw[i][j];
    for (var j2 = 0; j2 < p; j2++) mu[j2] /= n;
    for (var i2 = 0; i2 < n; i2++) for (var j3 = 0; j3 < p; j3++) { var d = raw[i2][j3] - mu[j3]; sd[j3] += d * d; }
    for (var j4 = 0; j4 < p; j4++) sd[j4] = Math.max(1e-6, Math.sqrt(sd[j4] / n));
    return { means: mu, stds: sd, X: raw.map(function (row) { return [1].concat(row.map(function (v, j) { return (v - mu[j]) / sd[j]; })); }) };
  }

  function fitHuber(X, y, pens, delta, iters) {
    var n = X.length, p = X[0].length, w = new Array(n).fill(1), beta = new Array(p).fill(0), res = new Array(n).fill(0);
    for (var it = 0; it < iters; it++) {
      var A = Array.from({ length: p }, function () { return new Array(p).fill(0); }), b = new Array(p).fill(0);
      for (var i = 0; i < n; i++) for (var j = 0; j < p; j++) { b[j] += w[i] * X[i][j] * y[i]; for (var k = 0; k < p; k++) A[j][k] += w[i] * X[i][j] * X[i][k]; }
      for (var j2 = 0; j2 < p; j2++) A[j2][j2] += pens[j2];
      beta = solveLinear(A, b);
      res = X.map(function (xi, i2) { var pr = 0; for (var j3 = 0; j3 < p; j3++) pr += xi[j3] * beta[j3]; return y[i2] - pr; });
      var abs = res.map(Math.abs), sc = Math.max(0.1, median(abs) / 0.6745);
      for (var i3 = 0; i3 < n; i3++) { var u = abs[i3] / sc; w[i3] = u <= delta ? 1 : delta / u; }
    }
    return { beta: beta, res: res };
  }

  function fitLogistic(X, y, pens, iters) {
    var n = X.length, p = X[0].length, beta = new Array(p).fill(0);
    for (var it = 0; it < iters; it++) {
      var A = Array.from({ length: p }, function () { return new Array(p).fill(0); }), g = new Array(p).fill(0);
      for (var i = 0; i < n; i++) {
        var xi = X[i], z = 0; for (var j = 0; j < p; j++) z += xi[j] * beta[j];
        var pi = sigmoid(z), wi = Math.max(1e-6, pi * (1 - pi)), ri = y[i] - pi;
        for (var j2 = 0; j2 < p; j2++) { g[j2] += xi[j2] * ri; for (var k = 0; k < p; k++) A[j2][k] += wi * xi[j2] * xi[k]; }
      }
      for (var j3 = 0; j3 < p; j3++) { g[j3] -= pens[j3] * beta[j3]; A[j3][j3] += pens[j3]; }
      var step = solveLinear(A, g);
      for (var j4 = 0; j4 < p; j4++) beta[j4] += step[j4];
    }
    return beta;
  }

  function refitModels(data) {
    var tm = data.train_mcap || [], vmS = data.value_model, gamma = vmS.momentum_gamma || 0, c7i = vmS.terms.indexOf('c7');
    var ym = tm.map(function (r) { return Math.log10(r.mcap_usd) - gamma * (clamp(r.change_7d || 0, -30, 30) / 100); });
    var base = fitHuber(tm.map(function (r) { return [1, Math.log10(r.tvl_usd)]; }), ym, [0, 0.5], vmS.huber_delta, 25);
    var sr0 = base.res.slice().sort(function (a, b) { return a - b; }), loR = quant(sr0, 0.05), hiR = quant(sr0, 0.95), cRes = {}, ebV = {};
    tm.forEach(function (r, i) { var c = r.category || 'Other'; (cRes[c] = cRes[c] || []).push(clamp(base.res[i], loR, hiR)); });
    Object.keys(cRes).forEach(function (c) { ebV[c] = cRes[c].reduce(function (s, v) { return s + v; }, 0) / (cRes[c].length + 20); });
    var kaM = tm.map(function (r) { return r.age_days; }).filter(function (a) { return a !== null; }), medM = kaM.length ? median(kaM) : 365;
    var fT = c7i >= 0 ? vmS.terms.filter(function (t) { return t !== 'c7'; }) : vmS.terms;
    var fP = [0].concat(fT.map(function (t) { return t === 'log10_tvl' ? 0.5 : 5; }));
    var betaC = fitHuber(tm.map(function (r) {
      var m = { log10_tvl: Math.log10(r.tvl_usd), log1p_age: Math.log1p(r.age_days === null ? medM : r.age_days), cat_eb: ebV[r.category || 'Other'] || 0 };
      return [1].concat(fT.map(function (t) { return m[t] || 0; }));
    }), ym, fP, vmS.huber_delta, 35).beta;
    var betaM = betaC.slice(); if (c7i >= 0) betaM.splice(c7i + 1, 0, gamma);

    var to = data.train_odds || [], omS = data.odds_model, yO = to.map(function (r) { return r.y; });
    var pGlob = yO.reduce(function (s, v) { return s + v; }, 0) / Math.max(1, yO.length), prior = Math.log(pGlob / Math.max(1e-9, 1 - pGlob)), cmap = {}, ebO = {};
    to.forEach(function (r) { var c = r.category || 'Other'; if (!cmap[c]) cmap[c] = [0, 0]; cmap[c][0] += r.y; cmap[c][1] += 1; });
    Object.keys(cmap).forEach(function (c) { ebO[c] = Math.log((cmap[c][0] + omS.k_eb * pGlob) / (cmap[c][1] - cmap[c][0] + omS.k_eb * (1 - pGlob))) - prior; });
    var kaO = to.map(function (r) { return r.age_days; }).filter(function (a) { return a !== null; }), medO = kaO.length ? median(kaO) : 365;
    var stO = stdize(to.map(function (r) {
      var a = r.age_days === null ? medO : r.age_days;
      var m = { surv_age: Math.log1p(a / 365.25), log10_tvl: Math.log10(Math.max(1, r.tvl_usd)), c7: clamp(r.change_7d, omS.c7_min, omS.c7_max), cat_eb: ebO[r.category || 'Other'] || 0 };
      return omS.terms.map(function (t) { return m[t] || 0; });
    }));
    return {
      vm: { terms: vmS.terms, beta: betaM, med_age: medM, eb_cat: ebV },
      om: { terms: omS.terms, beta: fitLogistic(stO.X, yO, omS.l2_penalties, 30), means: stO.means, stds: stO.stds, eb_cat: ebO, med_age: medO, c7_min: omS.c7_min, c7_max: omS.c7_max, offlist_stepdown: omS.offlist_stepdown, unlisted_stepdown: omS.unlisted_stepdown }
    };
  }

  function predictRow(row, asOf, refit, ov) {
    var tvl = ov && ov.tvl_usd !== undefined ? ov.tvl_usd : row.tvl_usd, c7 = ov && ov.change_7d !== undefined ? ov.change_7d : (row.change_7d === null ? 0 : row.change_7d);
    var age = row.age_days !== null && row.age_days !== undefined ? row.age_days : ageDays(asOf, row.listed_at), vm = refit.vm, om = refit.om;
    var vM = { log10_tvl: Math.log10(Math.max(1, tvl)), log1p_age: Math.log1p(age === null ? vm.med_age : age), c7: clamp(c7, -30, 30) / 100, cat_eb: vm.eb_cat[row.category || 'Other'] || 0 };
    var lp = vm.beta[0], valParts = [{ name: 'intercept', raw: 1, contrib: vm.beta[0] }];
    for (var j = 0; j < vm.terms.length; j++) { var x = vM[vm.terms[j]], cb = vm.beta[j + 1] * x; lp += cb; valParts.push({ name: vm.terms[j], raw: x, contrib: cb }); }
    var cond = Math.max(1, Math.round(Math.pow(10, lp))), sc = row.conditional_value_usd > 0 ? cond / row.conditional_value_usd : 1;
    var p10 = Math.max(1, Math.round(row.p10_usd * sc)), p25 = Math.max(p10, Math.round((row.p25_usd || row.p10_usd) * sc)), p50 = Math.max(p25, Math.round(row.p50_usd * sc));
    var p75 = Math.max(p50, Math.round((row.p75_usd || row.p90_usd) * sc)), p90 = Math.max(p75, Math.round(row.p90_usd * sc));
    var unlisted = !row.listed_at, aO = unlisted ? 0 : (age === null ? om.med_age : age);
    var oM = { surv_age: Math.log1p(aO / 365.25), log10_tvl: Math.log10(Math.max(1, tvl)), c7: clamp(c7, om.c7_min, om.c7_max), cat_eb: om.eb_cat[row.category || 'Other'] || 0 };
    var zS = om.beta[0], oddsParts = [];
    for (var k = 0; k < om.terms.length; k++) { var co = om.beta[k + 1] * ((oM[om.terms[k]] - om.means[k]) / om.stds[k]); zS += co; oddsParts.push({ name: om.terms[k], raw: oM[om.terms[k]], contrib: co }); }
    var rawOdds = sigmoid(zS) * (unlisted ? (om.unlisted_stepdown || 0.7) : 1), step = row.parent_linked ? om.offlist_stepdown : 1, odds = r4(rawOdds * step);
    return { conditional_value_usd: cond, p10_usd: p10, p25_usd: p25, p50_usd: p50, p75_usd: p75, p90_usd: p90, raw_odds: r4(rawOdds), offlist_stepdown: step, token_odds: odds, implied_value_usd: Math.max(1, Math.round(cond * odds)), valParts: valParts, oddsParts: oddsParts };
  }

  function computeFarmEcon(row, expVal, tvl, odds, cap, share) {
    var steps = row.steps_meta || [], g = row.farm_gas_usd !== undefined ? row.farm_gas_usd : r2(steps.reduce(function (s, x) { return s + x.cost_usd; }, 0));
    var mins = steps.reduce(function (s, x) { return s + x.time_min; }, 0), hrs = r2(mins / 60), ret = r2(expVal * share * (cap / Math.max(1, tvl))), netEv = r2(ret - g), netPh = r2(netEv / Math.max(0.01, hrs));
    var verdict = netEv <= 0 ? 'Gas Heavy' : (netPh >= 30 && odds >= 0.55 ? 'Top Pick' : (netPh >= 45 ? 'High Alpha' : (netPh >= 10 ? 'Core Farm' : 'High Dilution')));
    return { gas_usd: g, total_cost_usd: g, total_minutes: mins, total_hours: hrs, expected_return_usd: ret, net_ev_usd: netEv, net_usd_per_hour: netPh, verdict: verdict };
  }

  function nearestComps(row, trainMcap, limit) {
    var cat = row.category || 'Other', lt = Math.log10(Math.max(1, row.tvl_usd));
    return (trainMcap || []).map(function (c) {
      return { name: c.name, slug: c.slug, category: c.category, tvl_usd: c.tvl_usd, mcap_usd: c.mcap_usd, multiple: r2(c.mcap_usd / Math.max(1, c.tvl_usd)), dist: (c.category === cat ? 0 : 0.45) + Math.abs(Math.log10(Math.max(1, c.tvl_usd)) - lt) };
    }).sort(function (a, b) { return a.dist - b.dist; }).slice(0, limit || 4);
  }

  function computeBoardChecksum(rows) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], s = r.rank + '|' + r.slug + '|' + r.implied_value_usd + '|' + r.conditional_value_usd + '|' + r.token_odds + ';';
      for (var j = 0; j < s.length; j++) { h ^= s.charCodeAt(j); h = Math.imul(h, 16777619) >>> 0; }
    }
    var hx = h.toString(16); while (hx.length < 8) hx = '0' + hx; return hx;
  }

  function verifyIntegrity(data) {
    var rf = refitModels(data), maxU = 0, maxP = 0, err = 0, maxB = 0, rOk = true, prev = Infinity;
    rf.vm.beta.forEach(function (v, i) { maxB = Math.max(maxB, Math.abs(v - data.value_model.beta[i])); });
    rf.om.beta.forEach(function (v, i) { maxB = Math.max(maxB, Math.abs(v - data.odds_model.beta[i])); });
    data.rows.forEach(function (r, k) {
      var pr = predictRow(r, data.as_of, rf), d = Math.abs(pr.implied_value_usd - r.implied_value_usd);
      if (d > maxU) maxU = d; if (r.implied_value_usd > 0) maxP = Math.max(maxP, (d / r.implied_value_usd) * 100);
      if (r.rank !== k + 1 || r.implied_value_usd > prev) rOk = false; prev = r.implied_value_usd;
      var sm = r2((r.steps_meta || []).reduce(function (s, x) { return s + x.cost_usd; }, 0));
      var ec = computeFarmEcon(r, r.implied_value_usd, r.tvl_usd, r.token_odds, data.default_capital_usd, data.default_airdrop_share);
      if (Math.abs(sm - r.farm_cost_usd) > 0.01 || Math.abs(ec.total_cost_usd - r.farm_cost_usd) > 0.01 || Math.abs(ec.net_ev_usd - r.net_ev_usd) > 0.01 || Math.abs(ec.total_hours - r.farm_hours) > 0.01) err++;
    });
    var a = data.accounting, chk = computeBoardChecksum(data.rows), chkOk = chk === data.board_checksum, cv5 = data.validation && data.validation.five_fold_cv;
    var nOk = !!(cv5 && cv5.value_noise_rejected && cv5.odds_noise_rejected), sOk = a.ranked_pretoken + a.excluded + a.tokenized === a.total_snapshot && a.watchlist_covered === a.watchlist_total;
    return { refit: rf, checked: data.rows.length, max_usd_drift: maxU, max_pct_drift: r4(maxP), max_beta_diff: maxB, step_sum_mismatches: err, checksum: chk, checksum_ok: chkOk, rank_ok: rOk, noise_rejected: nOk, passed: maxP < 0.001 && err === 0 && sOk && chkOk && rOk && nOk };
  }

  global.RadarModel = { predictRow: predictRow, computeFarmEcon: computeFarmEcon, nearestComps: nearestComps, computeBoardChecksum: computeBoardChecksum, verifyIntegrity: verifyIntegrity };
})(window);
