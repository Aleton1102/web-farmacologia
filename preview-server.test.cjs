const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const server = require("./preview-server.cjs");

test.before(() => new Promise((resolve) => server.listen(0, "127.0.0.1", resolve)));
test.after(() => new Promise((resolve) => server.close(resolve)));

function request(path, method = "GET") {
  return new Promise((resolve, reject) => {
    http.request({ hostname: "127.0.0.1", port: server.address().port, path, method }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }));
    }).on("error", reject).end();
  });
}

test("preview serves every page and new calculator asset with query strings", async () => {
  for (const path of ["/", "/contacto.html?plan=premium", "/calculadora.html", "/protocolo.html", "/protocolo.css?v=20261129", "/protocolo.js?v=20261129", "/calculadora-app.js?v=20261029", "/calculadora.css?v=20261029", "/assets/lgr-fitness-logo-256.png", "/assets/lgr-fitness-logo-512.png"]) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.ok(response.body.length > 0, path);
    assert.equal(response.headers["x-content-type-options"], "nosniff");
    assert.equal(response.headers["cache-control"], "no-store");
  }
});

test("preview supports HEAD and rejects writes and private files", async () => {
  assert.equal((await request("/index.html", "HEAD")).body.length, 0);
  assert.equal((await request("/index.html", "POST")).status, 405);
  for (const path of ["/.git/config", "/gitdata/config", "/site.test.cjs", "/missing.html"]) assert.equal((await request(path)).status, 404);
});

test("malformed request URLs cannot stop the preview server", async () => {
  assert.equal((await request("http://[")).status, 400);
  assert.equal((await request("/index.html")).status, 200);
});
