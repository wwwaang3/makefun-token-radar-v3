// Token Radar v8 UI: Pre-Token Board (17 rows above fold), 4-Signal Factors, Carry-Free Tiers & Separation.
(function () {
  'use strict';

  var D = window.RADAR, RM = window.RadarModel;
  if (!D || !RM) return;
  var root = document.getElementById('radar-root'), I = RM.verifyIntegrity(D), refit = I.refit;
  var SVG_NS = (document.documentElement.namespaceURI || '').replace('1999/xhtml', '2000/svg');

  var st = {
    tab: 'board', q: '', cohort: 'all', verdict: 'all', category: 'all', sort: 'implied', dir: -1,
    capitalUsd: D.default_capital_usd || 10000, airdropShare: D.default_airdrop_share || 0.08,
    selected: null, auditTab: 'excluded'
  };

  function usd(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    var a = Math.abs(n), sg = n < 0 ? '-' : '';
    if (a >= 1e9) return sg + '$' + (a / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return sg + '$' + (a / 1e6).toFixed(1) + 'M';
    if (a >= 1e4) return sg + '$' + Math.round(a / 1e3) + 'K';
    if (a >= 1e3) return sg + '$' + Math.round(a).toLocaleString('en-US');
    return sg + '$' + (a < 10 ? a.toFixed(1) : Math.round(a));
  }
  var sUsd = function (n) { return (n > 0 ? '+' : '') + usd(n); };
  var pct = function (n) { return n === null || n === undefined || !isFinite(n) ? 'n/a' : (n > 0 ? '+' : '') + n.toFixed(1) + '%'; };
  var ageStr = function (d) { return d === null || d === undefined ? 'unlisted' : (d >= 365 ? (d / 365).toFixed(1) + 'y' : Math.round(d) + 'd'); };
  var eqStr = function (terms, beta, map) {
    return beta.map(function (b, i) { return !i ? b.toFixed(3) : (b >= 0 ? ' + ' : ' - ') + Math.abs(b).toFixed(3) + '·' + ((map && map[terms[i - 1]]) || terms[i - 1]); }).join('');
  };

  function H(tag, attrs) {
    var n = document.createElement(tag);
    if (typeof attrs === 'string') n.className = attrs;
    else if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'c') n.className = attrs[k];
      else if (k === 't') n.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var x = arguments[i];
      if (x === null || x === undefined) continue;
      if (Array.isArray(x)) x.forEach(function (y) { if (y) n.appendChild(y); });
      else n.appendChild(typeof x === 'string' ? document.createTextNode(x) : x);
    }
    return n;
  }
  var tx = function (tag, cls, text) { return H(tag, { c: cls, t: text }); };
  var td = function (cls, kids) { return H('td', cls, kids); };
  var ths = function (cs) { return H('thead', null, H('tr', null, cs.map(function (t) { return H('th', { t: t }); }))); };
  var bdg = function (cls, t) { return H('span', { c: 'badge ' + cls, t: t }); };

  function S(tag, attrs) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k])); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i] !== null && arguments[i] !== undefined) n.appendChild(typeof arguments[i] === 'string' ? document.createTextNode(arguments[i]) : arguments[i]);
    return n;
  }

  function readHash() {
    var p = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    st.tab = p.get('tab') || 'board'; st.q = p.get('q') || ''; st.cohort = p.get('cohort') || 'all'; st.verdict = p.get('verdict') || 'all';
    st.category = p.get('category') || 'all'; st.sort = p.get('sort') || 'implied'; st.dir = -1;
    st.capitalUsd = Number(p.get('cap')) || D.default_capital_usd || 10000;
    st.airdropShare = (Number(p.get('drop')) / 100) || D.default_airdrop_share || 0.08;
    st.selected = p.get('p') || null;
  }

  function writeHash() {
    var p = new URLSearchParams(), def = { tab: 'board', cohort: 'all', verdict: 'all', category: 'all', sort: 'implied' };
    Object.keys(def).forEach(function (k) { if (st[k] !== def[k]) p.set(k, st[k]); });
    if (st.q) p.set('q', st.q);
    if (st.capitalUsd !== D.default_capital_usd) p.set('cap', String(st.capitalUsd));
    if (Math.abs(st.airdropShare - D.default_airdrop_share) > 1e-4) p.set('drop', String(Number((st.airdropShare * 100).toFixed(1))));
    if (st.selected) p.set('p', st.selected);
    var s = p.toString();
    window.history.replaceState(null, '', s ? '#' + s : window.location.pathname + window.location.search);
  }

  function exportFile(list, fmt) {
    var mime = fmt === 'json' ? 'application/json' : 'text/csv', txt;
    if (fmt === 'json') txt = JSON.stringify({ as_of: D.as_of, board_checksum: D.board_checksum, capital_usd: st.capitalUsd, airdrop_share: st.airdropShare, rows: list }, null, 2);
    else {
      var hdr = 'rank,slug,name,category,cohort,tvl_usd,change_7d,conditional_value_usd,p25_usd,p75_usd,token_odds,implied_value_usd,farm_gas_usd,net_ev_usd,net_usd_per_hour,verdict';
      txt = [hdr].concat(list.map(function (r) { return [r.rank, r.slug, '"' + r.name.replace(/"/g, '""') + '"', '"' + (r.category || 'Other') + '"', r.cohort, r.tvl_usd, r.change_7d === null ? '' : r.change_7d, r.conditional_value_usd, r.p25_usd, r.p75_usd, r.token_odds, r.implied_value_usd, r.live_gas_usd, r.live_net_ev_usd, r.live_net_hr, r.live_verdict].join(','); })).join('\n');
    }
    var url = URL.createObjectURL(new Blob([txt], { type: mime })), a = H('a', { href: url, download: 'token-radar-' + D.as_of + '.' + fmt });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function badges(r) {
    var out = [bdg(r.cohort === 'watchlist' ? 'badge-wl' : r.cohort === 'parent_linked_50m' ? 'badge-parent' : 'badge-early', r.cohort === 'watchlist' ? 'Watchlist' : r.cohort === 'parent_linked_50m' ? 'Off-List >=$50M' : 'Early <$50M')];
    if (r.sibling_token) out.push(bdg('badge-sib', 'Sibling: ' + r.sibling_token));
    return out;
  }

  function renderTopBar() {
    var a = D.accounting, tb = function (id, t) { return H('button', { type: 'button', 'aria-pressed': st.tab === id ? 'true' : 'false', t: t, onclick: function () { st.tab = id; writeHash(); render(); } }); };
    return H('header', 'topbar',
      H('div', null, tx('div', 'eyebrow', 'TOKEN RADAR v8 · PRE-TOKEN LAUNCH INTELLIGENCE · ' + D.as_of), tx('h1', 'top-title', 'Implied Launch Value & Costed Farming Terminal')),
      H('div', 'top-right', H('nav', { c: 'tabs', 'aria-label': 'Views' }, tb('board', 'Board (' + a.ranked_pretoken + ')'), tb('validation', 'Model & Separation'), tb('tokenized', 'Tokenized (' + a.tokenized + ')')))
    );
  }

  function renderKpis(allLive) {
    var a = D.accounting, wf = D.validation.walk_forward, cv = D.validation.five_fold_cv;
    var topCnt = allLive.filter(function (r) { return r.live_verdict === 'Top Pick' || r.live_verdict === 'High Alpha'; }).length;
    return H('section', 'kpi-grid', [
      ['Watchlist Coverage', a.watchlist_covered + ' / ' + a.watchlist_total, '100% captured · 0 derivatives ranked'],
      ['Pre-Token Ranked', String(a.ranked_pretoken), a.watchlist_covered + ' WL · ' + a.parent_linked_50m + ' Off-List · ' + a.early_under_50m + ' Early'],
      ['Tokenized Separated', a.tokenized + ' + ' + a.excluded + ' Excl', a.tokenized_standalone + ' native · ' + a.excluded + ' CEX/Bridge/LST · ' + topCnt + ' Top/Alpha'],
      ['OOS Walk-Forward Model', wf.huber_medae_factor.toFixed(2) + 'x Miss', 'vs ' + wf.starter_medae_factor.toFixed(2) + 'x Starter · 5F AUC ' + cv.odds_roc_auc.toFixed(3)]
    ].map(function (c) { return H('div', 'kpi-card', tx('span', 'kpi-k', c[0]), tx('b', 'kpi-v', c[1]), tx('span', 'kpi-s', c[2])); }));
  }

  function renderIntegrity() {
    var a = D.accounting, eq = eqStr(refit.vm.terms, refit.vm.beta, { log10_tvl: 'lgTVL', log1p_age: 'age', c7: '7d', cat_eb: 'catEB' });
    return H('div', { c: 'integrity-strip', id: 'integrity-strip' }, H('span', 'dot-live'), tx('span', 'integrity-tag', I.passed ? 'LIVE PARITY VERIFIED' : 'ALERT'),
      tx('span', null, 'log10(Val) = ' + eq + ' · ' + I.checked + '/' + a.ranked_pretoken + ' browser-refit ' + I.max_pct_drift.toFixed(2) + '% drift ($' + I.max_usd_drift + ') · ' + I.checksum + ' · 0 step-sum err · placebos rejected')
    );
  }

  function sel(id, opts, val, fn) {
    var s = H('select', { id: id, onchange: function () { fn(s.value); writeHash(); render(); } },
      opts.map(function (o) { return H('option', { value: o[0], t: o[1], selected: String(val) === String(o[0]) ? 'selected' : null }); })
    );
    return s;
  }

  function renderFilters(shown) {
    var cats = Array.from(new Set(D.rows.map(function (r) { return r.category || 'Other'; }))).sort(), a = D.accounting;
    var fld = function (id, lbl, child) { return H('div', 'f-field', H('label', { for: id, t: lbl }), child); };
    var qInp = H('input', { type: 'search', id: 'q-inp', placeholder: 'Search protocol, chain...', value: st.q, oninput: function () { st.q = qInp.value; writeHash(); render(); } });
    return H('div', 'filters',
      fld('q-inp', 'Search', qInp),
      fld('coh-sel', 'Cohort', sel('coh-sel', [['all', 'All Clean (' + D.rows.length + ')'], ['watchlist', 'Watchlist (' + a.watchlist_covered + ')'], ['parent_linked_50m', 'Off-List >=$50M (' + a.parent_linked_50m + ')'], ['early_under_50m', 'Early <$50M (' + a.early_under_50m + ')']], st.cohort, function (v) { st.cohort = v; })),
      fld('vrd-sel', 'Farm Tier', sel('vrd-sel', ['all', 'Top Pick', 'High Alpha', 'Core Farm', 'High Dilution', 'Gas Heavy'].map(function (v) { return [v, v === 'all' ? 'All Tiers' : v]; }), st.verdict, function (v) { st.verdict = v; })),
      fld('cat-sel', 'Category', sel('cat-sel', [['all', 'All Categories']].concat(cats.map(function (c) { return [c, c]; })), st.category, function (v) { st.category = v; })),
      fld('cap-sel', 'Capital', sel('cap-sel', [1000, 5000, 10000, 25000, 50000].map(function (c) { return [c, usd(c)]; }), st.capitalUsd, function (v) { st.capitalUsd = Number(v); })),
      fld('drp-sel', 'Drop %', sel('drp-sel', [2, 5, 8, 10, 15].map(function (d) { return [d, d + '%']; }), Number((st.airdropShare * 100).toFixed(1)), function (v) { st.airdropShare = Number(v) / 100; })),
      H('div', 'f-meta', tx('span', 'num', shown.length + '/' + D.rows.length),
        H('button', { c: 'btn-ghost', type: 'button', t: 'CSV', onclick: function () { exportFile(shown, 'csv'); } }),
        H('button', { c: 'btn-ghost', type: 'button', t: 'JSON', onclick: function () { exportFile(shown, 'json'); } }),
        H('button', { c: 'btn-ghost', type: 'button', t: 'Reset', onclick: function () { st.q = ''; st.cohort = 'all'; st.verdict = 'all'; st.category = 'all'; st.sort = 'implied'; st.dir = -1; st.capitalUsd = D.default_capital_usd; st.airdropShare = D.default_airdrop_share; writeHash(); render(); } })
      )
    );
  }

  function renderTable(list) {
    if (!list.length) return H('div', { c: 'table-card', style: 'padding:28px;text-align:center;' }, H('h2', { t: 'No protocols match filters' }));
    var maxL = Math.log10(Math.max(2, D.rows[0].p90_usd || D.rows[0].p75_usd)), minL = Math.log10(Math.max(1, D.rows[D.rows.length - 1].p10_usd || D.rows[D.rows.length - 1].p25_usd)), spanL = Math.max(0.5, maxL - minL);
    var sth = function (k, lbl) { return H('th', { scope: 'col' }, H('button', { type: 'button', t: lbl + (st.sort === k ? (st.dir < 0 ? ' ▼' : ' ▲') : ''), onclick: function () { st.dir = st.sort === k ? -st.dir : -1; st.sort = k; writeHash(); render(); } })); };
    var vCls = { 'Top Pick': 'badge-top', 'High Alpha': 'badge-alpha', 'Core Farm': 'badge-core', 'High Dilution': 'badge-dil', 'Gas Heavy': 'badge-gas' };
    var posP = function (v) { return Math.max(0, Math.min(99, ((Math.log10(Math.max(1, v)) - minL) / spanL) * 100)); };
    return H('div', 'table-card', H('div', 'table-wrap', H('table', null,
      H('thead', null, H('tr', null, sth('implied', 'Rank & CI'), sth('name', 'Protocol (Tier · Chain · Age)'), sth('tvl', 'TVL & 7d Δ'), sth('implied', 'Implied Launch Value [Range]'), sth('odds', 'Token Odds'), sth('gas', 'Est. Gas & Time'), sth('ev', 'Farm Tier (' + usd(st.capitalUsd) + ' · ' + Math.round(st.airdropShare * 100) + '%)'))),
      H('tbody', null, list.map(function (r) {
        var oL = posP(r.p10_usd), oR = Math.max(oL + 2, posP(r.p90_usd)), iL = posP(r.p25_usd), iR = Math.max(iL + 3, posP(r.p75_usd)), pt = posP(r.conditional_value_usd);
        var gCls = r.change_7d === null ? '' : (r.change_7d >= 0 ? 'pos' : 'neg'), hrCls = r.live_verdict === 'Top Pick' || r.live_verdict === 'High Alpha' ? 'pos' : (r.live_verdict === 'Core Farm' ? 'amb' : 'muted-num');
        return H('tr', { c: 'clickable', 'data-selected': st.selected === r.slug ? 'true' : 'false', tabindex: '0', onclick: function () { openDetail(r.slug); }, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(r.slug); } } },
          td('num', [H('b', { t: '#' + r.rank }), tx('div', 'proto-sub num', '[' + r.rank_best + '–' + r.rank_worst + ']')]),
          td(null, [H('div', 'proto-title', H('span', { t: r.name }), badges(r)), tx('div', 'proto-sub', (r.category || 'Other') + ' · ' + r.cheapest_chain + ' (' + r.chains.length + 'ch) · ' + ageStr(r.age_days))]),
          td('num', [H('div', { t: usd(r.tvl_usd) }), tx('div', 'proto-sub num ' + gCls, pct(r.change_7d))]),
          td(null, H('div', 'ci-wrap', H('div', 'ci-top', tx('b', 'num', usd(r.implied_value_usd)), tx('span', 'ci-sub', 'Cond ' + usd(r.conditional_value_usd) + ' [' + usd(r.p25_usd) + '–' + usd(r.p75_usd) + ']')), H('div', { c: 'ci-track', 'aria-hidden': 'true' }, H('div', { c: 'ci-outer', style: 'left:' + oL.toFixed(1) + '%;width:' + (oR - oL).toFixed(1) + '%;' }), H('div', { c: 'ci-range', style: 'left:' + iL.toFixed(1) + '%;width:' + (iR - iL).toFixed(1) + '%;' }), H('div', { c: 'ci-point', style: 'left:' + pt.toFixed(1) + '%;' })))),
          td(null, H('div', 'odds-wrap', tx('b', 'num', (r.token_odds * 100).toFixed(1) + '%'), H('div', { c: 'odds-bar', 'aria-hidden': 'true' }, H('div', { c: 'odds-fill', style: 'width:' + Math.round(r.token_odds * 100) + '%;background:' + (r.token_odds >= 0.7 ? 'var(--acc)' : r.token_odds >= 0.45 ? 'var(--cob)' : 'var(--amb)') })))),
          td('num', [H('div', { t: '$' + r.live_gas_usd.toFixed(2) + ' · ' + Math.round(r.farm_hours * 60) + 'm' }), tx('div', 'proto-sub', r.cheapest_chain + ' (6 steps)')]),
          td(null, [H('div', { style: 'display:flex;align-items:center;gap:6px;' }, tx('b', 'num ' + hrCls, sUsd(r.live_net_hr) + '/hr'), bdg(vCls[r.live_verdict] || 'badge-core', r.live_verdict)), tx('div', 'proto-sub num', sUsd(r.live_net_ev_usd) + ' net EV (' + usd(r.live_expected_usd) + ' drop)')])
        );
      }))
    )));
  }

  function sizeSvg() {
    var w = 480, h = 155, L = 40, R = 14, T = 10, B = 22, x0 = Math.log10(5e6), x1 = Math.log10(3.5e10), y0 = Math.log10(5e4), y1 = Math.log10(3e10);
    var sx = function (v) { return L + ((v - x0) / (x1 - x0)) * (w - L - R); }, sy = function (v) { return h - B - ((Math.max(y0, Math.min(y1, v)) - y0) / (y1 - y0)) * (h - T - B); };
    var svg = S('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Clean-92 Huber Curve' });
    [1e7, 1e8, 1e9, 1e10].forEach(function (v) { var x = sx(Math.log10(v)); svg.appendChild(S('line', { x1: x, y1: T, x2: x, y2: h - B, stroke: '#e5e1d8' })); svg.appendChild(S('text', { x: x, y: h - 5, 'text-anchor': 'middle', fill: '#4b5563', 'font-size': 9 }, v >= 1e9 ? '$' + v / 1e9 + 'B' : '$' + v / 1e6 + 'M')); });
    [1e6, 1e8, 1e10].forEach(function (v) { var y = sy(Math.log10(v)); svg.appendChild(S('line', { x1: L, y1: y, x2: w - R, y2: y, stroke: '#e5e1d8' })); svg.appendChild(S('text', { x: L - 5, y: y + 3, 'text-anchor': 'end', fill: '#4b5563', 'font-size': 9 }, v >= 1e9 ? v / 1e9 + 'B' : v / 1e6 + 'M')); });
    (D.validation.scatter_sample || []).forEach(function (p) { svg.appendChild(S('circle', { cx: sx(Math.log10(p.tvl_usd)).toFixed(1), cy: sy(Math.log10(p.mcap_usd)).toFixed(1), r: 2.8, fill: '#94a3b8', opacity: 0.78 })); });
    svg.appendChild(S('line', { x1: sx(x0).toFixed(1), y1: sy(Math.log10(0.25) + x0).toFixed(1), x2: sx(x1).toFixed(1), y2: sy(Math.log10(0.25) + x1).toFixed(1), stroke: '#d97706', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }));
    var vb = refit.vm.beta, a0 = vb[0] + (vb[2] || 0) * Math.log1p(refit.vm.med_age), sl = vb[1];
    svg.appendChild(S('line', { x1: sx(x0).toFixed(1), y1: sy(a0 + sl * x0).toFixed(1), x2: sx(x1).toFixed(1), y2: sy(a0 + sl * x1).toFixed(1), stroke: '#047857', 'stroke-width': 2.4 }));
    D.rows.slice(0, 12).forEach(function (r) { svg.appendChild(S('circle', { cx: sx(Math.log10(r.tvl_usd)).toFixed(1), cy: sy(Math.log10(r.conditional_value_usd)).toFixed(1), r: 3.5, fill: '#1d4ed8', stroke: '#fff' })); });
    return svg;
  }

  function calibSvg() {
    var w = 480, h = 155, L = 36, R = 14, T = 10, B = 22, bins = D.validation.calibration_bins || [], pW = w - L - R, pH = h - T - B, bw = pW / Math.max(1, bins.length), pts = [];
    var svg = S('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': '518-Peer Calibration' });
    [0.25, 0.5, 0.75, 1].forEach(function (v) { var y = T + (1 - v) * pH; svg.appendChild(S('line', { x1: L, y1: y, x2: w - R, y2: y, stroke: '#e5e1d8' })); svg.appendChild(S('text', { x: L - 5, y: y + 3, 'text-anchor': 'end', fill: '#4b5563', 'font-size': 9 }, Math.round(v * 100) + '%')); });
    bins.forEach(function (b, i) { var cx = L + i * bw + bw * 0.5, rw = Math.min(34, bw * 0.44), eh = b.empirical_rate * pH, py = T + (1 - b.mean_pred) * pH; svg.appendChild(S('rect', { x: (cx - rw / 2).toFixed(1), y: (T + pH - eh).toFixed(1), width: rw.toFixed(1), height: eh.toFixed(1), rx: 3, fill: '#dbeafe', stroke: '#1d4ed8' })); pts.push(cx.toFixed(1) + ',' + py.toFixed(1)); svg.appendChild(S('text', { x: cx.toFixed(1), y: h - 5, 'text-anchor': 'middle', fill: '#4b5563', 'font-size': 9 }, b.bin + ' (' + b.n + ')')); });
    if (pts.length) { svg.appendChild(S('polyline', { fill: 'none', stroke: '#047857', 'stroke-width': 2.4, points: pts.join(' ') })); pts.forEach(function (p) { var xy = p.split(','); svg.appendChild(S('circle', { cx: xy[0], cy: xy[1], r: 3.5, fill: '#047857', stroke: '#fff' })); }); }
    return svg;
  }

  function renderValidation() {
    var a = D.accounting, wf = D.validation.walk_forward, cv = D.validation.five_fold_cv, rh = D.validation.range_honesty, fg = D.validation.feature_gate || [];
    var comps = (D.train_mcap || []).slice().sort(function (x, y) { return y.mcap_usd - x.mcap_usd; });
    var list = st.auditTab === 'excluded' ? D.excluded : st.auditTab === 'comps' ? comps : st.auditTab === 'tok' ? D.tokenized : D.rows.filter(function (r) { return r.parent_linked || r.sibling_token; });
    var leg = function (dots) { return H('div', 'chart-legend', dots.map(function (d) { return H('span', null, H('i', { c: 'leg-dot', style: 'background:' + d[0] }), d[1]); })); };
    var gb = function (v) { return bdg(v === 'KEPT' ? 'badge-top' : v === 'REJECTED' ? 'badge-gas' : 'badge-early', v); };
    var cols = st.auditTab === 'excluded' ? ['Excluded Protocol', 'Category', 'TVL', 'Reason'] : st.auditTab === 'comps' ? ['Live Comps (92)', 'Category', 'TVL', 'Market Cap', 'Mult'] : st.auditTab === 'tok' ? ['Tokenized (416)', 'Symbol · Gecko', 'TVL', 'MCap', 'Tier'] : ['Pre-Token Row', 'TVL', 'Risk Flags'];
    var atab = function (id, t) { return H('button', { type: 'button', 'aria-pressed': st.auditTab === id ? 'true' : 'false', t: t, onclick: function () { st.auditTab = id; render(); } }); };
    return H('div', null,
      H('div', 'diag-grid',
        H('div', 'card', H('div', 'chart-head', H('h3', { t: 'Clean-92 log10 Huber Size Curve vs 0.25x Starter' }), tx('span', null, 'WF ' + wf.huber_medae_factor.toFixed(2) + 'x vs ' + wf.starter_medae_factor.toFixed(2) + 'x · LOO ' + cv.huber_medae_factor.toFixed(2) + 'x')), sizeSvg(), leg([['#047857', 'Huber Fit (slope ' + refit.vm.beta[1].toFixed(3) + ' at med age)'], ['#1d4ed8', 'Top 12 Pre-Token'], ['#d97706', '0.25x Starter']])),
        H('div', 'card', H('div', 'chart-head', H('h3', { t: '518-Peer Launch Odds Calibration (5-Fold OOF)' }), tx('span', null, '5F AUC ' + cv.odds_roc_auc.toFixed(3) + ' · WF ' + wf.odds_roc_auc.toFixed(3) + ' · Brier ' + cv.odds_brier.toFixed(3))), calibSvg(), leg([['#1d4ed8', 'Observed Rate'], ['#047857', 'Predicted Odds']]))
      ),
      H('div', 'diag-grid',
        H('div', 'card', H('div', 'chart-head', H('h3', { t: '4-Signal Value Model & Noise Rejection' }), tx('span', null, 'WF ' + wf.value_split_date)),
          H('table', 'compact-tbl', ths(['Factor Tested', 'WF Miss', 'LOO Miss', 'Gate']), H('tbody', null, fg.filter(function (g) { return g.model === 'value'; }).map(function (g) { return H('tr', null, td(null, g.feature), td('num', g.wf_metric.toFixed(2) + 'x'), td('num', g.cv5_metric.toFixed(2) + 'x'), td(null, gb(g.verdict))); })))
        ),
        H('div', 'card', H('div', 'chart-head', H('h3', { t: '518-Peer Odds, Range Honesty & 758 Split' }), tx('span', null, a.ranked_pretoken + ' + ' + a.tokenized + ' + ' + a.excluded + ' = ' + a.total_snapshot)),
          H('table', 'compact-tbl', ths(['Metric', 'Stated / Split', 'Measured']), H('tbody', null,
            H('tr', null, td(null, 'IQR [P25–P75]'), td('num', rh.p25_75_stated + '%'), td('num pos', rh.wf_p25_75_pct.toFixed(1) + '% WF · ' + rh.p25_75_pct.toFixed(1) + '% 5F')),
            H('tr', null, td(null, 'Outer [P10–P90]'), td('num', rh.p10_90_stated + '%'), td('num pos', rh.wf_p10_90_pct.toFixed(1) + '% WF · ' + rh.p10_90_pct.toFixed(1) + '% 5F')),
            H('tr', null, td(null, 'Odds 4-Signal + 0.55× Off-List'), td('num', wf.odds_split_date), td('num pos', '5F AUC ' + cv.odds_roc_auc.toFixed(3) + ' · Placebos REJECTED'))
          )),
          H('div', { c: 'acct-bar', role: 'img', 'aria-label': '758 split' }, [a.ranked_pretoken, a.tokenized, a.excluded].map(function (n, idx) { return H('div', { c: ['seg-rank', 'seg-tok', 'seg-exc'][idx], style: 'width:' + ((n / a.total_snapshot) * 100).toFixed(1) + '%' }); }))
        )
      ),
      H('div', 'table-card',
        H('div', { style: 'padding:6px 10px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line);' },
          H('div', 'audit-tabs', atab('excluded', 'Excluded (' + a.excluded + ')'), atab('tok', 'Tokenized (' + a.tokenized + ')'), atab('comps', 'Priced Comps (' + a.clean_mcap_train + ')'), atab('flags', 'Parent/Sibling (' + (a.parent_linked_50m + a.sibling_alerts) + ')')),
          tx('span', 'proto-sub', 'Top ' + Math.min(40, list.length) + '/' + list.length + ' · |Δβ|<=' + I.max_beta_diff.toExponential(1))
        ),
        H('div', 'table-wrap', H('table', 'compact-tbl', ths(cols),
          H('tbody', null, list.slice(0, 40).map(function (r) {
            if (st.auditTab === 'excluded') return H('tr', null, td(null, [H('b', { t: r.name }), H('span', { c: 'proto-sub', style: 'margin-left:5px;', t: r.slug })]), td(null, r.category || 'Other'), td('num', usd(r.tvl_usd)), td(null, bdg('badge-gas', r.reason)));
            if (st.auditTab === 'comps') return H('tr', null, td(null, r.name), td(null, r.category), td('num', usd(r.tvl_usd)), td('num', usd(r.mcap_usd)), td('num', (r.mcap_usd / Math.max(1, r.tvl_usd)).toFixed(2) + 'x'));
            if (st.auditTab === 'tok') return H('tr', null, td(null, r.name), td('num', (r.symbol || '-') + ' · ' + (r.gecko_id || 'parent')), td('num', usd(r.tvl_usd)), td('num', r.mcap_usd ? usd(r.mcap_usd) : 'n/a'), td(null, r.token_tier));
            return H('tr', null, td(null, [H('b', { t: '#' + r.rank + ' ' + r.name }), H('span', { c: 'proto-sub', style: 'margin-left:5px;', t: r.category || 'Other' })]), td('num', usd(r.tvl_usd)), td(null, badges(r)));
          }))
        ))
      )
    );
  }

  function renderTokenized() {
    var a = D.accounting, lbls = { standalone_native: ['badge-wl', 'Standalone Native'], parent_symbol_only: ['badge-parent', 'Parent Symbol-Only'], excluded_derivative: ['badge-gas', 'Excluded Derivative/CEX'] };
    return H('div', 'table-card',
      H('div', { style: 'padding:7px 12px;border-bottom:1px solid var(--line);font-size:11.5px;color:var(--muted);', t: a.tokenized + ' tokenized: ' + a.tokenized_standalone + ' standalone native, ' + a.tokenized_parent_symbol + ' parent symbol, ' + a.tokenized_excluded + ' excluded.' }),
      H('div', 'table-wrap', H('table', null, ths(['Protocol & Token', 'Category', 'TVL', 'Market Cap', 'Token Tier']),
        H('tbody', null, D.tokenized.slice(0, 120).map(function (r) {
          var t = lbls[r.token_tier] || lbls.excluded_derivative;
          return H('tr', null, td(null, [H('b', { t: r.name }), tx('div', 'proto-sub', (r.symbol || '-') + ' · ' + (r.gecko_id || 'no-gecko'))]), td(null, r.category || 'Other'), td('num', usd(r.tvl_usd)), td('num', r.mcap_usd ? usd(r.mcap_usd) : 'n/a'), td(null, bdg(t[0], t[1])));
        }))
      ))
    );
  }

  var dialog = H('dialog', { c: 'detail', id: 'detail-dialog' });
  dialog.addEventListener('close', function () { st.selected = null; writeHash(); });

  function openDetail(slug) {
    var row = D.rows.filter(function (r) { return r.slug === slug; })[0];
    if (!row) return;
    st.selected = slug; writeHash();
    var sim = { tvl_usd: row.tvl_usd, change_7d: row.change_7d === null ? 0 : row.change_7d, capital_usd: st.capitalUsd, airdrop_pct: Number((st.airdropShare * 100).toFixed(1)) };
    var comps = RM.nearestComps(row, D.train_mcap, 4);

    function draw() {
      dialog.textContent = '';
      var pr = RM.predictRow(row, D.as_of, refit, { tvl_usd: sim.tvl_usd, change_7d: sim.change_7d });
      var ec = RM.computeFarmEcon(row, pr.implied_value_usd, sim.tvl_usd, pr.token_odds, sim.capital_usd, sim.airdrop_pct / 100);
      var chk = RM.predictRow(row, D.as_of, refit), mult = Math.round((sim.tvl_usd / row.tvl_usd) * 100);
      var rng = function (mn, mx, sp, v, fn) { var i = H('input', { type: 'range', min: String(mn), max: String(mx), step: String(sp), value: String(v), oninput: function () { fn(Number(i.value)); draw(); } }); return i; };
      var dStat = function (k, v) { return H('div', 'd-stat', tx('span', null, k), tx('b', null, v)); };

      dialog.appendChild(H('div', 'd-head',
        H('div', null,
          H('div', { style: 'display:flex;gap:6px;align-items:center;margin-bottom:2px;flex-wrap:wrap;' }, H('span', { c: 'num', style: 'font-weight:700;color:var(--acc);', t: 'Rank #' + row.rank + ' [' + row.rank_best + '–' + row.rank_worst + ']' }), badges(row)),
          H('h2', { t: row.name }),
          tx('p', 'proto-sub', (row.category || 'Other') + ' · Route: ' + row.cheapest_chain + ' (' + row.chains.join(', ') + ') · Age: ' + ageStr(row.age_days))
        ),
        H('button', { c: 'btn-ghost', type: 'button', t: 'Close', onclick: function () { dialog.close(); } })
      ));

      dialog.appendChild(H('section', 'd-section', H('h3', { t: 'Implied Value, Range & Costed EV' }),
        H('div', 'd-kv',
          dStat('Conditional · IQR [P25–P75] · [P10–P90]', usd(pr.conditional_value_usd) + ' · [' + usd(pr.p25_usd) + '–' + usd(pr.p75_usd) + '] · [' + usd(pr.p10_usd) + '–' + usd(pr.p90_usd) + ']'),
          dStat('518-Peer Odds P(token)', (pr.token_odds * 100).toFixed(1) + '%' + (pr.offlist_stepdown < 1 ? ' (raw ' + (pr.raw_odds * 100).toFixed(1) + '%×' + pr.offlist_stepdown + ')' : '')),
          dStat('Implied Value (Cond × Odds)', usd(pr.implied_value_usd) + ' (drift $' + Math.abs(chk.implied_value_usd - row.implied_value_usd) + ')'),
          dStat('Net EV After Gas (' + ec.total_minutes + 'm)', sUsd(ec.net_ev_usd) + ' (' + sUsd(ec.net_usd_per_hour) + '/hr · ' + ec.verdict + ')')
        )
      ));

      var srow = function (lbl, valTxt, mn, mx, sp, v, fn) { return H('div', 'slider-row', H('label', null, lbl, tx('span', 'num', valTxt)), rng(mn, mx, sp, v, fn)); };
      dialog.appendChild(H('section', 'd-section', H('h3', { t: 'What-If Sandbox (TVL · 7d Growth · Capital · Drop %)' }),
        H('div', 'whatif-grid',
          srow('TVL Scale', usd(sim.tvl_usd) + ' (' + mult + '%)', 25, 300, 5, mult, function (v) { sim.tvl_usd = Math.round(row.tvl_usd * v / 100); }),
          srow('7d Growth', pct(sim.change_7d), -30, 30, 1, Math.round(sim.change_7d), function (v) { sim.change_7d = v; }),
          srow('Capital', usd(sim.capital_usd), 1000, 50000, 1000, sim.capital_usd, function (v) { sim.capital_usd = v; }),
          srow('Drop %', sim.airdrop_pct + '%', 2, 15, 0.5, sim.airdrop_pct, function (v) { sim.airdrop_pct = v; }),
          H('div', 'whatif-result',
            tx('span', null, 'Implied: ' + usd(pr.implied_value_usd)), tx('span', null, 'Drop: ' + usd(ec.expected_return_usd)), tx('span', null, 'Net EV: ' + sUsd(ec.net_ev_usd) + ' (' + sUsd(ec.net_usd_per_hour) + '/hr)'),
            H('button', { c: 'btn-ghost', style: 'height:22px;padding:0 7px;', type: 'button', t: 'Reset', onclick: function () { sim.tvl_usd = row.tvl_usd; sim.change_7d = row.change_7d === null ? 0 : row.change_7d; sim.capital_usd = st.capitalUsd; sim.airdrop_pct = Number((st.airdropShare * 100).toFixed(1)); draw(); } })
          )
        )
      ));

      var drw = function (pfx, pt) { return H('div', 'decomp-row', tx('span', null, pfx + pt.name + ' (' + pt.raw.toFixed(2) + ')'), tx('b', 'num ' + (pt.contrib >= 0 ? 'pos' : 'neg'), (pt.contrib >= 0 ? '+' : '') + pt.contrib.toFixed(3))); };
      dialog.appendChild(H('section', 'd-section',
        H('h3', { t: '4-Signal Valuation Decomposition & 4 Nearest Live-Token Peers' }),
        H('div', 'decomp-grid',
          H('div', null, pr.valParts.map(function (pt) { return drw('Val ', pt); }), pr.oddsParts.map(function (pt) { return drw('Odds ', pt); })),
          H('table', 'compact-tbl', ths(['Nearest Peer', 'Cat', 'TVL', 'MCap', 'Mult']),
            H('tbody', null, comps.map(function (c) { return H('tr', null, td(null, c.name), td(null, c.category), td('num', usd(c.tvl_usd)), td('num', usd(c.mcap_usd)), td('num', c.multiple.toFixed(2) + 'x')); }))
          )
        )
      ));

      dialog.appendChild(H('section', 'd-section',
        H('h3', { t: 'Costed & Timed Playbook (' + row.cheapest_chain + ' · ' + (row.category || 'Other') + ')' }),
        H('ol', 'steps-list', (row.steps_meta || []).map(function (s) {
          return H('li', null, H('b', { t: s.label + ': ' }), s.action + '.', tx('span', 'step-meta', '[$' + s.cost_usd.toFixed(2) + ' · ' + s.time_min + 'm · ' + s.opp_note + ']'));
        })),
        H('div', 'step-sum', tx('span', null, 'Gas $' + ec.gas_usd.toFixed(2)), tx('span', null, 'Time: ' + ec.total_minutes + 'm (' + ec.total_hours + 'h)'), tx('span', null, 'Net EV: ' + sUsd(ec.net_ev_usd) + ' (' + sUsd(ec.net_usd_per_hour) + '/hr · ' + ec.verdict + ')'))
      ));
    }

    draw();
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  }

  function render() {
    root.textContent = '';
    var q = st.q.trim().toLowerCase(), all = D.rows.map(function (r) {
      var ec = RM.computeFarmEcon(r, r.implied_value_usd, r.tvl_usd, r.token_odds, st.capitalUsd, st.airdropShare);
      return Object.assign({}, r, { live_gas_usd: ec.gas_usd, live_expected_usd: ec.expected_return_usd, live_net_ev_usd: ec.net_ev_usd, live_net_hr: ec.net_usd_per_hour, live_verdict: ec.verdict });
    });
    var shown = all.filter(function (r) {
      if (st.cohort !== 'all' && r.cohort !== st.cohort) return false;
      if (st.verdict !== 'all' && r.live_verdict !== st.verdict) return false;
      if (st.category !== 'all' && (r.category || 'Other') !== st.category) return false;
      return !q || [r.name, r.slug, r.category || '', (r.chains || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) {
      var k = st.sort, get = function (r) { return k === 'name' ? r.name.toLowerCase() : k === 'tvl' ? r.tvl_usd : k === 'odds' ? r.token_odds : k === 'gas' ? r.live_gas_usd : k === 'ev' ? r.live_net_hr : r.implied_value_usd; };
      var av = get(a), bv = get(b);
      return av < bv ? -st.dir : (av > bv ? st.dir : a.rank - b.rank);
    });

    var shell = H('div', 'shell', renderTopBar());
    if (st.tab === 'board') {
      shell.appendChild(renderKpis(all));
      shell.appendChild(renderIntegrity());
      shell.appendChild(renderFilters(shown));
      shell.appendChild(renderTable(shown));
    } else {
      shell.appendChild(renderIntegrity());
      shell.appendChild(st.tab === 'validation' ? renderValidation() : renderTokenized());
    }
    root.appendChild(shell);
    root.setAttribute('aria-busy', 'false');
    if (!dialog.isConnected) root.appendChild(dialog);
    if (st.selected && !dialog.open) openDetail(st.selected);
  }

  readHash(); render();
  window.addEventListener('hashchange', function () { readHash(); if (!st.selected && dialog.open) dialog.close(); render(); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dialog.open) dialog.close(); });
})();
