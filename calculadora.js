const PeptideCalculator = (() => {
  const syringes = { 30: { ml: 0.3, step: 1, every: 5 }, 50: { ml: 0.5, step: 1, every: 5 }, 100: { ml: 1, step: 2, every: 10 } };
  const units = { mg: { factor: 1000, family: "mass" }, mcg: { factor: 1, family: "mass" }, iu: { factor: 1, family: "iu" } };
  const unitText = { mg: "mg", mcg: "mcg", iu: "UI del fármaco" };
  const positive = (value) => Number.isFinite(value) && value > 0;
  const close = (a, b) => Math.abs(a - b) <= Number.EPSILON * Math.max(Number.MIN_VALUE, Math.abs(a), Math.abs(b)) * 8;

  function calculate(p) {
    if (!p || !Object.hasOwn(syringes, p.syr) || !Object.hasOwn(units, p.vu) || !Object.hasOwn(units, p.du)) return { valid: false, reason: "unit" };
    if (p.mode !== undefined && p.mode !== "mix" && p.mode !== "liquid") return { valid: false, reason: "mode" };
    const liquid = p.mode === "liquid";
    const dilution = liquid ? 1 : p.dil;
    if (![p.vial, dilution, p.dose].every(positive)) return { valid: false, reason: "empty" };
    if (units[p.vu].family !== units[p.du].family) return { valid: false, reason: "family" };
    const vialBase = p.vial * units[p.vu].factor;
    const doseBase = p.dose * units[p.du].factor;
    const conc = vialBase / dilution;
    const per = conc / 100;
    const ml = doseBase / conc;
    const ui = ml * 100;
    const doses = vialBase / doseBase;
    if (![vialBase, doseBase, conc, per, ml, ui, doses].every(positive) || doses > Number.MAX_SAFE_INTEGER) {
      return { valid: false, reason: "range" };
    }
    return {
      valid: true, vialBase, doseBase, conc, per, ml, ui, doses: liquid ? null : doses,
      family: units[p.vu].family, base: units[p.vu].family === "mass" ? "mcg" : "UI del fármaco",
      over: ui > p.syr && !close(ui, p.syr),
      big: !liquid && doseBase > vialBase && !close(doseBase, vialBase),
    };
  }

  function tickInfo(ui, step) {
    const nearest = Math.round(ui / step) * step;
    return close(ui, nearest)
      ? { on: true, at: nearest }
      : { on: false, lo: Math.floor(ui / step) * step, hi: Math.ceil(ui / step) * step };
  }

  function format(value) {
    if (!Number.isFinite(value)) return "—";
    if (value !== 0 && (Math.abs(value) < 0.0001 || Math.abs(value) >= 1000000)) return value.toExponential(5);
    return value.toLocaleString("en-US", { maximumSignificantDigits: 8, useGrouping: false });
  }

  function wholePortions(doses) {
    if (!Number.isFinite(doses) || doses < 0 || doses > Number.MAX_SAFE_INTEGER) return null;
    const rounded = Math.round(doses);
    const tolerance = Math.min(1e-9, Number.EPSILON * Math.max(1, doses) * 8);
    return Math.abs(doses - rounded) <= tolerance ? rounded : Math.floor(doses);
  }

  return { syringes, unitText, calculate, tickInfo, format, wholePortions };
})();

if (typeof module !== "undefined" && module.exports) module.exports = PeptideCalculator;
