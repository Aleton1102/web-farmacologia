const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { calculate, tickInfo, format, wholePortions } = require("./calculadora.js");
const example = { syr: 100, vial: 5, vu: "mg", dil: 2, dose: 250, du: "mcg" };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);

test("converts a known mass example without selecting a dose", () => {
  const r = calculate(example);
  assert.equal(r.valid, true);
  near(r.ui, 10);
  near(r.ml, 0.1);
  near(r.conc, 2500);
  near(r.per, 25);
  near(r.doses, 20);
});
test("mass representations are equivalent", () => {
  for (const [vial, vu, dose, du] of [[5, "mg", 0.25, "mg"], [5000, "mcg", 250, "mcg"], [5000, "mcg", 0.25, "mg"]]) {
    near(calculate({ ...example, vial, vu, dose, du }).ui, 10);
  }
});
test("drug IU stay distinct from U-100 volume units", () => {
  const r = calculate({ ...example, vial: 1000, vu: "iu", dose: 100, du: "iu" });
  assert.equal(r.base, "UI del fármaco");
  near(r.ml, 0.2);
  near(r.ui, 20);
});
test("rejects mixing mass and drug IU in both directions", () => {
  for (const [vu, du] of [["mg", "iu"], ["mcg", "iu"], ["iu", "mg"], ["iu", "mcg"]]) {
    assert.equal(calculate({ ...example, vu, du }).reason, "family");
  }
});
test("rejects blank, negative, zero and nonfinite inputs", () => {
  for (const field of ["vial", "dil", "dose"]) {
    for (const value of [NaN, Infinity, -Infinity, 0, -1]) assert.equal(calculate({ ...example, [field]: value }).valid, false);
  }
});
test("rejects unknown units and devices", () => {
  for (const changed of [{ syr: 40 }, { vu: "g" }, { du: "ml" }, { vu: "constructor" }, { du: "toString" }]) assert.equal(calculate({ ...example, ...changed }).reason, "unit");
  assert.equal(calculate(null).valid, false);
  assert.equal(calculate({ ...example, mode: "other" }).reason, "mode");
});
test("rejects overflowing, underflowing and unreliable numeric ranges", () => {
  for (const changed of [{ vial: 1e308 }, { dil: 1e-320 }, { dose: 1e-320 }, { dose: 1e308, du: "mg" }]) {
    assert.equal(calculate({ ...example, ...changed }).reason, "range");
  }
});
test("detects volume above each syringe capacity, preserving calculated volume", () => {
  for (const syr of [30, 50, 100]) {
    const equal = calculate({ ...example, syr, vial: 1, dose: 1000, dil: syr / 100 });
    assert.equal(equal.over, false);
    const over = calculate({ ...example, syr, vial: 1, dose: 1000, dil: syr / 100 + 0.00001 });
    assert.equal(over.over, true);
  }
});
test("detects a quantity exceeding the whole vial", () => {
  assert.equal(calculate({ ...example, dose: 5000 }).big, false);
  assert.equal(calculate({ ...example, dose: 5001 }).big, true);
});
test("marks use machine tolerance, never clinically meaningful rounding", () => {
  assert.equal(tickInfo(10, 2).on, true);
  assert.equal(tickInfo(0.1 + 0.2, 0.1).on, true);
  assert.deepEqual(tickInfo(10.001, 2), { on: false, lo: 10, hi: 12 });
  assert.deepEqual(tickInfo(9, 2), { on: false, lo: 8, hi: 10 });
  assert.equal(tickInfo(9, 1).on, true);
  assert.equal(tickInfo(1e-20, 2).on, false);
});
test("tiny quantities cannot bypass the whole-vial warning", () => {
  assert.equal(calculate({ ...example, vial: 1e-20, dose: 1e-15 }).big, true);
});
test("format never displays a nonzero tiny result as zero", () => {
  assert.notEqual(format(1e-10), "0");
  assert.equal(format(10), "10");
  assert.equal(format(NaN), "—");
});
test("volume scales with dilution and dose while concentration is inverse", () => {
  for (const syr of [30, 50, 100]) for (const dil of [0.5, 1, 1.5, 2, 2.5, 3]) for (const dose of [10, 100, 250, 500]) {
    const r = calculate({ ...example, syr, dil, dose });
    assert.equal(r.valid, true);
    near(r.ui / 100, r.ml);
    near(r.ml * r.conc, r.doseBase);
    near(calculate({ ...example, syr, dil: dil * 2, dose }).ui, r.ui * 2);
  }
});

