const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = Number(process.env.LGR_PREVIEW_PORT || 4173);
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/contacto.html", ["contacto.html", "text/html; charset=utf-8"]],
  ["/calculadora.html", ["calculadora.html", "text/html; charset=utf-8"]],
  ["/protocolo.html", ["protocolo.html", "text/html; charset=utf-8"]],
  ["/protocolo.css", ["protocolo.css", "text/css; charset=utf-8"]],
  ["/protocolo.js", ["protocolo.js", "text/javascript; charset=utf-8"]],
  ["/calculadora.css", ["calculadora.css", "text/css; charset=utf-8"]],
  ["/calculadora.js", ["calculadora.js", "text/javascript; charset=utf-8"]],
  ["/calculadora-app.js", ["calculadora-app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/script.js", ["script.js", "text/javascript; charset=utf-8"]],
  ["/assets/lgr-fitness-logo.png", ["assets/lgr-fitness-logo.png", "image/png"]],
  ["/assets/lgr-fitness-logo-256.png", ["assets/lgr-fitness-logo-256.png", "image/png"]],
  ["/assets/lgr-fitness-logo-512.png", ["assets/lgr-fitness-logo-512.png", "image/png"]],
]);

const server = http.createServer((request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let url;
  try { url = new URL(request.url, "http://localhost"); }
  catch {
    response.writeHead(400).end("Invalid URL");
    return;
  }
  const file = files.get(url.pathname);
  if (!file) {
    response.writeHead(404).end("Not found");
    return;
  }
  fs.readFile(path.join(__dirname, file[0]), (error, contents) => {
    if (error) {
      response.writeHead(500).end("File unavailable");
      return;
    }
    response.writeHead(200, {
      "Content-Type": file[1],
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : contents);
  });
});

if (require.main === module) {
  server.listen(port, "127.0.0.1", () => {
    console.log("LGR Fitness preview: http://localhost:" + server.address().port);
  });
}

module.exports = server;
