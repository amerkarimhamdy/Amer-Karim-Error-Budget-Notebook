# Amer Karim — Error Budget Notebook

The page is Arabic throughout: heading, labels, hints, the budget rows, the dominance note and every
refusal message. Numbers stay Latin, inside left-to-right spans.

Every physics practical asks for a value with its uncertainty, and most students
write a number with no idea where the uncertainty came from. This page answers
the question that actually earns the mark: is my measurement limited by the
instrument, or by my technique?

Live page: <https://amerkarimhamdy.github.io/Amer-Karim-Error-Budget-Notebook/>

## How it works

Type the readings you took and the smallest division of the instrument. The page
gives:

- the mean, the range, and the sample standard deviation of the repeats;
- the uncertainty from the instrument, taken as half the smallest division, which
  is the school rule for a single reading;
- the uncertainty from the spread of the repeats, taken as half their range;
- the total, combining the two in quadrature;
- the value written the way a practical report wants it, with the uncertainty
  rounded to one significant figure and the value given to the same number of
  decimal places;
- which part dominates, as a share of the total variance, and what to do about it.

## What it does not do

It does not know about systematic errors, zero errors, or calibration drift: those
shift the answer rather than spreading it, and no arithmetic can find them for
you. It does not do the propagation into a calculated quantity; for that use the
error-propagation calculator. It also assumes the repeats are independent
readings of the same quantity.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the test suite. The
suite checks the mean, range and sample standard deviation of a set of repeats,
the split into instrument and spread, the quadrature combination, the dominance
call in both directions (repeats that agree, and repeats that do not), the
variance shares adding to one, a single reading having no spread, the refusals
for an empty list, a non-number and a zero or negative smallest division, and the
value-uncertainty formatting at several sizes of uncertainty.

## Run it

```sh
git clone https://github.com/amerkarimhamdy/Amer-Karim-Error-Budget-Notebook.git
cd Amer-Karim-Error-Budget-Notebook
node --test        # 9 tests, Node 18 or newer
```

Open `index.html` in a browser. No build step, no network calls.

## Files

- `lib.js` — the statistics, the budget and the formatting (UMD: `require("./lib.js")` in Node, `BudgetLib` in the browser).
- `index.html` — the page.
- `test/budget.test.mjs` — maths tests and page wiring.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22.

## Licence

MIT. See `LICENSE`.

Built by Amer Karim.
