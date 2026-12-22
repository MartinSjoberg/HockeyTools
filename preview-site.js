"use strict";

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = path.join(__dirname, "site-output");
const portValue = process.env.PORT ?? "8000";
if (!/^\d+$/.test(portValue) || Number(portValue) > 65535) {
  console.error("PORT must be a number between 0 and 65535.");
  process.exit(1);
}
const port = Number(portValue);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8"
};

const server = http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let url;
  let pathname;
  try {
    url = new URL(request.url, "http://localhost");
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }
  if (pathname.includes("\0")) {
    response.writeHead(400).end("Bad request");
    return;
  }

  const file = path.resolve(root, `.${pathname}`);
  if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  fs.stat(file, (error, stats) => {
    if (error) {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") {
        response.writeHead(404).end("Not found");
      } else {
        console.error(`Cannot access ${file}:`, error);
        response.writeHead(500).end("Internal server error");
      }
      return;
    }

    if (stats.isDirectory() && !url.pathname.endsWith("/")) {
      response.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }

    const target = stats.isDirectory() ? path.join(file, "index.html") : file;
    fs.readFile(target, (readError, content) => {
      if (readError) {
        if (readError.code === "ENOENT" || readError.code === "ENOTDIR") {
          response.writeHead(404).end("Not found");
        } else {
          console.error(`Cannot read ${target}:`, readError);
          response.writeHead(500).end("Internal server error");
        }
        return;
      }
      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type": contentTypes[path.extname(target).toLowerCase()] || "application/octet-stream"
      });
      response.end(request.method === "HEAD" ? undefined : content);
    });
  });
});

server.on("error", (error) => {
  console.error("Preview server failed:", error.message);
  process.exitCode = 1;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Preview: http://127.0.0.1:${server.address().port}/ (press Ctrl+C to stop)`);
});
