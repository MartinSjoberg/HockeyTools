"use strict";

const assert = require("node:assert/strict");
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const { once } = require("node:events");
const { test } = require("node:test");

test("preview serves the built site without caching", { timeout: 10000 }, async (t) => {
  const server = spawn(process.execPath, ["preview-site.js"], {
    cwd: __dirname,
    env: { ...process.env, PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  t.after(() => server.kill());
  const output = await Promise.race([
    once(server.stdout, "data").then(([data]) => data.toString()),
    once(server, "exit").then(([code]) => { throw new Error(`Preview exited with code ${code}`); })
  ]);
  const match = output.match(/http:\/\/127\.0\.0\.1:\d+/);
  assert.ok(match, `Missing preview URL: ${output}`);
  const origin = match[0];

  const home = await fetch(`${origin}/`);
  assert.equal(home.status, 200);
  assert.equal(home.headers.get("cache-control"), "no-store");
  assert.equal(await home.text(), await fs.readFile(path.join(__dirname, "site-output", "index.html"), "utf8"));
  const stylesheet = await fetch(`${origin}/assets/styles.css`);
  assert.equal(stylesheet.status, 200);
  assert.match(stylesheet.headers.get("content-type"), /^text\/css/);
  assert.equal((await fetch(`${origin}/`, { method: "HEAD" })).status, 200);

  const guide = await fetch(`${origin}/rink-ice-temperature-skate-sharpening/`);
  assert.equal(guide.status, 200);
  assert.match(await guide.text(), /Ice temperature and skate sharpening/);

  const redirect = await fetch(`${origin}/skate-guides?from=test`, { redirect: "manual" });
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get("location"), "/skate-guides/?from=test");
  assert.equal((await fetch(`${origin}/does-not-exist/`)).status, 404);
  assert.equal((await fetch(`${origin}/%00`)).status, 400);
  assert.equal((await fetch(`${origin}/`, { method: "POST" })).status, 405);
});

test("preview rejects invalid ports", () => {
  const result = spawnSync(process.execPath, ["preview-site.js"], {
    cwd: __dirname,
    env: { ...process.env, PORT: "invalid" },
    encoding: "utf8"
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /PORT must be a number/);
});
