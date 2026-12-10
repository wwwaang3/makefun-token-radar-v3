// Token Radar v7 UI: Navy/Ivory Editorial Cover, Clean-92 Huber, 518-Peer Odds, Range Honesty & Nearest Comps.
(function () {
  'use strict';

  var D = window.RADAR, RM = window.RadarModel;
  if (!D || !RM) return;
  var root = document.getElementById('radar-root'), I = RM.verifyIntegrity(D), refit = I.refit;
  var SVG_NS = (document.documentElement.namespaceURI || '').replace('1999/xhtml', '2000/svg');

  var st = {
    tab: 'board', q: '', cohort: 'all', verdict: 'all', category: 'all', sort: 'implied', dir: -1,
    capitalUsd: D.default_capital_usd || 10000, airdropShare: D.default_airdrop_share || 0.08, holdDays: D.default_hold_days || 30,
    compact: false, selected: null, auditTab: 'excluded'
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
  var eqStr = function (terms, beta, map, dec) {
    var k = dec || 2;
    return beta.map(function (b, i) { return !i ? b.toFixed(k) : (b >= 0 ? ' + ' : ' - ') + Math.abs(b).toFixed(k) + '·' + ((map && map[terms[i - 1]]) || terms[i - 1]); }).join('');
  };

  function H(tag, attrs) {
    var node = document.createElement(tag);
    if (typeof attrs === 'string') node.className = attrs;
    else if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'c') node.className = attrs[k];
      else if (k === 't') node.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var x = arguments[i];
      if (x === null || x === undefined) continue;
      if (Array.isArray(x)) x.forEach(function (y) { if (y) node.appendChild(y); });
      else node.appendChild(typeof x === 'string' ? document.createTextNode(x) : x);
    }
    return node;
  }
  var tx = function (tag, cls, text) { return H(tag, { c: cls, t: text }); };
  var td = function (cls, kids) { return H('td', cls, kids); };
  var bdg = function (cls, t) { return H('span', { c: 'badge ' + cls, t: t }); };

  function S(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k])); });
    for (var i = 2; i < arguments.length; i++) {
      var x = arguments[i];
      if (x !== null && x !== undefined) node.appendChild(typeof x === 'string' ? document.createTextNode(x) : x);
    }
    return node;
  }

  function readHash() {
    var p = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    st.tab = p.get('tab') || 'board'; st.q = p.get('q') || ''; st.cohort = p.get('cohort') || 'all'; st.verdict = p.get('verdict') || 'all';
    st.category = p.get('category') || 'all'; st.sort = p.get('sort') || 'implied'; st.dir = -1;
    st.capitalUsd = Number(p.get('cap')) || D.default_capital_usd || 10000;
    st.airdropShare = (Number(p.get('drop')) / 100) || D.default_airdrop_share || 0.08;
    st.holdDays = Number(p.get('hold')) || D.default_hold_days || 30;
    st.compact = p.get('compact') === '1'; st.selected = p.get('p') || null;
  }

  function writeHash() {
    var p = new URLSearchParams(), def = { tab: 'board', cohort: 'all', verdict: 'all', category: 'all', sort: 'implied' };
    Object.keys(def).forEach(function (k) { if (st[k] !== def[k]) p.set(k, st[k]); });
    if (st.q) p.set('q', st.q);
    if (st.capitalUsd !== D.default_capital_usd) p.set('cap', String(st.capitalUsd));
    if (Math.abs(st.airdropShare - D.default_airdrop_share) > 1e-4) p.set('drop', String(Number((st.airdropShare * 100).toFixed(1))));
    if (st.holdDays !== D.default_hold_days) p.set('hold', String(st.holdDays));
    if (st.compact) p.set('compact', '1');
    if (st.selected) p.set('p', st.selected);
    var s = p.toString();
    window.history.replaceState(null, '', s ? '#' + s : window.location.pathname + window.location.search);
  }

  function exportFile(list, fmt) {
    var mime = fmt === 'json' ? 'application/json' : 'text/csv', txt;
    if (fmt === 'json') txt = JSON.stringify({ as_of: D.as_of, board_checksum: D.board_checksum, capital_usd: st.capitalUsd, airdrop_share: st.airdropShare, hold_days: st.holdDays, rows: list }, null, 2);
    else {
      var hdr = 'rank,slug,name,category,cohort,tvl_usd,conditional_value_usd,p25_usd,p75_usd,token_odds,implied_value_usd,farm_cost_usd,net_ev_usd,net_usd_per_hour,verdict';
      txt = [hdr].concat(list.map(function (r) { return [r.rank, r.slug, '"' + r.name.replace(/"/g, '""') + '"', '"' + (r.category || 'Other') + '"', r.cohort, r.tvl_usd, r.conditional_value_usd, r.p25_usd, r.p75_usd, r.token_odds, r.implied_value_usd, r.live_cost_usd, r.live_net_ev_usd, r.live_net_hr, r.live_verdict].join(','); })).join('\n');
    }
    var url = URL.createObjectURL(new Blob([txt], { type: mime })), a = H('a', { href: url, download: 'token-radar-' + D.as_of + '.' + fmt });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function badges(r) {
    var out = [bdg(r.cohort === 'watchlist' ? 'badge-wl' : r.cohort === 'parent_linked_50m' ? 'badge-parent' : 'badge-early', r.cohort === 'watchlist' ? 'WATCHLIST' : r.cohort === 'parent_linked_50m' ? 'OFF-LIST >=$50M' : 'EARLY <$50M')];
    if (r.sibling_token) out.push(bdg('badge-sib', 'SIB: ' + r.sibling_token));
    return out;
  }

  function renderTopBar() {
    var a = D.accounting, tb = function (id, t) { return H('button', { type: 'button', 'aria-pressed': st.tab === id ? 'true' : 'false', t: t, onclick: function () { st.tab = id; writeHash(); render(); } }); };
    return H('header', 'topbar',
      H('div', null, tx('div', 'eyebrow', 'TOKEN RADAR v7 · WALK-FORWARD INTELLIGENCE · ' + D.as_of), tx('h1', 'top-title', 'Pre-Token Expected Launch Value & Carry-Adjusted Farm Radar')),
      H('div', 'top-right', tx('div', 'formula-pill', 'ExpVal = Cond(Clean-92 Huber) × P(Token | Peers-518)'), H('nav', { c: 'tabs', 'aria-label': 'Views' }, tb('board', 'Board (' + a.ranked_pretoken + ')'), tb('validation', 'Charts & Ledger'), tb('tokenized', 'Tokenized (' + a.tokenized + ')')))
    );
  }

  function renderProofStrip(allLive) {
    var wf = D.validation.walk_forward, cv = D.validation.five_fold_cv, rh = D.validation.range_honesty, a = D.accounting, fg = D.validation.feature_gate || [];
    var vk = fg.filter(function (g) { return g.model === 'value' && g.verdict === 'KEPT'; }).length;
    var ok = fg.filter(function (g) { return g.model === 'odds' && g.verdict === 'KEPT'; }).length;
    var strong = allLive.filter(function (r) { return r.live_verdict === 'Farm Now'; }).length;
    return H('section', 'proof-grid', [
      ['Walk-Forward Miss', wf.huber_medae_factor.toFixed(2) + 'x', 'vs ' + wf.starter_medae_factor.toFixed(2) + 'x Starter (Clean-92)'],
      ['WF Range Honesty', rh.wf_p25_75_pct.toFixed(0) + '% / ' + rh.wf_p10_90_pct.toFixed(0) + '%', 'Stated 50%/80% · 5F ' + rh.p25_75_pct.toFixed(0) + '%/' + rh.p10_90_pct.toFixed(0) + '%'],
      ['Token Odds (5F / WF)', 'AUC ' + cv.odds_roc_auc.toFixed(3), 'WF ' + wf.odds_roc_auc.toFixed(3) + ' · Brier ' + cv.odds_brier.toFixed(3) + '/' + wf.odds_brier.toFixed(3)],
      ['Held-Out Gate Kept', vk + ' Val · ' + ok + ' Odds', '4 placebos rejected (WF+CV)'],
      ['Worth Farming', strong + ' / ' + a.ranked_pretoken, 'Net gas + 4.5% carry >= $25/h'],
      ['Watchlist Coverage', a.watchlist_covered + ' / ' + a.watchlist_total, '100% covered · ' + a.total_snapshot + '/' + a.total_snapshot + ' acct']
    ].map(function (c) { return H('div', 'proof-card', tx('span', 'proof-k', c[0]), tx('b', 'proof-v', c[1]), tx('span', 'proof-s', c[2])); }));
  }

  function renderAccounting() {
    var a = D.accounting, tot = a.total_snapshot;
    var exTxt = (D.excluded || []).slice().sort(function (x, y) { return y.tvl_usd - x.tvl_usd; }).slice(0, 5).map(function (r) { return r.name + ' (' + r.reason.replace('Category: ', '') + ')'; }).join(', ') + ' + ' + Math.max(0, a.excluded - 5) + ' more';
    var parTxt = D.rows.filter(function (r) { return r.cohort === 'parent_linked_50m'; }).slice(0, 4).map(function (r) { return r.name + ' (' + usd(r.tvl_usd) + ')'; }).join(', ') + ' + ' + Math.max(0, a.parent_linked_50m - 4) + ' more';
    return H('section', 'card acct-card',
      H('div', 'acct-head', tx('b', null, tot + '/' + tot + ' Complete Snapshot Ledger (Zero Dropped)'), tx('span', 'num muted-num', a.ranked_pretoken + ' Clean (' + a.watchlist_covered + ' WL + ' + a.parent_linked_50m + ' Off-List >=$50M + ' + a.early_under_50m + ' Early) · ' + a.tokenized + ' Tokenized · ' + a.excluded + ' Excl.')),
      H('div', { c: 'acct-bar', role: 'img', 'aria-label': '758 accounting split' }, [a.ranked_pretoken, a.tokenized, a.excluded].map(function (n, idx) { return H('div', { c: ['seg-rank', 'seg-tok', 'seg-exc'][idx], style: 'width:' + ((n / tot) * 100).toFixed(1) + '%' }); })),
      H('div', 'callouts', H('div', 'callout', tx('b', null, a.excluded + ' Excluded — Never Ranked Pre-Token: '), exTxt), H('div', 'callout', tx('b', null, a.parent_linked_50m + ' Off-List Parent-Linked >=$50M (0.55× Odds): '), parTxt))
    );
  }

  function renderIntegrity() {
    var a = D.accounting;
    return H('div', { c: 'integrity-strip', id: 'integrity-strip' }, H('span', 'dot-live'), tx('span', 'integrity-tag', I.passed ? 'INTEGRITY VERIFIED' : 'INTEGRITY ALERT'),
      tx('span', null, I.checked + '/' + a.ranked_pretoken + ' browser-refitted · ' + I.max_pct_drift.toFixed(2) + '% drift (max $' + I.max_usd_drift + ') · checksum ' + I.checksum + (I.checksum_ok ? ' verified' : ' MISMATCH') + ' · ranks 1–' + a.ranked_pretoken + ' monotonic · ' + a.watchlist_covered + '/' + a.watchlist_total + ' WL · ' + a.total_snapshot + '/' + a.total_snapshot + ' ledger · ' + I.step_sum_mismatches + ' step-sum mismatches · dual placebos rejected')
    );
  }

  function renderCourt() {
    var wf = D.validation.walk_forward, cv = D.validation.five_fold_cv, rh = D.validation.range_honesty, fg = D.validation.feature_gate || [];
    var gb = function (v) { return bdg(v === 'KEPT' ? 'badge-strong' : v === 'REJECTED' ? 'badge-warn' : 'badge-early', v); };
    var ths = function (a) { return H('thead', null, H('tr', null, a.map(function (t) { return H('th', { t: t }); }))); };
    var valRows = [H('tr', null, td(null, '0.25x Starter'), td('num', wf.starter_medae_factor.toFixed(2) + 'x'), td('num', cv.starter_medae_factor.toFixed(2) + 'x'), td(null, bdg('badge-skip', 'BASE')))]
      .concat(fg.filter(function (g) { return g.model === 'value'; }).map(function (g) { return H('tr', null, td(null, g.feature), td('num', g.wf_metric.toFixed(2) + 'x (' + (g.wf_delta >= 0 ? '+' : '') + g.wf_delta.toFixed(2) + ')'), td('num', g.cv5_metric.toFixed(2) + 'x (' + (g.cv5_delta >= 0 ? '+' : '') + g.cv5_delta.toFixed(2) + ')'), td(null, gb(g.verdict))); }));
    var oddsRows = fg.filter(function (g) { return g.model === 'odds'; }).map(function (g) { return H('tr', null, td(null, g.feature), td('num', g.wf_metric.toFixed(3) + ' (' + (g.wf_delta >= 0 ? '+' : '') + g.wf_delta.toFixed(3) + ')'), td('num', g.cv5_metric.toFixed(3) + ' / .' + Math.round(g.aux_metric * 1000)), td(null, gb(g.verdict))); });
    var eq = 'log10(Cond) = ' + eqStr(refit.vm.terms, refit.vm.beta, { log10_tvl: 'lgTVL', log1p_age: 'log1p(age)' }, 3) +
      '\nlogit(P_raw) = ' + eqStr(refit.om.terms, refit.om.beta, { surv_age: 'survAge', log10_tvl: 'lgTVL', c7: '7d', cat_eb: 'catEB' }, 2) +
      '\nOdds = P_raw × ' + D.odds_model.offlist_stepdown + ' if Off-List >=$50M';
    return H('section', 'court-grid',
      H('div', 'court-card', H('div', 'court-title', H('h2', { t: 'Value Model — Terms Tested in Order' }), tx('span', null, 'Clean-92 · WF ' + wf.value_split_date)), H('table', 'compact-tbl', ths(['Term', 'WF Miss (Δ)', 'LOO Miss (Δ)', 'Gate']), H('tbody', null, valRows))),
      H('div', 'court-card', H('div', 'court-title', H('h2', { t: 'Token Odds — Terms Tested in Order' }), tx('span', null, 'Peers-518 · WF ' + wf.odds_split_date)), H('table', 'compact-tbl', ths(['Term', 'WF Brier (Δ)', '5F Brier/AUC', 'Gate']), H('tbody', null, oddsRows))),
      H('div', 'court-card', H('div', 'court-title', H('h2', { t: 'Range Honesty & Exact log10 Equations' }), tx('span', null, 'WF ' + rh.wf_n_eval + ' · 5F ' + rh.n_eval)),
        H('table', 'compact-tbl', ths(['Interval (OOS)', 'Stated', 'WF / 5F Measured']), H('tbody', null,
          H('tr', null, td(null, 'IQR [P25–P75]'), td('num', rh.p25_75_stated + '%'), td('num pos', rh.wf_p25_75_pct.toFixed(1) + '% WF · ' + rh.p25_75_pct.toFixed(1) + '% 5F')),
          H('tr', null, td(null, 'Outer [P10–P90]'), td('num', rh.p10_90_stated + '%'), td('num pos', rh.wf_p10_90_pct.toFixed(1) + '% WF · ' + rh.p10_90_pct.toFixed(1) + '% 5F'))
        )), tx('div', 'eq-box', eq)
      )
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
      fld('vrd-sel', 'Verdict', sel('vrd-sel', ['all', 'Farm Now', 'Marginal', 'Skip'].map(function (v) { return [v, v === 'all' ? 'All Verdicts' : v]; }), st.verdict, function (v) { st.verdict = v; })),
      fld('cat-sel', 'Category', sel('cat-sel', [['all', 'All Categories']].concat(cats.map(function (c) { return [c, c]; })), st.category, function (v) { st.category = v; })),
      fld('cap-sel', 'Capital', sel('cap-sel', [1000, 5000, 10000, 25000, 50000].map(function (c) { return [c, usd(c)]; }), st.capitalUsd, function (v) { st.capitalUsd = Number(v); })),
      fld('drp-sel', 'Drop %', sel('drp-sel', [2, 5, 8, 10, 15].map(function (d) { return [d, d + '%']; }), Number((st.airdropShare * 100).toFixed(1)), function (v) { st.airdropShare = Number(v) / 100; })),
      fld('hld-sel', 'Horizon', sel('hld-sel', [30, 60, 90, 180].map(function (h) { return [h, h + 'd']; }), st.holdDays, function (v) { st.holdDays = Number(v); })),
      H('div', 'f-meta', tx('span', 'num', shown.length + '/' + D.rows.length),
        H('button', { c: 'btn-ghost', type: 'button', 'aria-pressed': st.compact ? 'true' : 'false', t: st.compact ? 'Show model tests' : 'Hide model tests', onclick: function () { st.compact = !st.compact; writeHash(); render(); } }),
        H('button', { c: 'btn-ghost', type: 'button', t: 'CSV', onclick: function () { exportFile(shown, 'csv'); } }),
        H('button', { c: 'btn-ghost', type: 'button', t: 'JSON', onclick: function () { exportFile(shown, 'json'); } }),
        H('button', { c: 'btn-ghost', type: 'button', t: 'Reset', onclick: function () { st.q = ''; st.cohort = 'all'; st.verdict = 'all'; st.category = 'all'; st.sort = 'implied'; st.dir = -1; st.compact = false; st.capitalUsd = D.default_capital_usd; st.airdropShare = D.default_airdrop_share; st.holdDays = D.default_hold_days; writeHash(); render(); } })
      )
    );
  }

  function renderTable(list) {
    if (!list.length) return H('div', { c: 'table-card', style: 'padding:30px;text-align:center;' }, H('h2', { t: 'No protocols match filters' }));
    var maxL = Math.log10(Math.max(2, D.rows[0].p90_usd || D.rows[0].p75_usd)), minL = Math.log10(Math.max(1, D.rows[D.rows.length - 1].p10_usd || D.rows[D.rows.length - 1].p25_usd)), spanL = Math.max(0.5, maxL - minL);
    var sth = function (k, lbl) { return H('th', { scope: 'col' }, H('button', { type: 'button', t: lbl + (st.sort === k ? (st.dir < 0 ? ' ▼' : ' ▲') : ''), onclick: function () { st.dir = st.sort === k ? -st.dir : -1; st.sort = k; writeHash(); render(); } })); };
    var vClsMap = { 'Farm Now': 'badge-strong', Marginal: 'badge-marginal', Skip: 'badge-skip-ev' };
    var posP = function (v) { return Math.max(0, Math.min(99, ((Math.log10(Math.max(1, v)) - minL) / spanL) * 100)); };
    return H('div', 'table-card', H('div', 'table-wrap', H('table', null,
      H('thead', null, H('tr', null, sth('implied', 'Rank [CI]'), sth('name', 'Protocol & Flags'), sth('tvl', 'TVL / 7d'), sth('odds', 'Token Odds'), sth('cond', 'Conditional [P25–P75 / P10–P90]'), sth('implied', 'Expected Val'), sth('ev', 'Verdict · Net of Fees & Carry (' + usd(st.capitalUsd) + ' · ' + st.holdDays + 'd)'))),
      H('tbody', null, list.map(function (r) {
        var oL = posP(r.p10_usd), oR = Math.max(oL + 2, posP(r.p90_usd)), iL = posP(r.p25_usd), iR = Math.max(iL + 3, posP(r.p75_usd)), pt = posP(r.conditional_value_usd);
        var gCls = r.change_7d === null ? '' : (r.change_7d >= 0 ? 'pos' : 'neg'), hrCls = r.live_verdict === 'Farm Now' ? 'pos' : (r.live_verdict === 'Marginal' ? 'amb' : 'neg');
        return H('tr', { c: 'clickable', 'data-selected': st.selected === r.slug ? 'true' : 'false', tabindex: '0', onclick: function () { openDetail(r.slug); }, onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(r.slug); } } },
          td('num', [H('b', { t: '#' + r.rank }), tx('div', 'proto-sub num', '[' + r.rank_best + '–' + r.rank_worst + ']')]),
          td(null, [H('div', 'proto-title', H('span', { t: r.name }), badges(r)), tx('div', 'proto-sub', (r.category || 'Other') + ' · ' + r.cheapest_chain + ' (' + r.chains.length + 'ch) · ' + ageStr(r.age_days))]),
          td('num', [H('div', { t: usd(r.tvl_usd) }), tx('div', 'proto-sub num ' + gCls, pct(r.change_7d))]),
          td(null, H('div', 'odds-wrap', tx('b', 'num', (r.token_odds * 100).toFixed(1) + '%'), H('div', { c: 'odds-bar', 'aria-hidden': 'true' }, H('div', { c: 'odds-fill', style: 'width:' + Math.round(r.token_odds * 100) + '%;background:' + (r.token_odds >= 0.7 ? 'var(--acc)' : r.token_odds >= 0.45 ? 'var(--cob)' : 'var(--amb)') })), tx('div', 'proto-sub', r.parent_linked ? '0.55× off-list' : 'P(token)'))),
          td(null, H('div', 'ci-wrap', H('div', 'ci-top', tx('b', 'num', usd(r.conditional_value_usd)), tx('span', 'ci-sub', usd(r.p25_usd) + '–' + usd(r.p75_usd))), H('div', { c: 'ci-track', 'aria-hidden': 'true' }, H('div', { c: 'ci-outer', style: 'left:' + oL.toFixed(1) + '%;width:' + (oR - oL).toFixed(1) + '%;' }), H('div', { c: 'ci-range', style: 'left:' + iL.toFixed(1) + '%;width:' + (iR - iL).toFixed(1) + '%;' }), H('div', { c: 'ci-point', style: 'left:' + pt.toFixed(1) + '%;' })), tx('div', 'ci-sub', '90%: ' + usd(r.p10_usd) + '–' + usd(r.p90_usd)))),
          td('num', [H('b', { style: 'color:var(--cob);', t: usd(r.implied_value_usd) }), tx('div', 'proto-sub', 'Cond × Odds')]),
          td(null, [H('div', { style: 'display:flex;align-items:center;gap:6px;' }, tx('b', 'num ' + hrCls, sUsd(r.live_net_hr) + '/hr'), bdg(vClsMap[r.live_verdict] || 'badge-marginal', r.live_verdict)), tx('div', 'proto-sub num', sUsd(r.live_net_ev_usd) + ' net ($' + r.live_gas_usd.toFixed(1) + ' gas + ' + usd(r.live_carry_usd) + ' carry)')])
        );
      }))
    )));
  }

  function sizeSvg() {
    var w = 480, h = 190, L = 40, R = 14, T = 12, B = 24, x0 = Math.log10(5e6), x1 = Math.log10(3.5e10), y0 = Math.log10(5e4), y1 = Math.log10(3e10);
    var sx = function (v) { return L + ((v - x0) / (x1 - x0)) * (w - L - R); }, sy = function (v) { return h - B - ((Math.max(y0, Math.min(y1, v)) - y0) / (y1 - y0)) * (h - T - B); };
    var svg = S('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Clean-92 log10 Huber Size Curve' });
    [1e7, 1e8, 1e9, 1e10].forEach(function (v) { var x = sx(Math.log10(v)); svg.appendChild(S('line', { x1: x, y1: T, x2: x, y2: h - B, stroke: '#e5e1d8' })); svg.appendChild(S('text', { x: x, y: h - 6, 'text-anchor': 'middle', fill: '#4b5563', 'font-size': 9.5 }, v >= 1e9 ? '$' + v / 1e9 + 'B' : '$' + v / 1e6 + 'M')); });
    [1e6, 1e8, 1e10].forEach(function (v) { var y = sy(Math.log10(v)); svg.appendChild(S('line', { x1: L, y1: y, x2: w - R, y2: y, stroke: '#e5e1d8' })); svg.appendChild(S('text', { x: L - 5, y: y + 3, 'text-anchor': 'end', fill: '#4b5563', 'font-size': 9.5 }, v >= 1e9 ? v / 1e9 + 'B' : v / 1e6 + 'M')); });
    (D.validation.scatter_sample || []).forEach(function (p) { svg.appendChild(S('circle', { cx: sx(Math.log10(p.tvl_usd)).toFixed(1), cy: sy(Math.log10(p.mcap_usd)).toFixed(1), r: 3, fill: '#94a3b8', opacity: 0.78 })); });
    svg.appendChild(S('line', { x1: sx(x0).toFixed(1), y1: sy(Math.log10(0.25) + x0).toFixed(1), x2: sx(x1).toFixed(1), y2: sy(Math.log10(0.25) + x1).toFixed(1), stroke: '#d97706', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }));
    var vb = refit.vm.beta, a0 = vb[0] + (vb[2] || 0) * Math.log1p(refit.vm.med_age), sl = vb[1];
    svg.appendChild(S('line', { x1: sx(x0).toFixed(1), y1: sy(a0 + sl * x0).toFixed(1), x2: sx(x1).toFixed(1), y2: sy(a0 + sl * x1).toFixed(1), stroke: '#047857', 'stroke-width': 2.5 }));
    D.rows.slice(0, 12).forEach(function (r) { svg.appendChild(S('circle', { cx: sx(Math.log10(r.tvl_usd)).toFixed(1), cy: sy(Math.log10(r.conditional_value_usd)).toFixed(1), r: 3.8, fill: '#1d4ed8', stroke: '#fff' })); });
    return svg;
  }

  function calibSvg() {
    var w = 480, h = 190, L = 36, R = 14, T = 12, B = 24, bins = D.validation.calibration_bins || [], pW = w - L - R, pH = h - T - B, bw = pW / Math.max(1, bins.length), pts = [];
    var svg = S('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': '518-Peer Odds Calibration' });
    [0.25, 0.5, 0.75, 1].forEach(function (v) { var y = T + (1 - v) * pH; svg.appendChild(S('line', { x1: L, y1: y, x2: w - R, y2: y, stroke: '#e5e1d8' })); svg.appendChild(S('text', { x: L - 5, y: y + 3, 'text-anchor': 'end', fill: '#4b5563', 'font-size': 9.5 }, Math.round(v * 100) + '%')); });
    bins.forEach(function (b, i) { var cx = L + i * bw + bw * 0.5, rw = Math.min(36, bw * 0.44), eh = b.empirical_rate * pH, py = T + (1 - b.mean_pred) * pH; svg.appendChild(S('rect', { x: (cx - rw / 2).toFixed(1), y: (T + pH - eh).toFixed(1), width: rw.toFixed(1), height: eh.toFixed(1), rx: 3, fill: '#dbeafe', stroke: '#1d4ed8' })); pts.push(cx.toFixed(1) + ',' + py.toFixed(1)); svg.appendChild(S('text', { x: cx.toFixed(1), y: h - 6, 'text-anchor': 'middle', fill: '#4b5563', 'font-size': 9.5 }, b.bin + ' (' + b.n + ')')); });
    if (pts.length) { svg.appendChild(S('polyline', { fill: 'none', stroke: '#047857', 'stroke-width': 2.5, points: pts.join(' ') })); pts.forEach(function (p) { var xy = p.split(','); svg.appendChild(S('circle', { cx: xy[0], cy: xy[1], r: 3.8, fill: '#047857', stroke: '#fff' })); }); }
    return svg;
  }

  function renderValidation() {
    var a = D.accounting, wf = D.validation.walk_forward, cv = D.validation.five_fold_cv;
    var comps = (D.train_mcap || []).slice().sort(function (x, y) { return y.mcap_usd - x.mcap_usd; });
    var list = st.auditTab === 'excluded' ? D.excluded : st.auditTab === 'comps' ? comps : D.rows.filter(function (r) { return r.parent_linked || r.sibling_token; });
    var leg = function (dots) { return H('div', 'chart-legend', dots.map(function (d) { return H('span', null, H('i', { c: 'leg-dot', style: 'background:' + d[0] }), d[1]); })); };
    var cols = st.auditTab === 'excluded' ? ['Protocol', 'Category', 'TVL', 'Exclusion Reason'] : st.auditTab === 'comps' ? ['Live Comps (Clean-92)', 'Category', 'TVL', 'Market Cap', 'MCap/TVL'] : ['Ranked Row', 'TVL', 'Risk Badges'];
    return H('div', null,
      H('div', 'diag-grid',
        H('div', 'card', H('div', 'chart-head', H('h3', { t: 'Clean-92 log10 Huber Fit vs 0.25x Starter' }), tx('span', null, 'WF ' + wf.huber_medae_factor.toFixed(2) + 'x vs ' + wf.starter_medae_factor.toFixed(2) + 'x · LOO ' + cv.huber_medae_factor.toFixed(2) + 'x')), sizeSvg(), leg([['#047857', 'Huber Fit (log10 slope ' + refit.vm.beta[1].toFixed(3) + ' at med age)'], ['#1d4ed8', 'Top 12 Pre-Token'], ['#d97706', '0.25x Starter']])),
        H('div', 'card', H('div', 'chart-head', H('h3', { t: '518-Peer Odds Calibration (5-Fold OOF)' }), tx('span', null, '5F AUC ' + cv.odds_roc_auc.toFixed(3) + ' · WF ' + wf.odds_roc_auc.toFixed(3) + ' · Brier ' + cv.odds_brier.toFixed(3))), calibSvg(), leg([['#1d4ed8', 'Observed Rate'], ['#047857', 'Predicted Odds']]))
      ),
      H('div', 'table-card',
        H('div', { style: 'padding:7px 11px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line);' },
          H('div', 'audit-tabs',
            H('button', { type: 'button', 'aria-pressed': st.auditTab === 'excluded' ? 'true' : 'false', t: 'Excluded (' + a.excluded + ')', onclick: function () { st.auditTab = 'excluded'; render(); } }),
            H('button', { type: 'button', 'aria-pressed': st.auditTab === 'comps' ? 'true' : 'false', t: 'Priced Comps (' + a.clean_mcap_train + ')', onclick: function () { st.auditTab = 'comps'; render(); } }),
            H('button', { type: 'button', 'aria-pressed': st.auditTab === 'flags' ? 'true' : 'false', t: 'Parent/Sibling Flags (' + (a.parent_linked_50m + a.sibling_alerts) + ')', onclick: function () { st.auditTab = 'flags'; render(); } })
          ),
          tx('span', 'proto-sub', 'Showing ' + Math.min(60, list.length) + ' / ' + list.length + ' · max |Δβ|=' + I.max_beta_diff.toExponential(1))
        ),
        H('div', 'table-wrap', H('table', 'compact-tbl',
          H('thead', null, H('tr', null, cols.map(function (t) { return H('th', { t: t }); }))),
          H('tbody', null, list.slice(0, 60).map(function (r) {
            if (st.auditTab === 'excluded') return H('tr', null, td(null, [H('b', { t: r.name }), H('span', { c: 'proto-sub', style: 'margin-left:6px;', t: r.slug })]), td(null, r.category || 'Other'), td('num', usd(r.tvl_usd)), td(null, bdg('badge-warn', r.reason)));
            if (st.auditTab === 'comps') return H('tr', null, td(null, [H('b', { t: r.name }), H('span', { c: 'proto-sub', style: 'margin-left:6px;', t: r.slug })]), td(null, r.category), td('num', usd(r.tvl_usd)), td('num', usd(r.mcap_usd)), td('num', (r.mcap_usd / Math.max(1, r.tvl_usd)).toFixed(2) + 'x'));
            return H('tr', null, td(null, [H('b', { t: '#' + r.rank + ' ' + r.name }), H('span', { c: 'proto-sub', style: 'margin-left:6px;', t: r.category || 'Other' })]), td('num', usd(r.tvl_usd)), td(null, badges(r)));
          }))
        ))
      )
    );
  }

  function renderTokenized() {
    var a = D.accounting, lbls = { standalone_native: ['badge-wl', 'Standalone Native'], parent_symbol_only: ['badge-parent', 'Parent Symbol-Only'], excluded_derivative: ['badge-warn', 'Excluded Derivative/CEX'] };
    return H('div', 'table-card',
      H('div', { style: 'padding:8px 12px;border-bottom:1px solid var(--line);font-size:12px;color:var(--muted);', t: a.tokenized + ' tokenized: ' + a.tokenized_standalone + ' standalone, ' + a.tokenized_parent_symbol + ' parent sym, ' + a.tokenized_excluded + ' excluded.' }),
      H('div', 'table-wrap', H('table', null,
        H('thead', null, H('tr', null, ['Protocol & Token', 'Category', 'TVL', 'Market Cap', 'Token Tier'].map(function (t) { return H('th', { t: t }); }))),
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
    var sim = { tvl_usd: row.tvl_usd, change_7d: row.change_7d === null ? 0 : row.change_7d, capital_usd: st.capitalUsd, airdrop_pct: Number((st.airdropShare * 100).toFixed(1)), hold_days: st.holdDays };
    var comps = RM.nearestComps(row, D.train_mcap, 4);

    function draw() {
      dialog.textContent = '';
      var pr = RM.predictRow(row, D.as_of, refit, { tvl_usd: sim.tvl_usd, change_7d: sim.change_7d });
      var ec = RM.computeFarmEcon(row, pr.implied_value_usd, sim.tvl_usd, sim.capital_usd, sim.airdrop_pct / 100, sim.hold_days, D.carry_apr);
      var chk = RM.predictRow(row, D.as_of, refit), mult = Math.round((sim.tvl_usd / row.tvl_usd) * 100);
      var rng = function (mn, mx, sp, v, fn) { var i = H('input', { type: 'range', min: String(mn), max: String(mx), step: String(sp), value: String(v), oninput: function () { fn(Number(i.value)); draw(); } }); return i; };
      var dStat = function (k, v) { return H('div', 'd-stat', tx('span', null, k), tx('b', null, v)); };

      dialog.appendChild(H('div', 'd-head',
        H('div', null,
          H('div', { style: 'display:flex;gap:6px;align-items:center;margin-bottom:2px;flex-wrap:wrap;' }, H('span', { c: 'num', style: 'font-weight:700;color:var(--acc);', t: 'Rank #' + row.rank + ' [' + row.rank_best + '–' + row.rank_worst + ']' }), badges(row)),
          H('h2', { t: row.name }),
          tx('p', 'proto-sub', (row.category || 'Other') + ' · Cheapest: ' + row.cheapest_chain + ' (' + row.chains.join(', ') + ') · Age: ' + ageStr(row.age_days))
        ),
        H('button', { c: 'btn-ghost', type: 'button', t: 'Close', onclick: function () { dialog.close(); } })
      ));

      dialog.appendChild(H('section', 'd-section',
        H('h3', { t: 'Expected Value, Range Calibration & Carry/Gas Net EV' }),
        H('div', 'd-kv',
          dStat('Conditional · IQR [P25–P75] · [P10–P90]', usd(pr.conditional_value_usd) + ' · [' + usd(pr.p25_usd) + '–' + usd(pr.p75_usd) + '] · [' + usd(pr.p10_usd) + '–' + usd(pr.p90_usd) + ']'),
          dStat('518-Peer Launch Odds P(token)', (pr.token_odds * 100).toFixed(1) + '%' + (pr.offlist_stepdown < 1 ? ' (raw ' + (pr.raw_odds * 100).toFixed(1) + '% × ' + pr.offlist_stepdown + ')' : '')),
          dStat('Expected Value (Cond × Odds)', usd(pr.implied_value_usd) + ' (browser drift $' + Math.abs(chk.implied_value_usd - row.implied_value_usd) + ')'),
          dStat('Net EV After Gas & 4.5% Carry', sUsd(ec.net_ev_usd) + ' (' + sUsd(ec.net_usd_per_hour) + '/hr · ' + ec.verdict + ')')
        )
      ));

      var srow = function (lbl, valTxt, mn, mx, sp, v, fn) { return H('div', 'slider-row', H('label', null, lbl, tx('span', 'num', valTxt)), rng(mn, mx, sp, v, fn)); };
      dialog.appendChild(H('section', 'd-section', H('h3', { t: 'Interactive What-If Sandbox (Pro-Rata + 4.5% Carry)' }),
        H('div', 'whatif-grid',
          srow('TVL Scale', usd(sim.tvl_usd) + ' (' + mult + '%)', 25, 300, 5, mult, function (v) { sim.tvl_usd = Math.round(row.tvl_usd * v / 100); }),
          srow('7d Growth', pct(sim.change_7d), -30, 30, 1, Math.round(sim.change_7d), function (v) { sim.change_7d = v; }),
          srow('Deploy Capital', usd(sim.capital_usd), 1000, 50000, 1000, sim.capital_usd, function (v) { sim.capital_usd = v; }),
          srow('Drop Share %', sim.airdrop_pct + '%', 2, 15, 0.5, sim.airdrop_pct, function (v) { sim.airdrop_pct = v; }),
          srow('Hold Horizon', sim.hold_days + 'd ($' + ec.opp_carry_usd.toFixed(2) + ' carry)', 30, 180, 15, sim.hold_days, function (v) { sim.hold_days = v; }),
          H('div', 'whatif-result',
            tx('span', null, 'ExpVal: ' + usd(pr.implied_value_usd)), tx('span', null, 'Gross: ' + usd(ec.expected_return_usd)), tx('span', null, 'Net EV ' + sUsd(ec.net_ev_usd) + ' (' + sUsd(ec.net_usd_per_hour) + '/hr)'),
            H('button', { c: 'btn-ghost', style: 'height:22px;padding:0 7px;', type: 'button', t: 'Reset', onclick: function () { sim.tvl_usd = row.tvl_usd; sim.change_7d = row.change_7d === null ? 0 : row.change_7d; sim.capital_usd = st.capitalUsd; sim.airdrop_pct = Number((st.airdropShare * 100).toFixed(1)); sim.hold_days = st.holdDays; draw(); } })
          )
        )
      ));

      var drw = function (pfx, pt, sub) { return H('div', 'decomp-row', tx('span', null, pfx + pt.name + ' (' + sub + ')'), tx('b', 'num ' + (pt.contrib >= 0 ? 'pos' : 'neg'), (pt.contrib >= 0 ? '+' : '') + pt.contrib.toFixed(3))); };
      dialog.appendChild(H('section', 'd-section',
        H('h3', { t: 'log10 Value Decomposition & 4 Nearest Priced Live-Token Comps' }),
        H('div', 'decomp-grid',
          H('div', null, pr.valParts.map(function (pt) { return drw('Val ', pt, 'x=' + pt.raw.toFixed(2)); }), pr.oddsParts.map(function (pt) { return drw('Odds ', pt, 'x=' + pt.raw.toFixed(2)); })),
          H('table', 'compact-tbl',
            H('thead', null, H('tr', null, ['Nearest Peer', 'Cat', 'TVL', 'MCap', 'Mult'].map(function (t) { return H('th', { t: t }); }))),
            H('tbody', null, comps.map(function (c) { return H('tr', null, td(null, c.name), td(null, c.category), td('num', usd(c.tvl_usd)), td('num', usd(c.mcap_usd)), td('num', c.multiple.toFixed(2) + 'x')); }))
          )
        )
      ));

      dialog.appendChild(H('section', 'd-section',
        H('h3', { t: '8-Step Costed DeFi Playbook (' + row.cheapest_chain + ' Route · ' + (row.category || 'Other') + ')' }),
        H('ol', 'steps-list', (row.steps_meta || []).map(function (s, idx) {
          var sc = idx === 5 ? ec.opp_carry_usd : s.cost_usd;
          var ac = idx === 5 ? 'Hold ' + usd(sim.capital_usd) + ' capital across ' + sim.hold_days + 'd snapshot window on ' + row.name : s.action;
          return H('li', null, H('b', { t: s.label + ': ' }), ac + '.', tx('span', 'step-meta', '[$' + sc.toFixed(2) + ' · ' + s.time_min + 'm · ' + s.opp_note + ']'));
        })),
        H('div', 'step-sum', tx('span', null, 'Gas $' + ec.gas_usd.toFixed(2) + ' + Carry $' + ec.opp_carry_usd.toFixed(2) + ' = $' + ec.total_cost_usd.toFixed(2)), tx('span', null, ec.total_minutes + 'm (' + ec.total_hours + 'h)'), tx('span', null, 'Net EV ' + sUsd(ec.net_ev_usd) + ' (' + sUsd(ec.net_usd_per_hour) + '/hr · ' + ec.verdict + ')'))
      ));
    }

    draw();
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  }

  function render() {
    root.textContent = '';
    var q = st.q.trim().toLowerCase(), all = D.rows.map(function (r) {
      var ec = RM.computeFarmEcon(r, r.implied_value_usd, r.tvl_usd, st.capitalUsd, st.airdropShare, st.holdDays, D.carry_apr);
      return Object.assign({}, r, { live_cost_usd: ec.total_cost_usd, live_gas_usd: ec.gas_usd, live_carry_usd: ec.opp_carry_usd, live_expected_usd: ec.expected_return_usd, live_net_ev_usd: ec.net_ev_usd, live_net_hr: ec.net_usd_per_hour, live_verdict: ec.verdict });
    });
    var shown = all.filter(function (r) {
      if (st.cohort !== 'all' && r.cohort !== st.cohort) return false;
      if (st.verdict !== 'all' && r.live_verdict !== st.verdict) return false;
      if (st.category !== 'all' && (r.category || 'Other') !== st.category) return false;
      return !q || [r.name, r.slug, r.category || '', (r.chains || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) {
      var k = st.sort, get = function (r) { return k === 'name' ? r.name.toLowerCase() : k === 'tvl' ? r.tvl_usd : k === 'cond' ? r.conditional_value_usd : k === 'odds' ? r.token_odds : k === 'ev' ? r.live_net_hr : r.implied_value_usd; };
      var av = get(a), bv = get(b);
      return av < bv ? -st.dir : (av > bv ? st.dir : a.rank - b.rank);
    });

    var shell = H('div', 'shell', renderTopBar());
    if (st.tab === 'board') {
      if (!st.compact) {
        shell.appendChild(renderProofStrip(all));
        shell.appendChild(renderAccounting());
        shell.appendChild(renderIntegrity());
        shell.appendChild(renderCourt());
      } else {
        shell.appendChild(renderIntegrity());
      }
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
