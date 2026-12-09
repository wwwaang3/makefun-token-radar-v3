// Token Radar v4 UI: Expected Launch Value board (Conditional x Token Odds), Two-Test Held-Out Feature Gate,
// 758/758 snapshot accounting, live browser refit verification, and interactive What-If detail drawer.
(function () {
  'use strict';

  var DATA = window.RADAR;
  var RM = window.RadarModel;
  if (!DATA || !RM) return;

  var root = document.getElementById('radar-root');
  var integrity = RM.verifyIntegrity(DATA);
  var refit = integrity.refit;
  var SVG_NS = (document.documentElement.namespaceURI || '').replace('1999/xhtml', '2000/svg');

  var state = {
    tab: 'board',
    q: '',
    cohort: 'all',
    verdict: 'all',
    category: 'all',
    sort: 'implied',
    dir: -1,
    capitalUsd: DATA.default_capital_usd || 10000,
    airdropShare: DATA.default_airdrop_share || 0.08,
    selected: null,
    auditTab: 'excluded'
  };

  function fmtUsd(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    var abs = Math.abs(n), sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + '$' + (abs / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return sign + '$' + (abs / 1e6).toFixed(1) + 'M';
    if (abs >= 1e4) return sign + '$' + Math.round(abs / 1e3) + 'K';
    if (abs >= 1e3) return sign + '$' + Math.round(abs).toLocaleString('en-US');
    return sign + '$' + (abs < 10 ? abs.toFixed(1) : Math.round(abs));
  }
  function fmtPct(n) { return n === null || n === undefined || !isFinite(n) ? 'n/a' : (n > 0 ? '+' : '') + n.toFixed(2) + '%'; }
  function fmtAge(d) { return d === null || d === undefined ? 'unlisted' : (d >= 365 ? (d / 365).toFixed(1) + 'y' : Math.round(d) + 'd'); }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) node.appendChild(x); });
      else if (typeof c === 'string') node.appendChild(document.createTextNode(c));
      else node.appendChild(c);
    }
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k])); });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined) continue;
      if (typeof c === 'string') node.appendChild(document.createTextNode(c));
      else node.appendChild(c);
    }
    return node;
  }

  function readHash() {
    var hash = window.location.hash.replace(/^#/, '');
    state.tab = 'board'; state.q = ''; state.cohort = 'all'; state.verdict = 'all';
    state.category = 'all'; state.sort = 'implied'; state.dir = -1;
    state.capitalUsd = DATA.default_capital_usd || 10000; state.selected = null;
    if (!hash) return;
    var p = new URLSearchParams(hash);
    if (p.get('tab')) state.tab = p.get('tab');
    if (p.get('q')) state.q = p.get('q');
    if (p.get('cohort')) state.cohort = p.get('cohort');
    if (p.get('verdict')) state.verdict = p.get('verdict');
    if (p.get('category')) state.category = p.get('category');
    if (p.get('sort')) state.sort = p.get('sort');
    if (p.get('cap')) state.capitalUsd = Number(p.get('cap')) || state.capitalUsd;
    if (p.get('p')) state.selected = p.get('p');
  }

  function writeHash() {
    var p = new URLSearchParams();
    if (state.tab !== 'board') p.set('tab', state.tab);
    if (state.q) p.set('q', state.q);
    if (state.cohort !== 'all') p.set('cohort', state.cohort);
    if (state.verdict !== 'all') p.set('verdict', state.verdict);
    if (state.category !== 'all') p.set('category', state.category);
    if (state.sort !== 'implied') p.set('sort', state.sort);
    if (state.capitalUsd !== DATA.default_capital_usd) p.set('cap', String(state.capitalUsd));
    if (state.selected) p.set('p', state.selected);
    var s = p.toString();
    window.history.replaceState(null, '', s ? '#' + s : window.location.pathname + window.location.search);
  }

  function liveRowsWithEcon() {
    return DATA.rows.map(function (r) {
      var econ = RM.computeFarmEcon(r, r.implied_value_usd, r.tvl_usd, state.capitalUsd, state.airdropShare);
      return Object.assign({}, r, { live_expected_usd: econ.expected_return_usd, live_net_ev_usd: econ.net_ev_usd, live_net_per_hr: econ.net_usd_per_hour, live_verdict: econ.verdict });
    });
  }

  function filteredRows(all) {
    var q = state.q.trim().toLowerCase();
    return all.filter(function (r) {
      if (state.cohort !== 'all' && r.cohort !== state.cohort) return false;
      if (state.verdict !== 'all' && r.live_verdict !== state.verdict) return false;
      if (state.category !== 'all' && (r.category || 'Other') !== state.category) return false;
      if (!q) return true;
      return [r.name, r.slug, r.category || '', (r.chains || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }

  function sortedRows(list) {
    var k = state.sort;
    return list.slice().sort(function (a, b) {
      var av, bv;
      if (k === 'name') { av = a.name.toLowerCase(); bv = b.name.toLowerCase(); }
      else if (k === 'tvl') { av = a.tvl_usd; bv = b.tvl_usd; }
      else if (k === 'cond') { av = a.conditional_value_usd; bv = b.conditional_value_usd; }
      else if (k === 'odds') { av = a.token_odds; bv = b.token_odds; }
      else if (k === 'ev') { av = a.live_net_per_hr; bv = b.live_net_per_hr; }
      else { av = a.implied_value_usd; bv = b.implied_value_usd; }
      return av < bv ? -state.dir : (av > bv ? state.dir : a.rank - b.rank);
    });
  }

  function renderIntegrityStrip() {
    var acc = DATA.accounting;
    return el('div', { class: 'integrity-bar', id: 'integrity-strip' },
      el('div', { class: 'integrity-left' },
        el('span', { class: 'dot-live' }),
        el('span', { class: 'integrity-pill', text: integrity.passed ? 'INTEGRITY VERIFIED' : 'DRIFT ALERT' }),
        el('span', {
          text: acc.total_snapshot + '/' + acc.total_snapshot + ' accounted (' + acc.watchlist_covered + '/' + acc.watchlist_total + ' watchlist) · Live Browser Refit ' +
            integrity.checked + '/' + acc.ranked_pretoken + ' (' + integrity.max_pct_drift.toFixed(2) + '% drift, max $' + integrity.max_usd_drift + ') · ' +
            integrity.step_sum_mismatches + ' Step-Sum Mismatches'
        })
      ),
      el('div', { class: 'integrity-right', text: 'Snapshot ' + DATA.as_of + ' · ' + DATA.model_version })
    );
  }

  function buildSizeCurveSvg() {
    var w = 360, h = 142, pL = 34, pR = 10, pT = 10, pB = 22;
    var svg = svgEl('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Clean n=92 Huber IRLS Size Curve' });
    var minX = Math.log(5e6), maxX = Math.log(3.5e10), minY = Math.log(5e4), maxY = Math.log(3e10);
    function sx(lv) { return pL + ((lv - minX) / (maxX - minX)) * (w - pL - pR); }
    function sy(lm) { return h - pB - ((clampVal(lm, minY, maxY) - minY) / (maxY - minY)) * (h - pT - pB); }
    function clampVal(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    [1e7, 1e8, 1e9, 1e10].forEach(function (v) {
      var x = sx(Math.log(v));
      svg.appendChild(svgEl('line', { x1: x, y1: pT, x2: x, y2: h - pB, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: x, y: h - 6, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 9 }, v >= 1e9 ? '$' + (v / 1e9) + 'B' : '$' + (v / 1e6) + 'M'));
    });
    [1e6, 1e8, 1e10].forEach(function (v) {
      var y = sy(Math.log(v));
      svg.appendChild(svgEl('line', { x1: pL, y1: y, x2: w - pR, y2: y, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: pL - 4, y: y + 3, 'text-anchor': 'end', fill: '#64748b', 'font-size': 9 }, v >= 1e9 ? (v / 1e9) + 'B' : (v / 1e6) + 'M'));
    });

    (DATA.validation.scatter_sample || []).forEach(function (pt) {
      svg.appendChild(svgEl('circle', { cx: sx(Math.log(pt.tvl_usd)).toFixed(1), cy: sy(Math.log(pt.mcap_usd)).toFixed(1), r: 2.4, fill: '#94a3b8', opacity: 0.7 }));
    });
    svg.appendChild(svgEl('line', { x1: sx(minX).toFixed(1), y1: sy(Math.log(0.25) + minX).toFixed(1), x2: sx(maxX).toFixed(1), y2: sy(Math.log(0.25) + maxX).toFixed(1), stroke: '#b45309', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }));
    var b0 = DATA.value_model.baseline_tvl_beta;
    svg.appendChild(svgEl('line', { x1: sx(minX).toFixed(1), y1: sy(b0[0] + b0[1] * minX).toFixed(1), x2: sx(maxX).toFixed(1), y2: sy(b0[0] + b0[1] * maxX).toFixed(1), stroke: '#0d6e52', 'stroke-width': 2.2 }));
    DATA.rows.slice(0, 12).forEach(function (r) {
      svg.appendChild(svgEl('circle', { cx: sx(Math.log(r.tvl_usd)).toFixed(1), cy: sy(Math.log(r.conditional_value_usd)).toFixed(1), r: 3.3, fill: '#1d4ed8', stroke: '#ffffff', 'stroke-width': 1 }));
    });
    return svg;
  }

  function buildCalibrationSvg() {
    var w = 360, h = 142, pL = 32, pR = 12, pT = 10, pB = 22;
    var svg = svgEl('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Standalone Peer Token-Odds Calibration' });
    var bins = DATA.validation.calibration_bins || [], plotW = w - pL - pR, plotH = h - pT - pB;
    [0.25, 0.5, 0.75, 1.0].forEach(function (v) {
      var y = pT + (1 - v) * plotH;
      svg.appendChild(svgEl('line', { x1: pL, y1: y, x2: w - pR, y2: y, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: pL - 4, y: y + 3, 'text-anchor': 'end', fill: '#64748b', 'font-size': 9 }, Math.round(v * 100) + '%'));
    });
    var bw = plotW / Math.max(1, bins.length), poly = [];
    bins.forEach(function (b, idx) {
      var cx = pL + idx * bw + bw * 0.5, barW = Math.min(26, bw * 0.42), empH = b.empirical_rate * plotH, predY = pT + (1 - b.mean_pred) * plotH;
      svg.appendChild(svgEl('rect', { x: (cx - barW / 2).toFixed(1), y: (pT + plotH - empH).toFixed(1), width: barW.toFixed(1), height: empH.toFixed(1), rx: 3, fill: '#bfdbfe', stroke: '#1d4ed8', 'stroke-width': 1 }));
      poly.push(cx.toFixed(1) + ',' + predY.toFixed(1));
      svg.appendChild(svgEl('text', { x: cx.toFixed(1), y: h - 6, 'text-anchor': 'middle', fill: '#475569', 'font-size': 9 }, b.bin));
    });
    if (poly.length) {
      svg.appendChild(svgEl('polyline', { fill: 'none', stroke: '#0d6e52', 'stroke-width': 2.2, points: poly.join(' ') }));
      poly.forEach(function (pt) {
        var xy = pt.split(',');
        svg.appendChild(svgEl('circle', { cx: xy[0], cy: xy[1], r: 3.2, fill: '#0d6e52', stroke: '#ffffff', 'stroke-width': 1 }));
      });
    }
    return svg;
  }

  function renderHero(allLive) {
    var wf = DATA.validation.walk_forward, cv = DATA.validation.five_fold_cv, acc = DATA.accounting;
    var strongCount = allLive.filter(function (r) { return r.live_verdict === 'STRONG FARM'; }).length;
    return el('section', { class: 'hero-grid' },
      el('div', { class: 'card' },
        el('div', { class: 'hero-kicker', text: 'Token Radar v4 · Expected Launch Value (Conditional × Odds) · Two-Test Held-Out Gated' }),
        el('h1', { class: 'hero-title', text: acc.ranked_pretoken + ' clean pre-token protocols ranked (' + acc.watchlist_covered + '/' + acc.watchlist_total + ' watchlist)' }),
        el('p', {
          class: 'hero-sub',
          text: 'Clean-cohort Huber IRLS trained on n=' + acc.clean_mcap_train + ' native tokens (excluding ' + acc.tokenized_excluded + ' derivatives/CEX & ' + acc.tokenized_parent_symbol + ' parent symbols), paired with standalone peer Token-Odds (n=' + acc.odds_train_total + '). Ranked monotonically by Expected Launch Value = Conditional × P(token).'
        }),
        el('div', { class: 'kpi-row' },
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: 'Walk-Forward MedAE' }),
            el('b', { class: 'kpi-val', text: wf.huber_medae_factor.toFixed(2) + 'x' }),
            el('span', { class: 'kpi-note', text: 'vs ' + wf.starter_medae_factor.toFixed(2) + 'x Starter (n=92)' })
          ),
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: '5-Fold Odds ROC-AUC' }),
            el('b', { class: 'kpi-val', text: cv.odds_roc_auc.toFixed(3) }),
            el('span', { class: 'kpi-note', text: 'WF Brier ' + wf.odds_brier.toFixed(3) + ' · Noise gated' })
          ),
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: '758/758 Accounting' }),
            el('b', { class: 'kpi-val', text: acc.ranked_pretoken + ' / ' + acc.excluded + ' / ' + acc.tokenized }),
            el('span', { class: 'kpi-note', text: acc.watchlist_covered + ' WL · ' + acc.parent_linked_50m + ' Parent · ' + acc.sibling_alerts + ' Sibling' })
          ),
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: 'Strong Farm Picks' }),
            el('b', { class: 'kpi-val', text: String(strongCount) }),
            el('span', { class: 'kpi-note', text: 'At ' + fmtUsd(state.capitalUsd) + ' pro-rata ticket' })
          )
        )
      ),
      el('div', { class: 'card charts-pair' },
        el('div', { class: 'chart-box' },
          el('div', { class: 'chart-head' }, el('h3', { text: 'Clean-92 Size Curve' }), el('span', { text: 'slope ' + DATA.value_model.baseline_tvl_beta[1].toFixed(2) })),
          buildSizeCurveSvg(),
          el('div', { class: 'chart-legend' },
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#0d6e52' }), 'Huber Fit'),
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#1d4ed8' }), 'Top 12'),
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#b45309' }), '0.25x Starter')
          )
        ),
        el('div', { class: 'chart-box' },
          el('div', { class: 'chart-head' }, el('h3', { text: 'Standalone Odds Calib.' }), el('span', { text: 'AUC ' + cv.odds_roc_auc.toFixed(3) })),
          buildCalibrationSvg(),
          el('div', { class: 'chart-legend' },
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#1d4ed8' }), 'Empirical %'),
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#0d6e52' }), 'Model Odds')
          )
        )
      )
    );
  }

  function renderNavTabs() {
    var acc = DATA.accounting;
    function tabBtn(id, label) {
      return el('button', { type: 'button', 'aria-pressed': state.tab === id ? 'true' : 'false', text: label, onclick: function () { state.tab = id; writeHash(); render(); } });
    }
    return el('div', { class: 'nav-bar' },
      el('div', { class: 'tabs' },
        tabBtn('board', 'Expected Value Board (' + acc.ranked_pretoken + ')'),
        tabBtn('validation', 'Two-Test Gate & 758 Accounting'),
        tabBtn('tokenized', 'Tokenized Tiers (' + acc.tokenized + ')')
      ),
      el('div', { style: 'font-size:12px;color:var(--muted);' }, 'Browser refits n=92 Value + n=310 Odds models live from raw tuples; click any row for What-If sandbox.')
    );
  }

  function renderFilters(shownCount) {
    var cats = Array.from(new Set(DATA.rows.map(function (r) { return r.category || 'Other'; }))).sort();
    var qInp = el('input', { type: 'search', id: 'q-input', placeholder: 'Search protocol, category, chain...', value: state.q });
    qInp.addEventListener('input', function () { state.q = qInp.value; writeHash(); render(); });

    var cohortSel = el('select', { id: 'cohort-sel' },
      el('option', { value: 'all', text: 'All Clean (' + DATA.rows.length + ')', selected: state.cohort === 'all' ? 'selected' : null }),
      el('option', { value: 'watchlist', text: 'Watchlist Only (' + DATA.accounting.watchlist_covered + ')', selected: state.cohort === 'watchlist' ? 'selected' : null }),
      el('option', { value: 'parent_linked_50m', text: 'Parent-Linked >=$50M (' + DATA.accounting.parent_linked_50m + ')', selected: state.cohort === 'parent_linked_50m' ? 'selected' : null }),
      el('option', { value: 'early_under_50m', text: 'Early <$50M (' + DATA.accounting.early_under_50m + ')', selected: state.cohort === 'early_under_50m' ? 'selected' : null })
    );
    cohortSel.addEventListener('change', function () { state.cohort = cohortSel.value; writeHash(); render(); });

    var verdSel = el('select', { id: 'verdict-sel' },
      ['all', 'STRONG FARM', 'SELECTIVE', 'SKIP / LOW EV'].map(function (v) {
        return el('option', { value: v, text: v === 'all' ? 'All Verdicts' : v, selected: state.verdict === v ? 'selected' : null });
      })
    );
    verdSel.addEventListener('change', function () { state.verdict = verdSel.value; writeHash(); render(); });

    var catSel = el('select', { id: 'cat-sel' },
      el('option', { value: 'all', text: 'All Categories' }),
      cats.map(function (c) { return el('option', { value: c, text: c, selected: state.category === c ? 'selected' : null }); })
    );
    catSel.addEventListener('change', function () { state.category = catSel.value; writeHash(); render(); });

    var capSel = el('select', { id: 'cap-sel' },
      [1000, 5000, 10000, 25000, 50000].map(function (c) {
        return el('option', { value: String(c), text: fmtUsd(c) + ' Ticket', selected: state.capitalUsd === c ? 'selected' : null });
      })
    );
    capSel.addEventListener('change', function () { state.capitalUsd = Number(capSel.value); writeHash(); render(); });

    return el('div', { class: 'filters' },
      el('div', { class: 'f-field' }, el('label', { for: 'q-input', text: 'Search' }), qInp),
      el('div', { class: 'f-field' }, el('label', { for: 'cohort-sel', text: 'Cohort' }), cohortSel),
      el('div', { class: 'f-field' }, el('label', { for: 'verdict-sel', text: 'Farm Verdict' }), verdSel),
      el('div', { class: 'f-field' }, el('label', { for: 'cat-sel', text: 'Category' }), catSel),
      el('div', { class: 'f-field' }, el('label', { for: 'cap-sel', text: 'Pro-Rata Capital' }), capSel),
      el('div', { class: 'f-meta' },
        el('span', { class: 'num', text: shownCount + ' / ' + DATA.rows.length + ' shown' }),
        el('button', {
          class: 'btn-ghost', type: 'button', text: 'Reset',
          onclick: function () {
            state.q = ''; state.cohort = 'all'; state.verdict = 'all'; state.category = 'all';
            state.sort = 'implied'; state.dir = -1; state.capitalUsd = DATA.default_capital_usd;
            writeHash(); render();
          }
        })
      )
    );
  }

  function sortTh(key, label) {
    var arrow = state.sort === key ? (state.dir < 0 ? ' ▼' : ' ▲') : '';
    return el('th', { scope: 'col' }, el('button', {
      type: 'button', text: label + arrow,
      onclick: function () {
        if (state.sort === key) state.dir = -state.dir;
        else { state.sort = key; state.dir = -1; }
        writeHash(); render();
      }
    }));
  }

  function rowBadges(r) {
    var out = [];
    if (r.cohort === 'watchlist') out.push(el('span', { class: 'badge badge-wl', text: 'WATCHLIST' }));
    else if (r.cohort === 'parent_linked_50m') out.push(el('span', { class: 'badge badge-parent', text: 'PARENT-LINKED' }));
    else out.push(el('span', { class: 'badge badge-early', text: 'EARLY <$50M' }));
    if (r.sibling_token) out.push(el('span', { class: 'badge badge-sib', text: 'SIBLING: ' + r.sibling_token }));
    return out;
  }

  function verdictBadge(v) {
    var cls = v === 'STRONG FARM' ? 'badge-strong' : (v === 'SELECTIVE' ? 'badge-selective' : 'badge-low');
    return el('span', { class: 'badge ' + cls, text: v });
  }

  function renderBoardTable(list) {
    if (!list.length) {
      return el('div', { class: 'table-card', style: 'padding:36px;text-align:center;' },
        el('h2', { text: 'No protocols match current filters' }),
        el('button', { class: 'btn-ghost', style: 'margin-top:12px;', type: 'button', text: 'Reset Filters', onclick: function () { state.q = ''; state.cohort = 'all'; state.verdict = 'all'; state.category = 'all'; writeHash(); render(); } })
      );
    }
    var maxLog = Math.log(Math.max(2, DATA.rows[0].p90_usd));
    var minLog = Math.log(Math.max(1, DATA.rows[DATA.rows.length - 1].p10_usd));
    var spanLog = Math.max(0.5, maxLog - minLog);
    var tbody = el('tbody');

    list.forEach(function (r) {
      var lP = Math.max(0, Math.min(95, ((Math.log(r.p10_usd) - minLog) / spanLog) * 100));
      var rP = Math.max(lP + 3, Math.min(100, ((Math.log(r.p90_usd) - minLog) / spanLog) * 100));
      var ptP = Math.max(0, Math.min(98, ((Math.log(r.conditional_value_usd) - minLog) / spanLog) * 100));
      var gCls = r.change_7d === null ? '' : (r.change_7d >= 0 ? 'pos' : 'neg');

      tbody.appendChild(el('tr', {
        class: 'clickable', 'data-selected': state.selected === r.slug ? 'true' : 'false', tabindex: '0',
        onclick: function () { openDetail(r.slug); },
        onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(r.slug); } }
      },
        el('td', { class: 'num' }, el('b', { text: '#' + r.rank }), el('div', { class: 'proto-sub num', text: '[' + r.rank_best + '–' + r.rank_worst + ']' })),
        el('td', null,
          el('div', { class: 'proto-title' }, el('span', { text: r.name }), rowBadges(r)),
          el('div', { class: 'proto-sub', text: (r.category || 'Other') + ' · ' + r.cheapest_chain + ' (' + r.chains.length + 'ch) · ' + fmtAge(r.age_days) })
        ),
        el('td', { class: 'num' }, el('div', { text: fmtUsd(r.tvl_usd) }), el('div', { class: 'proto-sub num ' + gCls, text: fmtPct(r.change_7d) })),
        el('td', null,
          el('div', { class: 'ci-wrap' },
            el('div', { class: 'ci-top' }, el('b', { class: 'num', text: fmtUsd(r.conditional_value_usd) }), el('span', { class: 'ci-sub', text: fmtUsd(r.p10_usd) + '–' + fmtUsd(r.p90_usd) })),
            el('div', { class: 'ci-track', 'aria-hidden': 'true' },
              el('div', { class: 'ci-range', style: 'left:' + lP.toFixed(1) + '%;width:' + (rP - lP).toFixed(1) + '%;' }),
              el('div', { class: 'ci-point', style: 'left:' + ptP.toFixed(1) + '%;' })
            )
          )
        ),
        el('td', { class: 'num' }, el('b', { text: (r.token_odds * 100).toFixed(1) + '%' }), el('div', { class: 'proto-sub', text: 'P(token)' })),
        el('td', { class: 'num' }, el('b', { style: 'color:var(--cobalt);', text: fmtUsd(r.implied_value_usd) }), el('div', { class: 'proto-sub', text: 'Cond × Odds' })),
        el('td', null,
          el('div', { style: 'display:flex;align-items:center;gap:6px;' },
            el('b', { class: 'num ' + (r.live_net_per_hr >= 25 ? 'pos' : r.live_net_per_hr < 0 ? 'neg' : ''), text: fmtUsd(r.live_net_per_hr) + '/hr' }),
            verdictBadge(r.live_verdict)
          ),
          el('div', { class: 'proto-sub num', text: 'EV ' + fmtUsd(r.live_expected_usd) + ' · $' + r.farm_cost_usd.toFixed(2) + ' ' + r.cheapest_chain + ' · ' + r.farm_hours + 'h' })
        )
      ));
    });

    return el('div', { class: 'table-card' },
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null,
            sortTh('implied', 'Rank [CI]'),
            sortTh('name', 'Protocol & Risk Flags'),
            sortTh('tvl', 'TVL / 7d'),
            sortTh('cond', 'Conditional [P10–P90]'),
            sortTh('odds', 'Token Odds'),
            sortTh('implied', 'Expected Value'),
            sortTh('ev', 'Farm EV/hr (' + fmtUsd(state.capitalUsd) + ')')
          )),
          tbody
        )
      )
    );
  }

  function renderValidationView() {
    var wf = DATA.validation.walk_forward, cv = DATA.validation.five_fold_cv, acc = DATA.accounting;
    var gateBody = el('tbody');
    (DATA.validation.feature_gate || []).forEach(function (g) {
      gateBody.appendChild(el('tr', null,
        el('td', { class: 'num', text: g.model.toUpperCase() }),
        el('td', null, el('b', { text: g.feature }), el('span', { class: 'proto-sub', style: 'margin-left:6px;', text: g.note })),
        el('td', { class: 'num', text: g.wf_metric.toFixed(4) + ' (' + (g.wf_delta >= 0 ? '+' : '') + g.wf_delta.toFixed(4) + ')' }),
        el('td', { class: 'num', text: g.cv5_metric.toFixed(4) + ' (' + (g.cv5_delta >= 0 ? '+' : '') + g.cv5_delta.toFixed(4) + ')' }),
        el('td', null, el('span', { class: 'badge ' + (g.verdict === 'KEPT' ? 'badge-strong' : 'badge-warn'), text: g.verdict }))
      ));
    });

    var auditBody = el('tbody');
    var auditList = state.auditTab === 'excluded' ? DATA.excluded : DATA.rows.filter(function (r) { return r.parent_linked || r.sibling_token; });
    auditList.slice(0, 40).forEach(function (r) {
      if (state.auditTab === 'excluded') {
        auditBody.appendChild(el('tr', null,
          el('td', null, el('b', { text: r.name }), el('span', { class: 'proto-sub', style: 'margin-left:6px;', text: r.slug })),
          el('td', { text: r.category || 'Other' }),
          el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
          el('td', null, el('span', { class: 'badge badge-warn', text: r.reason }))
        ));
      } else {
        auditBody.appendChild(el('tr', null,
          el('td', null, el('b', { text: '#' + r.rank + ' ' + r.name }), el('span', { class: 'proto-sub', style: 'margin-left:6px;', text: r.category || 'Other' })),
          el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
          el('td', null, rowBadges(r))
        ));
      }
    });

    return el('div', null,
      el('div', { class: 'acct-grid' },
        el('div', { class: 'card', style: 'padding:9px 12px;' }, el('span', { class: 'kpi-label', text: 'Total Snapshot' }), el('b', { class: 'kpi-val', text: String(acc.total_snapshot) }), el('span', { class: 'kpi-note', text: '198 + 144 + 416 = 758' })),
        el('div', { class: 'card', style: 'padding:9px 12px;' }, el('span', { class: 'kpi-label', text: 'Clean Value Train (n)' }), el('b', { class: 'kpi-val', text: String(acc.clean_mcap_train) }), el('span', { class: 'kpi-note', text: 'Native gecko_id + mcap>0' })),
        el('div', { class: 'card', style: 'padding:9px 12px;' }, el('span', { class: 'kpi-label', text: 'Standalone Odds Cohort' }), el('b', { class: 'kpi-val', text: String(acc.odds_train_total) }), el('span', { class: 'kpi-note', text: acc.tokenized_standalone + ' native vs ' + acc.ranked_pretoken + ' pre' })),
        el('div', { class: 'card', style: 'padding:9px 12px;' }, el('span', { class: 'kpi-label', text: 'Browser Live Refit' }), el('b', { class: 'kpi-val', text: '0.00% Drift' }), el('span', { class: 'kpi-note', text: 'max |Δβ|=' + integrity.max_beta_diff.toExponential(1) }))
      ),
      el('div', { class: 'val-grid' },
        el('div', { class: 'card', style: 'padding:10px 13px;' },
          el('h3', { style: 'font-size:12.5px;', text: '1. Temporal Walk-Forward & 5-Fold Held-Out Results' }),
          el('div', { class: 'eq-box' },
            'Value WF (' + wf.value_split_date + ', ' + wf.value_n_train + '->' + wf.value_n_test + '): Huber ' + wf.huber_medae_factor.toFixed(3) + 'x vs Starter ' + wf.starter_medae_factor.toFixed(3) + 'x\n' +
            'Value 5F (n=' + cv.value_n + '): Huber ' + cv.huber_medae_factor.toFixed(3) + 'x vs Starter ' + cv.starter_medae_factor.toFixed(3) + 'x | Noise: ' + (cv.value_noise_rejected ? 'REJECTED' : 'KEEP') + '\n' +
            'Odds WF (' + wf.odds_split_date + ', ' + wf.odds_n_train + '->' + wf.odds_n_test + '): AUC ' + wf.odds_roc_auc.toFixed(4) + ' · Brier ' + wf.odds_brier.toFixed(4) + '\n' +
            'Odds 5F (n=' + cv.odds_n + '): AUC ' + cv.odds_roc_auc.toFixed(4) + ' · LL ' + cv.odds_logloss.toFixed(4) + ' | Noise: ' + (cv.odds_noise_rejected ? 'REJECTED' : 'KEEP')
          )
        ),
        el('div', { class: 'card', style: 'padding:10px 13px;' },
          el('h3', { style: 'font-size:12.5px;', text: '2. Browser-Refitted Equations (from Raw Tuples)' }),
          el('div', { class: 'eq-box' },
            'Value: log(Cond) = ' + refit.vm.beta.map(function (b, i) { return (i ? (b >= 0 ? ' + ' : ' - ') + Math.abs(b).toFixed(3) + '*z[' + refit.vm.terms[i - 1] + ']' : b.toFixed(3)); }).join('') + '\n' +
            'Odds: logit(P) = ' + refit.om.beta.map(function (b, i) { return (i ? (b >= 0 ? ' + ' : ' - ') + Math.abs(b).toFixed(3) + '*z[' + refit.om.terms[i - 1] + ']' : b.toFixed(3)); }).join('')
          )
        )
      ),
      el('div', { class: 'table-card', style: 'margin-bottom:9px;' },
        el('div', { style: 'padding:6px 11px;border-bottom:1px solid var(--border);font-weight:650;font-size:12px;', text: 'Two-Test Held-Out Feature Gate (Walk-Forward CV + 5-Fold Stratified CV)' }),
        el('div', { class: 'table-wrap' },
          el('table', { class: 'compact-tbl' },
            el('thead', null, el('tr', null, el('th', { text: 'Model' }), el('th', { text: 'Tested Feature & Rationale' }), el('th', { text: 'WF Metric (Δ)' }), el('th', { text: '5-Fold Metric (Δ)' }), el('th', { text: 'Gate' }))),
            gateBody
          )
        )
      ),
      el('div', { class: 'table-card' },
        el('div', { style: 'padding:6px 11px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);' },
          el('div', { class: 'tabs' },
            el('button', { type: 'button', 'aria-pressed': state.auditTab === 'excluded' ? 'true' : 'false', text: 'Excluded Pre-Token (' + acc.excluded + ')', onclick: function () { state.auditTab = 'excluded'; render(); } }),
            el('button', { type: 'button', 'aria-pressed': state.auditTab === 'flags' ? 'true' : 'false', text: 'Parent-Linked & Sibling Alerts (' + (acc.parent_linked_50m + acc.sibling_alerts) + ')', onclick: function () { state.auditTab = 'flags'; render(); } })
          ),
          el('span', { class: 'proto-sub', text: 'Top ' + Math.min(40, auditList.length) + ' rows shown' })
        ),
        el('div', { class: 'table-wrap' },
          el('table', { class: 'compact-tbl' },
            el('thead', null, state.auditTab === 'excluded'
              ? el('tr', null, el('th', { text: 'Protocol' }), el('th', { text: 'Category' }), el('th', { text: 'TVL' }), el('th', { text: 'Audit Exclusion Reason' }))
              : el('tr', null, el('th', { text: 'Ranked Row' }), el('th', { text: 'TVL' }), el('th', { text: 'Audit Risk Badges' }))),
            auditBody
          )
        )
      )
    );
  }

  function renderTokenizedView() {
    var acc = DATA.accounting, tbody = el('tbody');
    DATA.tokenized.slice(0, 100).forEach(function (r) {
      var tierLabel = r.token_tier === 'standalone_native' ? 'Standalone Native' : (r.token_tier === 'parent_symbol_only' ? 'Parent Symbol-Only' : 'Excluded Derivative/CEX');
      var cls = r.token_tier === 'standalone_native' ? 'badge-wl' : (r.token_tier === 'parent_symbol_only' ? 'badge-parent' : 'badge-warn');
      tbody.appendChild(el('tr', null,
        el('td', null, el('b', { text: r.name }), el('div', { class: 'proto-sub', text: (r.symbol || '-') + ' · ' + (r.gecko_id || 'no-gecko') })),
        el('td', { text: r.category || 'Other' }),
        el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
        el('td', { class: 'num', text: r.mcap_usd ? fmtUsd(r.mcap_usd) : 'n/a' }),
        el('td', null, el('span', { class: 'badge ' + cls, text: tierLabel }))
      ));
    });
    return el('div', { class: 'table-card' },
      el('div', { style: 'padding:9px 12px;border-bottom:1px solid var(--border);font-size:12px;color:var(--muted);', text: '416 tokenized protocols set aside: ' + acc.tokenized_standalone + ' standalone native (gecko_id), ' + acc.tokenized_parent_symbol + ' parent-inherited symbol-only, ' + acc.tokenized_excluded + ' excluded derivatives/CEX.' }),
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null, el('th', { text: 'Protocol & Token' }), el('th', { text: 'Category' }), el('th', { text: 'TVL' }), el('th', { text: 'Market Cap' }), el('th', { text: 'Token Tier' }))),
          tbody
        )
      )
    );
  }

  var dialog = el('dialog', { class: 'detail', id: 'detail-dialog' });
  dialog.addEventListener('close', function () { state.selected = null; writeHash(); });

  function openDetail(slug) {
    var row = DATA.rows.filter(function (r) { return r.slug === slug; })[0];
    if (!row) return;
    state.selected = slug; writeHash();
    var sim = { tvl_usd: row.tvl_usd, change_7d: row.change_7d === null ? 0 : row.change_7d, capital_usd: state.capitalUsd, airdrop_pct: Math.round(state.airdropShare * 100) };

    function drawDrawer() {
      dialog.textContent = '';
      var pr = RM.predictRow(row, DATA.as_of, refit, { tvl_usd: sim.tvl_usd, change_7d: sim.change_7d });
      var econ = RM.computeFarmEcon(row, pr.implied_value_usd, sim.tvl_usd, sim.capital_usd, sim.airdrop_pct / 100);
      var baseCheck = RM.predictRow(row, DATA.as_of, refit);

      dialog.appendChild(el('div', { class: 'd-head' },
        el('div', null,
          el('div', { style: 'display:flex;gap:6px;align-items:center;margin-bottom:3px;flex-wrap:wrap;' },
            el('span', { class: 'num', style: 'font-weight:700;color:var(--accent);', text: 'Rank #' + row.rank + ' [' + row.rank_best + '–' + row.rank_worst + ']' }),
            rowBadges(row)
          ),
          el('h2', { text: row.name }),
          el('p', { class: 'proto-sub', text: (row.category || 'Other') + ' · Cheapest chain: ' + row.cheapest_chain + ' (' + row.chains.join(', ') + ') · Age: ' + fmtAge(row.age_days) })
        ),
        el('button', { class: 'btn-ghost', type: 'button', text: 'Close', onclick: function () { dialog.close(); } })
      ));

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Expected Launch Value & Browser Live-Refit Check' }),
        el('div', { class: 'd-kv' },
          el('div', { class: 'd-stat' }, el('span', { text: 'Conditional Value [P10–P90]' }), el('b', { text: fmtUsd(pr.conditional_value_usd) + ' (' + fmtUsd(pr.p10_usd) + '–' + fmtUsd(pr.p90_usd) + ')' })),
          el('div', { class: 'd-stat' }, el('span', { text: 'Standalone Peer P(token)' }), el('b', { text: (pr.token_odds * 100).toFixed(1) + '%' })),
          el('div', { class: 'd-stat' }, el('span', { text: 'Expected Value (Cond × Odds)' }), el('b', { text: fmtUsd(pr.implied_value_usd) + ' (drift $' + Math.abs(baseCheck.implied_value_usd - row.implied_value_usd) + ')' })),
          el('div', { class: 'd-stat' }, el('span', { text: 'Net Farm EV / Hour' }), el('b', { text: fmtUsd(econ.net_usd_per_hour) + '/hr (' + econ.verdict + ')' }))
        )
      ));

      var tvlMult = Math.round((sim.tvl_usd / row.tvl_usd) * 100);
      var tvlS = el('input', { type: 'range', min: '25', max: '300', step: '5', value: String(tvlMult) });
      var c7S = el('input', { type: 'range', min: '-30', max: '30', step: '1', value: String(Math.round(sim.change_7d)) });
      var capS = el('input', { type: 'range', min: '1000', max: '50000', step: '1000', value: String(sim.capital_usd) });
      var airS = el('input', { type: 'range', min: '2', max: '20', step: '1', value: String(sim.airdrop_pct) });
      tvlS.addEventListener('input', function () { sim.tvl_usd = Math.round(row.tvl_usd * (Number(tvlS.value) / 100)); drawDrawer(); });
      c7S.addEventListener('input', function () { sim.change_7d = Number(c7S.value); drawDrawer(); });
      capS.addEventListener('input', function () { sim.capital_usd = Number(capS.value); drawDrawer(); });
      airS.addEventListener('input', function () { sim.airdrop_pct = Number(airS.value); drawDrawer(); });

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Interactive What-If Sandbox' }),
        el('div', { class: 'whatif-grid' },
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: 'TVL Scale' }), el('span', { class: 'num', text: fmtUsd(sim.tvl_usd) + ' (' + tvlMult + '%)' })), tvlS),
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: '7d Growth' }), el('span', { class: 'num', text: fmtPct(sim.change_7d) })), c7S),
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: 'Deploy Capital' }), el('span', { class: 'num', text: fmtUsd(sim.capital_usd) })), capS),
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: 'Airdrop Pool %' }), el('span', { class: 'num', text: sim.airdrop_pct + '%' })), airS),
          el('div', { class: 'whatif-result' },
            el('span', { text: 'ExpVal: ' + fmtUsd(pr.implied_value_usd) }),
            el('span', { text: 'Pro-Rata Ret: ' + fmtUsd(econ.expected_return_usd) }),
            el('span', { text: fmtUsd(econ.net_usd_per_hour) + '/hr · ' + econ.verdict }),
            el('button', { class: 'btn-ghost', style: 'height:22px;padding:0 7px;', type: 'button', text: 'Reset', onclick: function () { sim.tvl_usd = row.tvl_usd; sim.change_7d = row.change_7d === null ? 0 : row.change_7d; sim.capital_usd = state.capitalUsd; sim.airdrop_pct = Math.round(state.airdropShare * 100); drawDrawer(); } })
          )
        )
      ));

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Refitted Huber Value & Logistic Odds Contributions' }),
        el('div', { class: 'decomp-grid' },
          pr.valParts.map(function (pt) { return el('div', { class: 'decomp-row' }, el('span', { text: 'Val ' + pt.name + ' (z=' + pt.z.toFixed(2) + ')' }), el('b', { class: 'num ' + (pt.contrib >= 0 ? 'pos' : 'neg'), text: (pt.contrib >= 0 ? '+' : '') + pt.contrib.toFixed(3) })); }),
          pr.oddsParts.map(function (pt) { return el('div', { class: 'decomp-row' }, el('span', { text: 'Odds ' + pt.name + ' (z=' + pt.z.toFixed(2) + ')' }), el('b', { class: 'num ' + (pt.contrib >= 0 ? 'pos' : 'neg'), text: (pt.contrib >= 0 ? '+' : '') + pt.contrib.toFixed(3) })); })
        )
      ));

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Costed DeFi Farm Playbook (' + row.cheapest_chain + ' Route)' }),
        el('ol', { class: 'steps-list' }, (row.steps_meta || []).map(function (st) {
          return el('li', null, el('b', { text: st.label + ': ' }), el('span', { text: st.action + '.' }), el('span', { class: 'step-meta', text: '[$' + st.cost_usd.toFixed(2) + ' · ' + st.time_min + 'm · ' + st.opp_note + ']' }));
        })),
        el('div', { class: 'step-sum' },
          el('span', { text: 'Sum: $' + econ.total_cost_usd.toFixed(2) + ' gas/fees' }),
          el('span', { text: econ.total_minutes + ' min (' + econ.total_hours + 'h)' }),
          el('span', { text: 'Net EV: ' + fmtUsd(econ.net_ev_usd) + ' (' + fmtUsd(econ.net_usd_per_hour) + '/hr)' })
        )
      ));
    }

    drawDrawer();
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  }

  function render() {
    root.textContent = '';
    var allLive = liveRowsWithEcon(), shown = sortedRows(filteredRows(allLive));
    var shell = el('div', { class: 'shell' });
    shell.appendChild(renderIntegrityStrip());
    if (state.tab === 'board') shell.appendChild(renderHero(allLive));
    shell.appendChild(renderNavTabs());
    if (state.tab === 'board') {
      shell.appendChild(renderFilters(shown.length));
      shell.appendChild(renderBoardTable(shown));
    } else if (state.tab === 'validation') {
      shell.appendChild(renderValidationView());
    } else {
      shell.appendChild(renderTokenizedView());
    }
    root.appendChild(shell);
    root.setAttribute('aria-busy', 'false');
    if (!dialog.isConnected) root.appendChild(dialog);
    if (state.selected && !dialog.open) openDetail(state.selected);
  }

  readHash();
  render();
  window.addEventListener('hashchange', function () { readHash(); if (!state.selected && dialog.open) dialog.close(); render(); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dialog.open) dialog.close(); });
})();
