// Token Radar v3 dashboard UI: renders 758/758 snapshot accounting, live Integrity Strip,
// Huber size-curve & Token-Odds calibration SVGs, sortable/filterable pre-token board,
// Validation & Audit view, Live Token Reference view, and interactive What-If detail drawer.
(function () {
  'use strict';

  var DATA = window.RADAR;
  var RM = window.RadarModel;
  if (!DATA || !RM) return;

  var root = document.getElementById('radar-root');
  var integrity = RM.verifyIntegrity(DATA);
  var state = {
    tab: 'board', // 'board' | 'validation' | 'tokenized'
    q: '',
    cohort: 'all', // 'all' | 'watchlist' | 'subprotocol_50m' | 'early_under_50m'
    verdict: 'all', // 'all' | 'STRONG FARM' | 'SELECTIVE' | 'LOW EV'
    category: 'all',
    sort: 'implied', // 'implied' | 'tvl' | 'growth' | 'odds' | 'ev' | 'name'
    dir: -1,
    capitalUsd: DATA.default_capital_usd || 2500,
    airdropShare: DATA.default_airdrop_share || 0.08,
    selected: null,
    auditTab: 'excluded' // 'excluded' | 'tokenized'
  };

  function fmtUsd(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    var abs = Math.abs(n);
    var sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + '$' + (abs / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return sign + '$' + (abs / 1e6).toFixed(1) + 'M';
    if (abs >= 1e4) return sign + '$' + Math.round(abs / 1e3) + 'K';
    if (abs >= 1e3) return sign + '$' + Math.round(abs).toLocaleString('en-US');
    return sign + '$' + Math.round(abs);
  }

  function fmtPct(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    return (n > 0 ? '+' : '') + n.toFixed(2) + '%';
  }

  function fmtAge(days) {
    if (days === null || days === undefined) return 'unlisted';
    if (days >= 365) return (days / 365).toFixed(1) + 'y';
    return Math.round(days) + 'd';
  }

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

  var SVG_NS = (document.documentElement.namespaceURI || '').replace('1999/xhtml', '2000/svg');

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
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
    state.tab = 'board';
    state.q = '';
    state.cohort = 'all';
    state.verdict = 'all';
    state.category = 'all';
    state.sort = 'implied';
    state.dir = -1;
    state.capitalUsd = DATA.default_capital_usd || 2500;
    state.selected = null;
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
      var econ = RM.computeFarmEcon(r, r.implied_value_usd, r.token_odds, r.tvl_usd, state.capitalUsd, state.airdropShare);
      return Object.assign({}, r, {
        live_expected_usd: econ.expected_return_usd,
        live_net_ev_usd: econ.net_ev_usd,
        live_net_per_hr: econ.net_usd_per_hour,
        live_verdict: econ.verdict
      });
    });
  }

  function filteredRows(all) {
    var q = state.q.trim().toLowerCase();
    return all.filter(function (r) {
      if (state.cohort !== 'all' && r.cohort !== state.cohort) return false;
      if (state.verdict !== 'all' && r.live_verdict !== state.verdict) return false;
      if (state.category !== 'all' && (r.category || 'Other') !== state.category) return false;
      if (!q) return true;
      var hay = [r.name, r.slug, r.category || '', (r.chains || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function sortedRows(list) {
    var k = state.sort;
    return list.slice().sort(function (a, b) {
      var av, bv;
      if (k === 'name') { av = a.name.toLowerCase(); bv = b.name.toLowerCase(); }
      else if (k === 'tvl') { av = a.tvl_usd; bv = b.tvl_usd; }
      else if (k === 'growth') { av = a.change_7d === null ? -1e9 : a.change_7d; bv = b.change_7d === null ? -1e9 : b.change_7d; }
      else if (k === 'odds') { av = a.token_odds; bv = b.token_odds; }
      else if (k === 'ev') { av = a.live_net_per_hr; bv = b.live_net_per_hr; }
      else { av = a.implied_value_usd; bv = b.implied_value_usd; }
      if (av < bv) return -state.dir;
      if (av > bv) return state.dir;
      return a.rank - b.rank;
    });
  }

  function renderIntegrityStrip() {
    var acc = DATA.accounting;
    return el('div', { class: 'integrity-bar', id: 'integrity-strip' },
      el('div', { class: 'integrity-left' },
        el('span', { class: 'dot-live' }),
        el('span', { class: 'integrity-pill', text: integrity.passed ? 'INTEGRITY VERIFIED' : 'DRIFT ALERT' }),
        el('span', {
          text: acc.total_snapshot + '/' + acc.total_snapshot + ' accounted (' + acc.ranked_pretoken + ' ranked · ' + acc.excluded + ' excluded · ' + acc.tokenized + ' tokenized) · ' +
            acc.watchlist_covered + '/' + acc.watchlist_total + ' watchlist · ' +
            integrity.checked + '/' + integrity.total_rows + ' browser-recomputed (' + integrity.max_pct_drift.toFixed(2) + '% drift)'
        })
      ),
      el('div', { class: 'integrity-right', text: 'Snapshot ' + DATA.as_of + ' · ' + DATA.model_version })
    );
  }

  function buildSizeCurveSvg() {
    var w = 360, h = 152, padL = 34, padR = 10, padT = 10, padB = 22;
    var svg = svgEl('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Huber IRLS log TVL vs Market Cap curve' });
    var minX = Math.log(5e6), maxX = Math.log(3.5e10);
    var minY = Math.log(5e4), maxY = Math.log(3e10);
    function sx(lv) { return padL + ((lv - minX) / (maxX - minX)) * (w - padL - padR); }
    function sy(lm) { return h - padB - ((Math.max(minY, Math.min(maxY, lm)) - minY) / (maxY - minY)) * (h - padT - padB); }

    [1e7, 1e8, 1e9, 1e10].forEach(function (v) {
      var x = sx(Math.log(v));
      svg.appendChild(svgEl('line', { x1: x, y1: padT, x2: x, y2: h - padB, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: x, y: h - 6, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 9 }, v >= 1e9 ? '$' + (v / 1e9) + 'B' : '$' + (v / 1e6) + 'M'));
    });
    [1e6, 1e8, 1e10].forEach(function (v) {
      var y = sy(Math.log(v));
      svg.appendChild(svgEl('line', { x1: padL, y1: y, x2: w - padR, y2: y, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: padL - 4, y: y + 3, 'text-anchor': 'end', fill: '#64748b', 'font-size': 9 }, v >= 1e9 ? (v / 1e9) + 'B' : (v / 1e6) + 'M'));
    });

    // Scatter of 128 live mcap protocols
    var sample = DATA.validation.scatter_sample || [];
    sample.forEach(function (pt) {
      svg.appendChild(svgEl('circle', {
        cx: sx(Math.log(pt.tvl_usd)).toFixed(1),
        cy: sy(Math.log(pt.mcap_usd)).toFixed(1),
        r: 2.3,
        fill: '#94a3b8',
        opacity: 0.65
      }));
    });

    // Starter 0.25x TVL dashed line
    svg.appendChild(svgEl('line', {
      x1: sx(minX).toFixed(1), y1: sy(Math.log(0.25) + minX).toFixed(1),
      x2: sx(maxX).toFixed(1), y2: sy(Math.log(0.25) + maxX).toFixed(1),
      stroke: '#b45309', 'stroke-width': 1.4, 'stroke-dasharray': '4 3'
    }));

    // Huber baseline TVL regression line
    var b0 = DATA.value_model.baseline_tvl_beta;
    svg.appendChild(svgEl('line', {
      x1: sx(minX).toFixed(1), y1: sy(b0[0] + b0[1] * minX).toFixed(1),
      x2: sx(maxX).toFixed(1), y2: sy(b0[0] + b0[1] * maxX).toFixed(1),
      stroke: '#0d6e52', 'stroke-width': 2.2
    }));

    // Top 12 ranked pre-token picks overlaid
    DATA.rows.slice(0, 12).forEach(function (r) {
      svg.appendChild(svgEl('circle', {
        cx: sx(Math.log(r.tvl_usd)).toFixed(1),
        cy: sy(Math.log(r.implied_value_usd)).toFixed(1),
        r: 3.4,
        fill: '#1d4ed8',
        stroke: '#ffffff',
        'stroke-width': 1
      }));
    });
    return svg;
  }

  function buildCalibrationSvg() {
    var w = 360, h = 152, padL = 32, padR = 12, padT = 10, padB = 22;
    var svg = svgEl('svg', { class: 'chart-svg', viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': 'Token-Odds 5-Fold calibration quintiles' });
    var bins = DATA.validation.calibration_bins || [];
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;

    [0.25, 0.5, 0.75, 1.0].forEach(function (v) {
      var y = padT + (1 - v) * plotH;
      svg.appendChild(svgEl('line', { x1: padL, y1: y, x2: w - padR, y2: y, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: padL - 4, y: y + 3, 'text-anchor': 'end', fill: '#64748b', 'font-size': 9 }, Math.round(v * 100) + '%'));
    });

    var bw = plotW / Math.max(1, bins.length);
    var poly = [];
    bins.forEach(function (b, idx) {
      var cx = padL + idx * bw + bw * 0.5;
      var barW = Math.min(26, bw * 0.42);
      var empH = b.empirical_rate * plotH;
      var predY = padT + (1 - b.mean_pred) * plotH;
      svg.appendChild(svgEl('rect', {
        x: (cx - barW / 2).toFixed(1),
        y: (padT + plotH - empH).toFixed(1),
        width: barW.toFixed(1),
        height: empH.toFixed(1),
        rx: 3,
        fill: '#bfdbfe',
        stroke: '#1d4ed8',
        'stroke-width': 1
      }));
      poly.push(cx.toFixed(1) + ',' + predY.toFixed(1));
      svg.appendChild(svgEl('text', { x: cx.toFixed(1), y: h - 6, 'text-anchor': 'middle', fill: '#475569', 'font-size': 9 }, b.bin));
    });

    if (poly.length > 0) {
      svg.appendChild(svgEl('polyline', { fill: 'none', stroke: '#0d6e52', 'stroke-width': 2.2, points: poly.join(' ') }));
      poly.forEach(function (pt) {
        var xy = pt.split(',');
        svg.appendChild(svgEl('circle', { cx: xy[0], cy: xy[1], r: 3.3, fill: '#0d6e52', stroke: '#ffffff', 'stroke-width': 1 }));
      });
    }
    return svg;
  }

  function renderHero(allLive) {
    var wf = DATA.validation.walk_forward;
    var cv = DATA.validation.five_fold_cv;
    var acc = DATA.accounting;
    var strongCount = allLive.filter(function (r) { return r.live_verdict === 'STRONG FARM'; }).length;

    return el('section', { class: 'hero-grid' },
      el('div', { class: 'card' },
        el('div', { class: 'hero-kicker' }, el('span', { text: 'Token Radar v3 · Huber IRLS + L2 Token-Odds + Pro-Rata Farm EV' })),
        el('h1', { class: 'hero-title', text: acc.ranked_pretoken + ' clean pre-token protocols ranked (' + acc.watchlist_covered + '/' + acc.watchlist_total + ' watchlist)' }),
        el('p', {
          class: 'hero-sub',
          text: 'Huber IRLS log-market-cap model trained on ' + acc.tokenized_with_mcap + ' live tokens, paired with L2 logistic token-odds across all ' + acc.total_snapshot + ' protocols and 200-draw residual bootstrap bounds. Live tokenized (' + acc.tokenized + ') and derivative/CEX/versioned (' + acc.excluded + ') protocols are strictly separated.'
        }),
        el('div', { class: 'kpi-row' },
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: 'Walk-Forward MedAE' }),
            el('b', { class: 'kpi-val', text: wf.huber_medae_factor.toFixed(2) + 'x' }),
            el('span', { class: 'kpi-note', text: 'vs ' + wf.starter_medae_factor.toFixed(2) + 'x Starter' })
          ),
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: '5-Fold Odds ROC-AUC' }),
            el('b', { class: 'kpi-val', text: cv.odds_roc_auc.toFixed(3) }),
            el('span', { class: 'kpi-note', text: 'Brier ' + cv.odds_brier.toFixed(3) + ' · Noise rejected' })
          ),
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: 'Watchlist + Sub-Prot.' }),
            el('b', { class: 'kpi-val', text: acc.watchlist_covered + ' + ' + acc.subprotocol_50m }),
            el('span', { class: 'kpi-note', text: '+ ' + acc.early_under_50m + ' early <$50M' })
          ),
          el('div', { class: 'kpi' },
            el('span', { class: 'kpi-label', text: 'Strong Farm Picks' }),
            el('b', { class: 'kpi-val', text: String(strongCount) }),
            el('span', { class: 'kpi-note', text: 'At ' + fmtUsd(state.capitalUsd) + ' deployable cap' })
          )
        )
      ),
      el('div', { class: 'card charts-pair' },
        el('div', { class: 'chart-box' },
          el('div', { class: 'chart-head' },
            el('h3', { text: 'Huber Size Curve' }),
            el('span', { text: 'slope ' + DATA.value_model.baseline_tvl_beta[1].toFixed(2) })
          ),
          buildSizeCurveSvg(),
          el('div', { class: 'chart-legend' },
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#0d6e52' }), 'Huber Fit'),
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#1d4ed8' }), 'Top 12'),
            el('span', null, el('i', { class: 'leg-dot', style: 'background:#b45309' }), '0.25x Starter')
          )
        ),
        el('div', { class: 'chart-box' },
          el('div', { class: 'chart-head' },
            el('h3', { text: 'Odds Calibration' }),
            el('span', { text: 'AUC ' + cv.odds_roc_auc.toFixed(3) })
          ),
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
      return el('button', {
        type: 'button',
        'aria-pressed': state.tab === id ? 'true' : 'false',
        text: label,
        onclick: function () { state.tab = id; writeHash(); render(); }
      });
    }
    return el('div', { class: 'nav-bar' },
      el('div', { class: 'tabs' },
        tabBtn('board', 'Pre-Token Board (' + acc.ranked_pretoken + ')'),
        tabBtn('validation', 'Validation & 758 Accounting'),
        tabBtn('tokenized', 'Live Tokenized Reference (' + acc.tokenized + ')')
      ),
      el('div', { class: 'sub', style: 'font-size:12px;color:var(--muted);' },
        'Click any ranked row for exact formula breakdown, What-If sliders, and summed farm plan.'
      )
    );
  }

  function renderFilters(shownCount) {
    var cats = Array.from(new Set(DATA.rows.map(function (r) { return r.category || 'Other'; }))).sort();
    var qInp = el('input', { type: 'search', id: 'q-input', placeholder: 'Search protocol, category, chain...', value: state.q });
    qInp.addEventListener('input', function () { state.q = qInp.value; writeHash(); render(); });

    var cohortSel = el('select', { id: 'cohort-sel' },
      el('option', { value: 'all', text: 'All Clean (' + DATA.rows.length + ')', selected: state.cohort === 'all' ? 'selected' : null }),
      el('option', { value: 'watchlist', text: 'Watchlist Only (' + DATA.accounting.watchlist_covered + ')', selected: state.cohort === 'watchlist' ? 'selected' : null }),
      el('option', { value: 'subprotocol_50m', text: 'Sub-protocols >=$50M (' + DATA.accounting.subprotocol_50m + ')', selected: state.cohort === 'subprotocol_50m' ? 'selected' : null }),
      el('option', { value: 'early_under_50m', text: 'Early <$50M (' + DATA.accounting.early_under_50m + ')', selected: state.cohort === 'early_under_50m' ? 'selected' : null })
    );
    cohortSel.addEventListener('change', function () { state.cohort = cohortSel.value; writeHash(); render(); });

    var verdSel = el('select', { id: 'verdict-sel' },
      el('option', { value: 'all', text: 'All Verdicts', selected: state.verdict === 'all' ? 'selected' : null }),
      el('option', { value: 'STRONG FARM', text: 'STRONG FARM', selected: state.verdict === 'STRONG FARM' ? 'selected' : null }),
      el('option', { value: 'SELECTIVE', text: 'SELECTIVE', selected: state.verdict === 'SELECTIVE' ? 'selected' : null }),
      el('option', { value: 'LOW EV', text: 'LOW EV', selected: state.verdict === 'LOW EV' ? 'selected' : null })
    );
    verdSel.addEventListener('change', function () { state.verdict = verdSel.value; writeHash(); render(); });

    var catSel = el('select', { id: 'cat-sel' },
      el('option', { value: 'all', text: 'All Categories' }),
      cats.map(function (c) { return el('option', { value: c, text: c, selected: state.category === c ? 'selected' : null }); })
    );
    catSel.addEventListener('change', function () { state.category = catSel.value; writeHash(); render(); });

    var capSel = el('select', { id: 'cap-sel' },
      [1000, 2500, 5000, 10000, 25000].map(function (c) {
        return el('option', { value: String(c), text: fmtUsd(c) + ' Capital', selected: state.capitalUsd === c ? 'selected' : null });
      })
    );
    capSel.addEventListener('change', function () { state.capitalUsd = Number(capSel.value); writeHash(); render(); });

    return el('div', { class: 'filters' },
      el('div', { class: 'f-field' }, el('label', { for: 'q-input', text: 'Search' }), qInp),
      el('div', { class: 'f-field' }, el('label', { for: 'cohort-sel', text: 'Cohort' }), cohortSel),
      el('div', { class: 'f-field' }, el('label', { for: 'verdict-sel', text: 'Farm Verdict' }), verdSel),
      el('div', { class: 'f-field' }, el('label', { for: 'cat-sel', text: 'Category' }), catSel),
      el('div', { class: 'f-field' }, el('label', { for: 'cap-sel', text: 'Pro-Rata Cap' }), capSel),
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
    return el('th', { scope: 'col' },
      el('button', {
        type: 'button',
        text: label + arrow,
        onclick: function () {
          if (state.sort === key) state.dir = -state.dir;
          else { state.sort = key; state.dir = -1; }
          writeHash(); render();
        }
      })
    );
  }

  function cohortBadge(r) {
    if (r.cohort === 'watchlist') return el('span', { class: 'badge badge-wl', text: 'WATCHLIST' });
    if (r.cohort === 'subprotocol_50m') return el('span', { class: 'badge badge-sub', text: 'SUB >=$50M' });
    return el('span', { class: 'badge badge-early', text: 'EARLY <$50M' });
  }

  function verdictBadge(v) {
    var cls = v === 'STRONG FARM' ? 'badge-strong' : (v === 'SELECTIVE' ? 'badge-selective' : 'badge-low');
    return el('span', { class: 'badge ' + cls, text: v });
  }

  function renderBoardTable(list) {
    if (list.length === 0) {
      return el('div', { class: 'table-card', style: 'padding:40px;text-align:center;' },
        el('h2', { text: 'No pre-token protocols match these filters' }),
        el('p', { style: 'color:var(--muted);margin:8px 0 14px;', text: 'Adjust search, cohort, category, or verdict to restore rows.' }),
        el('button', { class: 'btn-ghost', type: 'button', text: 'Clear All Filters', onclick: function () { state.q = ''; state.cohort = 'all'; state.verdict = 'all'; state.category = 'all'; writeHash(); render(); } })
      );
    }
    var maxLog = Math.log(Math.max(2, DATA.rows[0].p90_usd));
    var minLog = Math.log(Math.max(1, DATA.rows[DATA.rows.length - 1].p10_usd));
    var spanLog = Math.max(0.5, maxLog - minLog);
    var tbody = el('tbody');

    list.forEach(function (r) {
      var leftPct = Math.max(0, Math.min(95, ((Math.log(r.p10_usd) - minLog) / spanLog) * 100));
      var rightPct = Math.max(leftPct + 3, Math.min(100, ((Math.log(r.p90_usd) - minLog) / spanLog) * 100));
      var ptPct = Math.max(0, Math.min(98, ((Math.log(r.implied_value_usd) - minLog) / spanLog) * 100));
      var gClass = r.change_7d === null ? '' : (r.change_7d >= 0 ? 'pos' : 'neg');

      tbody.appendChild(el('tr', {
        class: 'clickable',
        'data-selected': state.selected === r.slug ? 'true' : 'false',
        tabindex: '0',
        onclick: function () { openDetail(r.slug); },
        onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(r.slug); } }
      },
        el('td', { class: 'num' },
          el('b', { text: '#' + r.rank }),
          el('div', { class: 'proto-sub num', text: '[' + r.rank_best + '–' + r.rank_worst + ']' })
        ),
        el('td', null,
          el('div', { class: 'proto-title' }, el('span', { text: r.name }), cohortBadge(r)),
          el('div', { class: 'proto-sub', text: (r.category || 'Other') + ' · ' + (r.chains.length ? r.chains.slice(0, 3).join(', ') : 'Mainnet') + ' · ' + fmtAge(r.age_days) })
        ),
        el('td', { class: 'num' },
          el('div', { text: fmtUsd(r.tvl_usd) }),
          el('div', { class: 'proto-sub num ' + gClass, text: fmtPct(r.change_7d) })
        ),
        el('td', null,
          el('div', { class: 'ci-wrap' },
            el('div', { class: 'ci-top' },
              el('b', { class: 'num', text: fmtUsd(r.implied_value_usd) }),
              el('span', { class: 'ci-sub', text: fmtUsd(r.p10_usd) + '–' + fmtUsd(r.p90_usd) })
            ),
            el('div', { class: 'ci-track', 'aria-hidden': 'true' },
              el('div', { class: 'ci-range', style: 'left:' + leftPct.toFixed(1) + '%;width:' + (rightPct - leftPct).toFixed(1) + '%;' }),
              el('div', { class: 'ci-point', style: 'left:' + ptPct.toFixed(1) + '%;' })
            )
          )
        ),
        el('td', { class: 'num' },
          el('b', { text: (r.token_odds * 100).toFixed(1) + '%' }),
          el('div', { class: 'proto-sub', text: 'P(token)' })
        ),
        el('td', null,
          el('div', { class: 'ev-cell' },
            el('div', { class: 'ev-top' },
              el('b', { class: 'num ' + (r.live_net_per_hr >= 25 ? 'pos' : r.live_net_per_hr < 0 ? 'neg' : ''), text: fmtUsd(r.live_net_per_hr) + '/hr' }),
              verdictBadge(r.live_verdict)
            ),
            el('span', { class: 'proto-sub num', text: 'EV ' + fmtUsd(r.live_expected_usd) + ' · cost $' + r.farm_cost_usd.toFixed(2) + ' · ' + r.farm_hours + 'h' })
          )
        )
      ));
    });

    return el('div', { class: 'table-card' },
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null,
            sortTh('implied', 'Rank [CI]'),
            sortTh('name', 'Protocol & Cohort'),
            sortTh('tvl', 'TVL / 7d'),
            sortTh('implied', 'Implied Value [P10–P90]'),
            sortTh('odds', 'Token Odds'),
            sortTh('ev', 'Pro-Rata Farm EV/hr')
          )),
          tbody
        )
      )
    );
  }

  function renderValidationView() {
    var wf = DATA.validation.walk_forward;
    var cv = DATA.validation.five_fold_cv;
    var acc = DATA.accounting;
    var vm = DATA.value_model;
    var auditList = state.auditTab === 'excluded' ? DATA.excluded : DATA.tokenized;

    var tbody = el('tbody');
    auditList.slice(0, 80).forEach(function (r) {
      if (state.auditTab === 'excluded') {
        tbody.appendChild(el('tr', null,
          el('td', null, el('b', { text: r.name }), el('div', { class: 'proto-sub', text: r.slug })),
          el('td', { text: r.category || 'Other' }),
          el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
          el('td', null, el('span', { class: 'badge badge-warn', text: r.reason }))
        ));
      } else {
        tbody.appendChild(el('tr', null,
          el('td', null, el('b', { text: r.name }), el('div', { class: 'proto-sub', text: (r.symbol || '-') + ' · ' + (r.gecko_id || 'no-gecko') })),
          el('td', { text: r.category || 'Other' }),
          el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
          el('td', { class: 'num', text: r.mcap_usd ? fmtUsd(r.mcap_usd) : 'unreported' }),
          el('td', null, r.derivative_flag ? el('span', { class: 'badge badge-selective', text: r.derivative_flag }) : el('span', { class: 'badge badge-early', text: 'Live Token' }))
        ));
      }
    });

    return el('div', null,
      el('div', { class: 'acct-grid' },
        el('div', { class: 'card' }, el('span', { class: 'kpi-label', text: 'Total Snapshot Protocols' }), el('b', { class: 'kpi-val', text: String(acc.total_snapshot) }), el('span', { class: 'kpi-note', text: '100% partitioned, 0 dropped' })),
        el('div', { class: 'card' }, el('span', { class: 'kpi-label', text: 'Ranked Pre-Token Board' }), el('b', { class: 'kpi-val', text: String(acc.ranked_pretoken) }), el('span', { class: 'kpi-note', text: acc.watchlist_covered + ' WL + ' + acc.subprotocol_50m + ' Sub + ' + acc.early_under_50m + ' Early' })),
        el('div', { class: 'card' }, el('span', { class: 'kpi-label', text: 'Excluded Derivatives / CEX' }), el('b', { class: 'kpi-val', text: String(acc.excluded) }), el('span', { class: 'kpi-note', text: 'Bridges, LSTs, Versioned, CEX' })),
        el('div', { class: 'card' }, el('span', { class: 'kpi-label', text: 'Tokenized References' }), el('b', { class: 'kpi-val', text: String(acc.tokenized) }), el('span', { class: 'kpi-note', text: acc.tokenized_with_mcap + ' with mcap > $0 fit regression' }))
      ),
      el('div', { class: 'val-grid' },
        el('div', { class: 'card' },
          el('h3', { text: '1. Temporal Walk-Forward Out-of-Time CV' }),
          el('p', { class: 'proto-sub', text: 'Trained strictly on older listings, tested on newer listings without leakage.' }),
          el('div', { class: 'eq-box' },
            'Value Split (' + wf.value_split_date + ', ' + wf.value_n_train + ' train -> ' + wf.value_n_test + ' test):\n' +
            '  Huber IRLS MedAE = ' + wf.huber_medae_factor.toFixed(3) + 'x  |  RMSE(log) = ' + wf.huber_rmse_log.toFixed(3) + '\n' +
            '  Starter 0.25xTVL = ' + wf.starter_medae_factor.toFixed(3) + 'x  |  RMSE(log) = ' + wf.starter_rmse_log.toFixed(3) + '\n' +
            'Odds Split (' + wf.odds_split_date + ', ' + wf.odds_n_train + ' train -> ' + wf.odds_n_test + ' test):\n' +
            '  L2 Logistic ROC-AUC = ' + wf.odds_roc_auc.toFixed(4) + '  |  Brier = ' + wf.odds_brier.toFixed(4)
          )
        ),
        el('div', { class: 'card' },
          el('h3', { text: '2. 5-Fold Stratified CV & Placebo Noise Rejection' }),
          el('p', { class: 'proto-sub', text: 'Synthetic noise features degrade OOF error and are deterministically rejected.' }),
          el('div', { class: 'eq-box' },
            'Value 5-Fold (n=' + cv.value_n + '): MedAE ' + cv.huber_medae_factor.toFixed(3) + 'x, R2(log) ' + cv.huber_r2_log.toFixed(3) + '\n' +
            '  +2 Synthetic Noise: MedAE ' + cv.noise_medae_factor.toFixed(3) + 'x, R2 ' + cv.noise_r2_log.toFixed(3) + ' -> ' + (cv.value_noise_rejected ? 'REJECTED' : 'KEEP') + '\n' +
            'Odds 5-Fold (n=' + cv.odds_n + '): AUC ' + cv.odds_roc_auc.toFixed(4) + ', LogLoss ' + cv.odds_logloss.toFixed(4) + '\n' +
            '  +2 Synthetic Noise: AUC ' + cv.noise_odds_roc_auc.toFixed(4) + ', LogLoss ' + cv.noise_odds_logloss.toFixed(4) + ' -> ' + (cv.odds_noise_rejected ? 'REJECTED' : 'KEEP')
          )
        )
      ),
      el('div', { class: 'card', style: 'margin-bottom:14px;' },
        el('h3', { text: 'Exact Fitted Huber IRLS Equation (delta=' + vm.huber_delta + ', n=' + vm.n_train + ')' }),
        el('div', { class: 'eq-box' },
          'log(implied_usd) = ' + vm.beta[0].toFixed(4) +
          ' + ' + vm.beta[1].toFixed(4) + '*z[log(TVL)]' +
          ' + ' + vm.beta[2].toFixed(4) + '*z[log1p(Chains)]' +
          ' + ' + vm.beta[3].toFixed(4) + '*z[log1p(Age)]' +
          ' + ' + vm.beta[4].toFixed(4) + '*z[7d_Growth]' +
          ' + ' + vm.beta[5].toFixed(4) + '*z[EB_Category]'
        )
      ),
      el('div', { class: 'table-card' },
        el('div', { style: 'padding:12px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);' },
          el('div', { class: 'tabs' },
            el('button', { type: 'button', 'aria-pressed': state.auditTab === 'excluded' ? 'true' : 'false', text: 'Excluded Pre-Token (' + acc.excluded + ')', onclick: function () { state.auditTab = 'excluded'; render(); } }),
            el('button', { type: 'button', 'aria-pressed': state.auditTab === 'tokenized' ? 'true' : 'false', text: 'Tokenized Cohort (' + acc.tokenized + ')', onclick: function () { state.auditTab = 'tokenized'; render(); } })
          ),
          el('span', { class: 'proto-sub', text: 'Showing top ' + Math.min(80, auditList.length) + ' by TVL / Market Cap' })
        ),
        el('div', { class: 'table-wrap' },
          el('table', null,
            el('thead', null, state.auditTab === 'excluded'
              ? el('tr', null, el('th', { text: 'Protocol' }), el('th', { text: 'Category' }), el('th', { text: 'TVL' }), el('th', { text: 'Audit Exclusion Reason' }))
              : el('tr', null, el('th', { text: 'Protocol & Ticker' }), el('th', { text: 'Category' }), el('th', { text: 'TVL' }), el('th', { text: 'Market Cap' }), el('th', { text: 'Audit Flag' }))
            ),
            tbody
          )
        )
      )
    );
  }

  function renderTokenizedView() {
    var tbody = el('tbody');
    DATA.tokenized.slice(0, 100).forEach(function (r) {
      tbody.appendChild(el('tr', null,
        el('td', null, el('b', { text: r.name }), el('div', { class: 'proto-sub', text: (r.symbol || '-') + ' · ' + (r.gecko_id || 'no-gecko') })),
        el('td', { text: r.category || 'Other' }),
        el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
        el('td', { class: 'num', text: r.mcap_usd ? fmtUsd(r.mcap_usd) : 'n/a' }),
        el('td', { class: 'num ' + (r.change_7d !== null && r.change_7d >= 0 ? 'pos' : 'neg'), text: fmtPct(r.change_7d) }),
        el('td', null, r.derivative_flag ? el('span', { class: 'badge badge-selective', text: r.derivative_flag }) : el('span', { class: 'badge badge-wl', text: 'Live Token' }))
      ));
    });
    return el('div', { class: 'table-card' },
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null,
            el('th', { text: 'Protocol & Symbol' }),
            el('th', { text: 'Category' }),
            el('th', { text: 'TVL' }),
            el('th', { text: 'Market Cap' }),
            el('th', { text: '7d TVL' }),
            el('th', { text: 'Classification' })
          )),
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
    state.selected = slug;
    writeHash();
    var sim = {
      tvl_usd: row.tvl_usd,
      change_7d: row.change_7d === null ? 0 : row.change_7d,
      capital_usd: state.capitalUsd,
      airdrop_pct: Math.round(state.airdropShare * 100)
    };

    function drawDrawer() {
      dialog.textContent = '';
      var pred = RM.predictImplied(row, DATA.as_of, DATA.value_model, { tvl_usd: sim.tvl_usd, change_7d: sim.change_7d });
      var odds = RM.predictTokenOdds(row, DATA.as_of, DATA.odds_model, { tvl_usd: sim.tvl_usd, change_7d: sim.change_7d });
      var econ = RM.computeFarmEcon(row, pred.implied_value_usd, odds, sim.tvl_usd, sim.capital_usd, sim.airdrop_pct / 100);
      var baseCheck = RM.predictImplied(row, DATA.as_of, DATA.value_model);

      dialog.appendChild(el('div', { class: 'd-head' },
        el('div', null,
          el('div', { style: 'display:flex;gap:6px;align-items:center;margin-bottom:4px;' },
            el('span', { class: 'num', style: 'font-weight:700;color:var(--accent);', text: 'Rank #' + row.rank + ' [' + row.rank_best + '–' + row.rank_worst + ']' }),
            cohortBadge(row)
          ),
          el('h2', { text: row.name }),
          el('p', { class: 'proto-sub', text: (row.category || 'Other') + ' · ' + row.chains.join(', ') + ' · Age: ' + fmtAge(row.age_days) })
        ),
        el('button', { class: 'btn-ghost', type: 'button', text: 'Close', onclick: function () { dialog.close(); } })
      ));

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Model Output & Browser Verification' }),
        el('div', { class: 'd-kv' },
          el('div', { class: 'd-stat' }, el('span', { text: 'Implied Value [P10–P90]' }), el('b', { text: fmtUsd(pred.implied_value_usd) + ' (' + fmtUsd(pred.p10_usd) + '–' + fmtUsd(pred.p90_usd) + ')' })),
          el('div', { class: 'd-stat' }, el('span', { text: 'Token Odds P(token)' }), el('b', { text: (odds * 100).toFixed(1) + '%' })),
          el('div', { class: 'd-stat' }, el('span', { text: 'Pro-Rata Expected Return' }), el('b', { text: fmtUsd(econ.expected_return_usd) })),
          el('div', { class: 'd-stat' }, el('span', { text: 'Net Farm EV / Hour' }), el('b', { text: fmtUsd(econ.net_usd_per_hour) + '/hr (' + econ.verdict + ')' }))
        ),
        el('p', {
          class: 'proto-sub',
          style: 'margin-top:8px;',
          text: 'Live model.js check on snapshot baseline: ' + fmtUsd(baseCheck.implied_value_usd) + ' vs stored ' + fmtUsd(row.implied_value_usd) + ' (drift: $' + Math.abs(baseCheck.implied_value_usd - row.implied_value_usd) + ').'
        })
      ));

      var tvlMult = Math.round((sim.tvl_usd / row.tvl_usd) * 100);
      var tvlSlider = el('input', { type: 'range', min: '25', max: '300', step: '5', value: String(tvlMult) });
      var c7Slider = el('input', { type: 'range', min: '-30', max: '30', step: '1', value: String(Math.round(sim.change_7d)) });
      var capSlider = el('input', { type: 'range', min: '500', max: '50000', step: '500', value: String(sim.capital_usd) });
      var airSlider = el('input', { type: 'range', min: '2', max: '20', step: '1', value: String(sim.airdrop_pct) });

      tvlSlider.addEventListener('input', function () { sim.tvl_usd = Math.round(row.tvl_usd * (Number(tvlSlider.value) / 100)); drawDrawer(); });
      c7Slider.addEventListener('input', function () { sim.change_7d = Number(c7Slider.value); drawDrawer(); });
      capSlider.addEventListener('input', function () { sim.capital_usd = Number(capSlider.value); drawDrawer(); });
      airSlider.addEventListener('input', function () { sim.airdrop_pct = Number(airSlider.value); drawDrawer(); });

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Interactive What-If Sandbox' }),
        el('div', { class: 'whatif-grid' },
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: 'TVL Scale' }), el('span', { class: 'num', text: fmtUsd(sim.tvl_usd) + ' (' + tvlMult + '%)' })), tvlSlider),
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: '7d Growth' }), el('span', { class: 'num', text: fmtPct(sim.change_7d) })), c7Slider),
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: 'Deploy Capital' }), el('span', { class: 'num', text: fmtUsd(sim.capital_usd) })), capSlider),
          el('div', { class: 'slider-row' }, el('label', null, el('span', { text: 'Airdrop Pool %' }), el('span', { class: 'num', text: sim.airdrop_pct + '%' })), airSlider),
          el('div', { class: 'whatif-result' },
            el('span', { text: 'Sim Implied: ' + fmtUsd(pred.implied_value_usd) }),
            el('span', { text: 'Net EV: ' + fmtUsd(econ.net_ev_usd) }),
            el('span', { text: fmtUsd(econ.net_usd_per_hour) + '/hr · ' + econ.verdict }),
            el('button', { class: 'btn-ghost', style: 'height:24px;padding:0 8px;', type: 'button', text: 'Reset', onclick: function () {
              sim.tvl_usd = row.tvl_usd; sim.change_7d = row.change_7d === null ? 0 : row.change_7d;
              sim.capital_usd = state.capitalUsd; sim.airdrop_pct = Math.round(state.airdropShare * 100);
              drawDrawer();
            } })
          )
        )
      ));

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Huber Log-Mcap Feature Decomposition' }),
        el('div', { class: 'decomp-grid' },
          pred.parts.map(function (pt) {
            return el('div', { class: 'decomp-row' },
              el('span', { text: pt.name + ' (z=' + pt.z.toFixed(2) + ')' }),
              el('b', { class: 'num ' + (pt.contrib >= 0 ? 'pos' : 'neg'), text: (pt.contrib >= 0 ? '+' : '') + pt.contrib.toFixed(3) })
            );
          })
        )
      ));

      dialog.appendChild(el('section', { class: 'd-section' },
        el('h3', { text: 'Auditable Costed Farm Plan (6 Concrete Steps)' }),
        el('ol', { class: 'steps-list' }, (row.steps_meta || []).map(function (st) {
          return el('li', null,
            el('b', { text: st.label + ': ' }),
            el('span', { text: st.action + '.' }),
            el('span', { class: 'step-meta', text: '[$' + st.cost_usd.toFixed(2) + ' · ' + st.time_min + 'm]' })
          );
        })),
        el('div', { class: 'step-sum' },
          el('span', { text: 'Sum: $' + econ.total_cost_usd.toFixed(2) + ' gas/fees' }),
          el('span', { text: econ.total_minutes + ' min (' + econ.total_hours + 'h)' }),
          el('span', { text: 'Net EV: ' + fmtUsd(econ.net_ev_usd) + ' (' + fmtUsd(econ.net_usd_per_hour) + '/hr)' })
        )
      ));
    }

    drawDrawer();
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function render() {
    root.textContent = '';
    var allLive = liveRowsWithEcon();
    var shown = sortedRows(filteredRows(allLive));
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
  window.addEventListener('hashchange', function () {
    readHash();
    if (!state.selected && dialog.open) dialog.close();
    render();
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dialog.open) dialog.close();
  });
})();
