const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const pages = ["index.html", "contacto.html", "calculadora.html", "protocolo.html"];

test("all local page assets and navigation targets exist", () => {
  for (const page of pages) {
    for (const match of read(page).matchAll(/\b(?:href|src)="([^"#]+)"/g)) {
      const url = match[1];
      if (/^(?:https?:|mailto:|data:)/.test(url)) continue;
      const file = url.split(/[?#]/)[0];
      assert.ok(fs.existsSync(path.join(__dirname, file)), `${page}: missing ${file}`);
    }
  }
});

test("all pages include one main landmark, viewport and matching canonical URL", () => {
  for (const page of pages) {
    const html = read(page);
    assert.equal([...html.matchAll(/<main\b/g)].length, 1, page);
    assert.equal([...html.matchAll(/<\/main>/g)].length, 1, page);
    assert.match(html, /name="viewport"/);
    assert.match(html, /rel="canonical"/);
    assert.match(html, /class="skip-link"/);
  }
});

test("the protocol page keeps its sections and every page can open it", () => {
  const protocol = read("protocolo.html");
  for (const id of ["perfil", "horario", "calendario", "rotacion", "como", "interacciones", "analisis", "faltan", "cambios", "fuentes"]) {
    assert.match(protocol, new RegExp(`id="${id}"`));
  }
  assert.match(protocol, /Solo informativo\./);
  assert.match(protocol, /name="robots" content="noindex, nofollow"/);
  assert.match(read("protocolo.js"), /Testosterona/);
  for (const page of pages) assert.match(read(page), /href="protocolo\.html"/);
});

test("the four original Stripe buttons are retained and the loader is included once", () => {
  const html = read("index.html");
  for (const id of ["buy_btn_1UNjPzEPq81s3Y6rfD4Io8Ni", "buy_btn_1UNjCVEPq81s3Y6rrYIeeTxJ", "buy_btn_1UNjBPEPq81s3Y6rROCnXkoW", "buy_btn_1UNj7oEPq81s3Y6rkTIWdWui"]) {
    assert.ok(html.includes(id));
  }
  assert.equal([...html.matchAll(/https:\/\/js\.stripe\.com\/v3\/buy-button\.js/g)].length, 1);
});

test("business contacts are preserved and form data never default to URL parameters", () => {
  const html = read("contacto.html");
  for (const email of ["alejandro@lgrfitness.site", "lisandra@lgrfitness.site", "info@lgrfitness.site"]) assert.ok(html.includes(`mailto:${email}`));
  assert.match(html, /<form[^>]*method="post"/);
});

test("optimized logos remain substantially lighter than the untouched original", () => {
  const size = (file) => fs.statSync(path.join(__dirname, "assets", file)).size;
  assert.ok(size("lgr-fitness-logo-256.png") < size("lgr-fitness-logo.png") * 0.1);
  assert.ok(size("lgr-fitness-logo-512.png") < size("lgr-fitness-logo.png") * 0.3);
});

function contactHarness(search = "") {
  const handlers = {};
  class Input {
    constructor(value = "") { this.value = value; this.validity = ""; }
    setCustomValidity(value) { this.validity = value; }
  }
  class Select extends Input {
    constructor(options) { super(options[0].value); this.options = options; }
    get selectedOptions() { return this.options.filter((option) => option.value === this.value); }
  }
  const fields = {
    nombre: new Input("  Persona de prueba  "), email: new Input("test@example.com"), mensaje: new Input("  Consulta general  "),
    plan: new Select([{ value: "orientacion", textContent: "Quiero orientación" }, { value: "premium", textContent: "Plan Premium" }]),
    area: new Select([{ value: "general", textContent: "Asesoría general" }, { value: "presencial", textContent: "Entreno Presencial" }]),
  };
  const note = { textContent: "" }, fallback = { hidden: true };
  const form = {
    elements: { namedItem: (name) => fields[name] },
    querySelector: (selector) => selector === "[data-form-note]" ? note : fallback,
    addEventListener: (type, callback) => { handlers[type] = callback; },
    reportValidity: () => !Object.values(fields).some((field) => field.validity),
  };
  const location = { search, href: "" };
  vm.runInNewContext(read("script.js"), {
    document: { querySelector: (selector) => selector === "[data-contact-form]" ? form : null, querySelectorAll: () => [], addEventListener() {} },
    window: { location, matchMedia: () => ({ addEventListener() {} }) },
    HTMLSelectElement: Select, HTMLInputElement: Input, HTMLTextAreaElement: Input, Element: Input,
    URLSearchParams, Date, FormData: class { constructor() {} get(name) { return fields[name].value; } },
  });
  return { fields, handlers, location, note, fallback };
}

test("contact query parameters only select existing services and plans", () => {
  const valid = contactHarness("?plan=premium&area=presencial");
  assert.equal(valid.fields.plan.value, "premium");
  assert.equal(valid.fields.area.value, "presencial");
  const invalid = contactHarness("?plan=other&area=unknown");
  assert.equal(invalid.fields.plan.value, "orientacion");
  assert.equal(invalid.fields.area.value, "general");
});

test("contact prepares an encoded email locally and keeps a retry link", () => {
  const h = contactHarness("?plan=premium");
  h.fields.mensaje.value = "Consulta & entrenamiento #1\nTexto adicional";
  h.handlers.submit({ preventDefault() {} });
  assert.match(h.location.href, /^mailto:info@lgrfitness\.site\?subject=/);
  const query = new URLSearchParams(h.location.href.split("?")[1]);
  assert.match(query.get("body"), /Nombre: Persona de prueba\n/);
  assert.ok(query.get("body").includes(h.fields.mensaje.value));
  assert.equal(h.fallback.href, h.location.href);
  assert.equal(h.fallback.hidden, false);
  h.handlers.input({ target: h.fields.mensaje });
  assert.equal(h.fallback.hidden, true);
  assert.equal(h.note.textContent, "");
});

test("whitespace-only contact requests are rejected and recover after editing", () => {
  const h = contactHarness();
  h.fields.nombre.value = "   ";
  h.handlers.submit({ preventDefault() {} });
  assert.equal(h.location.href, "");
  assert.ok(h.fields.nombre.validity);
  h.fields.nombre.value = "Persona";
  h.handlers.input({ target: h.fields.nombre });
  h.handlers.submit({ preventDefault() {} });
  assert.match(h.location.href, /^mailto:/);
});