test("liquid mode reads concentration per mL without requiring a diluent", () => {
  const r = calculate({ ...example, mode: "liquid", vial: 2.5, dil: NaN });
  assert.equal(r.valid, true);
  near(r.ui, 10);
  near(r.ml, 0.1);
  assert.equal(r.doses, null);
});
test("liquid concentration is not mistaken for total vial content", () => {
  const r = calculate({ ...example, mode: "liquid", vial: 2.5, dose: 5000 });
  assert.equal(r.over, true);
  assert.equal(r.big, false);
  assert.equal(r.doses, null);
});

const page = fs.readFileSync(require.resolve("./calculadora.html"), "utf8");
const inline = fs.readFileSync(require.resolve("./calculadora-app.js"), "utf8");
const prefix = inline.split("// Render Syringe SVG")[0];
const storage = new Map();
const context = {
  PeptideCalculator: require("./calculadora.js"),
  window: { localStorage: { getItem: (key) => storage.get(key) ?? null } },
};
vm.runInNewContext(prefix + "; this.adapter = { calc, fmt, normalizeState, readSaved, setState: (value) => state = {...state,...value} };", context);

test("the deferred interface script parses and retains advanced controls", () => {
  new vm.Script(inline);
  for (const id of ["mode-liquid", "syringeZoomContainer", "freqChips", "mixDateInput", "savedList", "themeBtn", "shareBtn"]) {
    assert.ok(page.includes('id="' + id + '"'));
  }
  assert.ok(page.includes('alt="LGR Fitness LLC"'));
  assert.match(page, /src="calculadora\.js[^" ]*" defer/);
  assert.match(page, /src="calculadora-app\.js[^" ]*" defer/);
});
test("the interface uses the tested calculator for both preparation modes", () => {
  context.adapter.setState({ mode: "mix", syr: 100, vial: "5", vialUnit: "mg", diluent: "2", dose: "250", doseUnit: "mcg" });
  near(context.adapter.calc().ui, 10);
  context.adapter.setState({ mode: "liquid", vial: "2.5", diluent: "" });
  near(context.adapter.calc().ui, 10);
  assert.equal(context.adapter.calc().doses, null);
  assert.equal(context.adapter.fmt("2.5"), "2.5");
});
test("corrupt or unexpected saved data cannot crash the interface", () => {
  for (const data of ["{bad json", "null", "{}", "[null,3,{}]"]) {
    storage.set("pepcalc.saved", data);
    assert.equal(context.adapter.readSaved().length, 0);
  }
  storage.set("pepcalc.saved", JSON.stringify([{ name: "Test", summaryLine: "Example", state: { mode: "liquid" } }]));
  assert.equal(context.adapter.readSaved().length, 1);
});
test("saved device and unit values are normalized before loading", () => {
  const normalized = context.adapter.normalizeState({ mode: "other", syr: 999, vialUnit: "g", doseUnit: "ml", mixDate: "bad", freq: "other" });
  assert.equal(normalized.mode, "mix");
  assert.equal(normalized.syr, 100);
  assert.equal(normalized.vialUnit, "mg");
  assert.equal(normalized.doseUnit, "mcg");
  assert.equal(normalized.mixDate, "");
  assert.equal(normalized.freq, "");
  assert.equal(context.adapter.normalizeState({ mixDate: "2026-10-10" }).mixDate, "2026-10-10");
});

test("saved dates must be real calendar dates", () => {
  for (const mixDate of ["2026-02-29", "2026-04-31", "2026-00-10", "2026-13-01", "0000-01-01", "bad"]) {
    assert.equal(context.adapter.normalizeState({ mixDate }).mixDate, "");
  }
  assert.equal(context.adapter.normalizeState({ mixDate: "2028-02-29" }).mixDate, "2028-02-29");
});

test("inherited object names cannot become stored units or frequencies", () => {
  const normalized = context.adapter.normalizeState({ vialUnit: "constructor", doseUnit: "toString", freq: "__proto__" });
  assert.equal(normalized.vialUnit, "mg");
  assert.equal(normalized.doseUnit, "mcg");
  assert.equal(normalized.freq, "");
});

test("whole portions tolerate floating point error without exceeding safe integer range", () => {
  assert.equal(wholePortions(2.9999999999999996), 3);
  assert.equal(wholePortions(2.99), 2);
  assert.equal(wholePortions(Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER);
  assert.equal(wholePortions(1e12 + 0.125), 1e12);
  assert.equal(wholePortions(Infinity), null);
});
