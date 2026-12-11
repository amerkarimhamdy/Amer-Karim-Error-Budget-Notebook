import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const B = require("../lib.js");
const near = (g, w, t, m) => assert.ok(Math.abs(g - w) <= t, `${m || ""} got ${g}, wanted ${w} ± ${t}`);

test("the statistics of a set of repeats", () => {
  const s = B.stats([4.7, 4.8, 4.7, 4.8, 4.7]);
  assert.equal(s.ok, true);
  assert.equal(s.n, 5);
  near(s.mean, 4.74, 1e-12);
  near(s.range, 0.1, 1e-12);
  near(s.sd, Math.sqrt(0.003), 1e-12, "sample standard deviation");
  assert.equal(s.min, 4.7); assert.equal(s.max, 4.8);
});

test("statistics refuse bad input", () => {
  assert.equal(B.stats([]).ok, false);
  assert.equal(B.stats([1, "x"]).ok, false);
  assert.match(B.stats([1, NaN]).reason, /Reading 2/);
});

test("the budget splits into instrument and spread", () => {
  const b = B.budget([4.7, 4.8, 4.7, 4.8, 4.7], 0.1);
  assert.equal(b.ok, true);
  near(b.instrument, 0.05, 1e-12, "half the smallest division");
  near(b.spread, 0.05, 1e-12, "half the range of the repeats");
  near(b.total, Math.sqrt(0.005), 1e-12, "combined in quadrature");
  assert.equal(b.parts.length, 2);
});

test("the dominant contribution is named", () => {
  const tight = B.budget([4.70, 4.71, 4.70, 4.71], 0.1);
  assert.equal(tight.dominant, "instrument", "repeats agree, so the instrument limits it");
  const loose = B.budget([4.5, 5.0, 4.2, 5.1], 0.1);
  assert.equal(loose.dominant, "spread of repeats");
  const shares = loose.varianceShare.reduce((a, p) => a + p.share, 0);
  near(shares, 1, 1e-12, "the shares of the variance add to one");
});

test("a single reading has no spread", () => {
  const one = B.budget([4.7], 0.1);
  assert.equal(one.ok, true);
  near(one.spread, 0, 1e-12);
  near(one.total, 0.05, 1e-12);
  assert.equal(one.dominant, "instrument");
});

test("the budget refuses a bad smallest division", () => {
  assert.equal(B.budget([1, 2], 0).ok, false);
  assert.equal(B.budget([1, 2], -1).ok, false);
});

test("writing value ± uncertainty", () => {
  assert.equal(B.formatResult(4.7412, 0.05), "4.74 ± 0.05");
  assert.equal(B.formatResult(4.7412, 0.5), "4.7 ± 0.5");
  assert.equal(B.formatResult(4.7412, 5), "5 ± 5");
  assert.equal(B.formatResult(4.7412, 0.005), "4.741 ± 0.005");
  assert.equal(B.formatResult(4.7412, 0), null);
});

test("percentage uncertainty", () => {
  near(B.percentUncertainty(0.05, 4.74), 0.05 / 4.74 * 100, 1e-12);
  assert.equal(B.percentUncertainty(0.05, 0), null);
});

test("the page loads the same library the tests run", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.BudgetLib = api/);
  for (const fn of ["budget", "formatResult"]) {
    assert.match(html, new RegExp("BudgetLib\\." + fn + "\\("), `page never calls BudgetLib.${fn}`);
  }
  assert.match(html, /Amer Karim/);
});
