(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BudgetLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function fin(x) { return typeof x === 'number' && isFinite(x); }

  // The plain statistics a school practical needs.
  function stats(readings) {
    if (!readings || !readings.length) return { ok: false, reason: 'Give at least one reading.' };
    for (var i = 0; i < readings.length; i++) {
      if (!fin(readings[i])) return { ok: false, reason: 'Reading ' + (i + 1) + ' is not a number.' };
    }
    var n = readings.length, sum = 0, min = readings[0], max = readings[0];
    for (i = 0; i < n; i++) { sum += readings[i]; if (readings[i] < min) min = readings[i]; if (readings[i] > max) max = readings[i]; }
    var mean = sum / n, ss = 0;
    for (i = 0; i < n; i++) ss += (readings[i] - mean) * (readings[i] - mean);
    var sd = n > 1 ? Math.sqrt(ss / (n - 1)) : 0;
    return { ok: true, n: n, mean: mean, sd: sd, sem: n > 1 ? sd / Math.sqrt(n) : 0, min: min, max: max, range: max - min };
  }

  // Where the uncertainty in a measured value comes from, and which part dominates.
  // readings: the repeats; leastCount: the smallest division of the instrument.
  function budget(readings, leastCount) {
    var s = stats(readings);
    if (!s.ok) return s;
    if (!fin(leastCount) || leastCount <= 0) return { ok: false, reason: 'The smallest division must be a positive number.' };
    // one reading can only be trusted to half a division; the mean of repeats is limited by their spread
    var reading = leastCount / 2;
    var spread = s.n > 1 ? s.range / 2 : 0;
    var total = Math.sqrt(reading * reading + spread * spread);
    var parts = [
      { name: 'instrument', value: reading, share: reading / total },
      { name: 'spread of repeats', value: spread, share: spread / total }
    ];
    parts.sort(function (a, b) { return b.value - a.value; });
    return {
      ok: true, mean: s.mean, n: s.n, sd: s.sd, range: s.range,
      instrument: reading, spread: spread, total: total,
      parts: parts, dominant: parts[0].name,
      // the share of the total variance each part carries, which is what "dominates" means
      varianceShare: parts.map(function (p) { return { name: p.name, share: (p.value * p.value) / (total * total) }; })
    };
  }

  // value ± uncertainty with the uncertainty rounded to one significant figure
  function formatResult(value, uncertainty) {
    if (!fin(value) || !fin(uncertainty) || uncertainty <= 0) return null;
    var dp = Math.max(0, Math.ceil(-Math.log10(uncertainty)));
    var u = Math.round(uncertainty * Math.pow(10, dp)) / Math.pow(10, dp);
    var v = Math.round(value * Math.pow(10, dp)) / Math.pow(10, dp);
    return v.toFixed(dp) + ' ± ' + u.toFixed(dp);
  }

  // How far a percentage uncertainty lands on the final answer of a calculation.
  function percentUncertainty(uncertainty, value) {
    if (!fin(uncertainty) || !fin(value) || value === 0) return null;
    return Math.abs(uncertainty / value) * 100;
  }

  return { stats: stats, budget: budget, formatResult: formatResult, percentUncertainty: percentUncertainty };
});
