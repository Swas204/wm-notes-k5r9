/* WM study guide: small interactive widgets.
   Each <div class="widget" data-widget="NAME"> gets built here. */
(function () {
  'use strict';
  var C = { eq: '#0f766e', debt: '#4338ca', gold: '#ca8a04', cash: '#64748b', re: '#be123c' };

  function inr(x) {
    var neg = x < 0; x = Math.abs(Math.round(x));
    var s = String(x), last3 = s.slice(-3), rest = s.slice(0, -3);
    if (rest) last3 = ',' + last3;
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return (neg ? '-' : '') + '₹' + rest + last3;
  }
  function pct(x, d) { return (x * 100).toFixed(d === undefined ? 1 : d) + '%'; }
  function num(root, name) { var el = root.querySelector('[name="' + name + '"]'); return parseFloat(el.value) || 0; }
  function field(name, label, val) {
    return '<label>' + label + '<input type="number" name="' + name + '" value="' + val + '" step="any"></label>';
  }
  function bar(parts) {
    return '<div class="bar">' + parts.filter(function (p) { return p[1] > 0; }).map(function (p) {
      return '<span style="width:' + p[1] + '%;background:' + p[2] + '">' + p[0] + ' ' + p[1] + '%</span>';
    }).join('') + '</div>';
  }
  function tick(ok) { return ok ? '<span class="ok">healthy</span>' : '<span class="no">needs work</span>'; }

  var W = {};

  /* ---------- professor's 5-question risk quiz ---------- */
  W.riskquiz = function (el) {
    var Q = [
      ['Your age', ['Over 50', '30–50', 'Under 30']],
      ['Investment goal', ['Safety of money', 'Steady growth', 'Highest growth']],
      ['Your portfolio falls 20%', ['Sell everything', 'Hold and wait', 'Buy more']],
      ['Time before you need the money', ['Less than 3 years', '3–10 years', 'More than 10 years']],
      ['Stable income and dependents?', ['Unstable / many', 'Fairly stable', 'Very stable / few']]
    ];
    var picks = [];
    var html = '<span class="box-label">Try it · the quiz from the slide</span><h4>Quick Risk Profile Quiz</h4>';
    Q.forEach(function (q, i) {
      html += '<p class="w-q">' + (i + 1) + '. ' + q[0] + '</p><div class="w-opts">';
      q[1].forEach(function (o, j) { html += '<button type="button" data-q="' + i + '" data-v="' + (j + 1) + '">' + o + '</button>'; });
      html += '</div>';
    });
    html += '<div class="w-out"></div>';
    el.innerHTML = html;
    var out = el.querySelector('.w-out');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]'); if (!b) return;
      var qi = +b.dataset.q;
      picks[qi] = +b.dataset.v;
      Array.prototype.forEach.call(el.querySelectorAll('button[data-q="' + qi + '"]'), function (x) { x.classList.toggle('on', x === b); });
      var n = picks.filter(Boolean).length;
      if (n < 5) { out.innerHTML = 'Answered ' + n + ' of 5.'; return; }
      var s = picks.reduce(function (a, b) { return a + b; }, 0);
      var p = s <= 8 ? ['Conservative', 20, 70, 10] : s <= 11 ? ['Moderate', 45, 45, 10] : ['Aggressive', 75, 15, 10];
      out.innerHTML = 'Score <span class="big">' + s + ' / 15</span> → <strong>' + p[0] + '</strong>' +
        bar([['Equity', p[1], C.eq], ['Debt', p[2], C.debt], ['Gold/others', p[3], C.gold]]) +
        '<small>Mix from the "From profile to portfolio" slide. Remember the rule: this quiz mostly measures tolerance. Check capacity too, and go with the lower one.</small>';
    });
  };

  /* ---------- planner's ratio check (prefilled with Riya) ---------- */
  W.ratios = function (el) {
    el.innerHTML = '<span class="box-label">Try it · health check</span><h4>Run the four ratios on anyone</h4>' +
      '<p style="font-size:.88rem;margin:.2rem 0 .8rem">Prefilled with Riya (24) from the class case. Change the numbers to test yourself or a friend.</p>' +
      '<div class="w-row">' + field('inc', 'Monthly income (₹)', 40000) + field('exp', 'Monthly expenses incl. EMI (₹)', 25000) +
      field('emi', 'Monthly EMIs (₹)', 4000) + field('liq', 'Liquid savings (₹)', 50000) + field('cover', 'Life cover (₹)', 0) + '</div>' +
      '<button type="button" class="w-btn">Check</button><div class="w-out"></div>';
    var out = el.querySelector('.w-out');
    function run() {
      var inc = num(el, 'inc'), exp = num(el, 'exp'), emi = num(el, 'emi'), liq = num(el, 'liq'), cover = num(el, 'cover');
      if (!inc) { out.innerHTML = 'Enter an income first.'; return; }
      var sav = inc - exp, sr = sav / inc, dti = emi / inc, ef = exp ? liq / exp : 0, ins = cover / (inc * 12);
      out.innerHTML = '<table><thead><tr><th>Ratio</th><th>Result</th><th>Healthy sign</th><th></th></tr></thead><tbody>' +
        '<tr><td>Savings rate</td><td>' + inr(sav) + ' a month = ' + pct(sr) + '</td><td>20% or more</td><td>' + tick(sr >= 0.2) + '</td></tr>' +
        '<tr><td>Debt-to-income</td><td>' + pct(dti) + '</td><td>Below 40%</td><td>' + tick(dti < 0.4) + '</td></tr>' +
        '<tr><td>Emergency fund</td><td>' + ef.toFixed(1) + ' months</td><td>6 months</td><td>' + tick(ef >= 6) + '</td></tr>' +
        '<tr><td>Insurance cover</td><td>' + ins.toFixed(1) + '× annual income</td><td>10–15 times</td><td>' + tick(ins >= 10) + '</td></tr>' +
        '</tbody></table>';
    }
    el.querySelector('.w-btn').addEventListener('click', run);
  };

  /* ---------- goal cost + SIP ---------- */
  W.goal = function (el) {
    el.innerHTML = '<span class="box-label">Try it · price your dream</span><h4>What will the goal cost, and what SIP gets you there?</h4>' +
      '<div class="w-row">' + field('pc', 'Cost today (₹)', 1500000) + field('inf', 'Inflation % a year', 6) +
      field('yrs', 'Years to goal', 10) + field('ret', 'Expected return % a year', 12) + '</div>' +
      '<button type="button" class="w-btn">Calculate</button><div class="w-out"></div>';
    var out = el.querySelector('.w-out');
    el.querySelector('.w-btn').addEventListener('click', function () {
      var pc = num(el, 'pc'), inf = num(el, 'inf') / 100, n = num(el, 'yrs'), r = num(el, 'ret') / 100;
      var fv = pc * Math.pow(1 + inf, n), m = n * 12, i = r / 12;
      var sip = i ? fv / ((Math.pow(1 + i, m) - 1) / i) : fv / m;
      out.innerHTML = 'Future cost: <span class="big">' + inr(fv) + '</span><br>Monthly SIP needed: <span class="big">' + inr(sip) + '</span>' +
        '<br><small>Future cost = cost today × (1 + inflation)<sup>n</sup>. SIP = future cost ÷ the future-value annuity factor (monthly, end of month).</small>';
    });
  };

  /* ---------- rebalancing ---------- */
  W.rebalance = function (el) {
    el.innerHTML = '<span class="box-label">Try it · play the market</span><h4>Rebalance a two-asset portfolio</h4>' +
      '<div class="w-row">' + field('tot', 'Starting value (₹)', 1000000) + field('tgt', 'Target equity %', 60) +
      field('re', 'Equity return % this year', 20) + field('rd', 'Debt return % this year', 5) + '</div>' +
      '<button type="button" class="w-btn">Run the year</button><div class="w-out"></div>';
    var out = el.querySelector('.w-out');
    el.querySelector('.w-btn').addEventListener('click', function () {
      var tot = num(el, 'tot'), t = num(el, 'tgt') / 100, re = num(el, 're') / 100, rd = num(el, 'rd') / 100;
      var e1 = tot * t * (1 + re), d1 = tot * (1 - t) * (1 + rd), T = e1 + d1, eT = T * t, diff = e1 - eT;
      var we = Math.round(e1 / T * 1000) / 10;
      out.innerHTML = 'After the year: equity ' + inr(e1) + ', debt ' + inr(d1) + ' (total ' + inr(T) + ')' +
        bar([['Equity', we, C.eq], ['Debt', Math.round((100 - we) * 10) / 10, C.debt]]) +
        (Math.abs(diff) < 1 ? 'Already on target. Nothing to do.' :
          (diff > 0 ? '<strong>Sell ' + inr(diff) + ' of equity, buy debt.</strong> The winner gets trimmed.' :
            '<strong>Sell ' + inr(-diff) + ' of debt, buy equity.</strong> You are buying the asset that just fell.')) +
        '<br><small>Back to ' + Math.round(t * 100) + ':' + Math.round((1 - t) * 100) + ' = equity ' + inr(eT) + ', debt ' + inr(T - eT) + '.</small>';
    });
  };

  /* ---------- ABC Wealth stress test ---------- */
  W.stress = function (el) {
    var S = [['Slowdown', -12, -8, 3, 10], ['Rate shock', -8, -10, -6, 5], ['Crisis', -30, -18, 5, 15]];
    el.innerHTML = '<span class="box-label">Try it · break the portfolio</span><h4>ABC Wealth stress test: change the mix, rerun the shocks</h4>' +
      '<div class="w-row">' + field('a', 'Equity shares %', 45) + field('b', 'Corporate bonds %', 25) + field('c', 'Govt securities %', 20) + field('d', 'Gold %', 10) + '</div>' +
      '<button type="button" class="w-btn">Stress it</button><div class="w-out"></div>';
    var out = el.querySelector('.w-out');
    function run() {
      var w = [num(el, 'a'), num(el, 'b'), num(el, 'c'), num(el, 'd')], sum = w[0] + w[1] + w[2] + w[3];
      if (Math.abs(sum - 100) > 0.01) { out.innerHTML = 'The four weights add up to ' + sum + '%. Make them 100%.'; return; }
      var rows = S.map(function (s) {
        var loss = 0; for (var k = 0; k < 4; k++) loss += 10000000 * w[k] / 100 * s[k + 1] / 100;
        return '<tr><td>' + s[0] + '</td><td>' + inr(loss) + '</td><td>' + pct(loss / 10000000) + '</td></tr>';
      }).join('');
      out.innerHTML = '<table><thead><tr><th>Scenario</th><th>Gain / loss on ₹1 crore</th><th>% of portfolio</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }
    el.querySelector('.w-btn').addEventListener('click', run);
  };

  /* ---------- Altman Z ---------- */
  W.zscore = function (el) {
    el.innerHTML = '<span class="box-label">Try it · Z-score machine</span><h4>Altman Z and Z″ (₹ crore)</h4>' +
      '<div class="w-row">' + field('wc', 'Working capital', 20) + field('ta', 'Total assets', 100) + field('re', 'Retained earnings', 15) +
      field('ebit', 'EBIT', 10) + field('eq', 'Equity value', 40) + field('tl', 'Total liabilities', 60) + field('s', 'Sales', 120) + '</div>' +
      '<button type="button" class="w-btn">Score it</button><div class="w-out"></div>';
    var out = el.querySelector('.w-out');
    el.querySelector('.w-btn').addEventListener('click', function () {
      var ta = num(el, 'ta'), tl = num(el, 'tl');
      if (!ta || !tl) { out.innerHTML = 'Total assets and total liabilities cannot be zero.'; return; }
      var A = num(el, 'wc') / ta, B = num(el, 're') / ta, Cc = num(el, 'ebit') / ta, D = num(el, 'eq') / tl, E = num(el, 's') / ta;
      var z = 1.2 * A + 1.4 * B + 3.3 * Cc + 0.6 * D + 1.0 * E;
      var z2 = 6.56 * A + 3.26 * B + 6.72 * Cc + 1.05 * D;
      var zone = z < 1.8 ? 'Distress' : z <= 3 ? 'Grey' : 'Safe';
      var zone2 = z2 < 1.1 ? 'Distress' : z2 <= 2.6 ? 'Grey' : 'Safe';
      out.innerHTML = 'Original Z (manufacturers) = <span class="big">' + z.toFixed(2) + '</span> → ' + zone + ' zone' +
        '<br>Modified Z″ (service firms) = <span class="big">' + z2.toFixed(2) + '</span> → ' + zone2 + ' zone' +
        '<br><small>A = ' + A.toFixed(3) + ', B = ' + B.toFixed(3) + ', C = ' + Cc.toFixed(3) + ', D = ' + D.toFixed(3) + ', E = ' + E.toFixed(3) + '</small>';
    });
  };

  /* ---------- probability of default ---------- */
  W.pd = function (el) {
    el.innerHTML = '<span class="box-label">Try it · default odds</span><h4>Hazard rate → probability of default</h4>' +
      '<div class="w-row">' + field('l', 'Annual hazard rate %', 4) + field('t', 'Years (t)', 3) + field('x', 'Exposure (₹ crore)', 5) + '</div>' +
      '<button type="button" class="w-btn">Compute</button><div class="w-out"></div>';
    var out = el.querySelector('.w-out');
    el.querySelector('.w-btn').addEventListener('click', function () {
      var l = num(el, 'l') / 100, t = num(el, 't'), x = num(el, 'x');
      var pdv = 1 - Math.exp(-l * t);
      out.innerHTML = 'PD(' + t + ') = 1 − e<sup>−' + l.toFixed(2) + '×' + t + '</sup> = <span class="big">' + pct(pdv, 2) + '</span>' +
        '<br>Survival S(' + t + ') = ' + pct(1 - pdv, 2) + '<br>PD × exposure = ₹' + (pdv * x).toFixed(4) + ' crore';
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.widget[data-widget]'), function (el) {
      var f = W[el.dataset.widget]; if (f) f(el);
    });
    /* syllabus checklist on the home page: remember ticks in this browser */
    Array.prototype.forEach.call(document.querySelectorAll('.checklist input[type=checkbox]'), function (cb, i) {
      var k = 'wm:check:' + i;
      try { cb.checked = localStorage.getItem(k) === '1'; } catch (e) {}
      cb.addEventListener('change', function () {
        try { if (cb.checked) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch (e) {}
      });
    });
  });
})();
