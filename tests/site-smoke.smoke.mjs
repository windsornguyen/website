import { execFileSync, spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";
import assert from "node:assert/strict";

const serverPort = 4310;
const serverUrl = `http://127.0.0.1:${serverPort}`;

let serverProcess;

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(serverUrl);

      if (response.ok) {
        return;
      }
    } catch {}

    await delay(200);
  }

  throw new Error("Timed out waiting for the built site to start.");
}

test.before(async () => {
  execFileSync("pnpm", ["build"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "production",
    },
    stdio: "inherit",
  });

  serverProcess = spawn("pnpm", ["start"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(serverPort),
    },
    stdio: "ignore",
  });

  serverProcess.unref();

  await waitForServer();
});

test.after(async () => {
  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill("SIGTERM");
    await delay(250);
  }
});

test("homepage renders the personal site content", async () => {
  const html = await fetch(`${serverUrl}/`).then((response) => response.text());

  assert.match(html, /Windsor Nguyen/);
  assert.match(html, /One year at Dedalus/);
  assert.match(html, /\/blog\/first-post/);
  assert.match(html, /\/blog\/reflecting-on-2024/);
});

test("static build embeds routes needed for client navigation", async () => {
  const html = await readFile("build/client/index.html", "utf8");
  const manifestHref = html.match(/href="(\/assets\/manifest-[^"]+\.js)"/)?.[1];
  assert.ok(manifestHref, "missing initial React Router manifest asset");

  const manifestSource = (await readFile(`build/client${manifestHref}`, "utf8")).trim();
  const manifestPrefix = "window.__reactRouterManifest=";
  assert.ok(manifestSource.startsWith(manifestPrefix), "invalid React Router manifest prefix");
  assert.ok(manifestSource.endsWith(";"), "invalid React Router manifest suffix");

  const manifest = JSON.parse(manifestSource.slice(manifestPrefix.length, -1));

  assert.ok(manifest.routes["routes/blog"], "blog route requires runtime manifest discovery");
  assert.match(html, /"routeDiscovery":\{"mode":"initial"\}/);
});

test("blog posts render directly with 200 and no trailing-slash redirect", async () => {
  const responses = await Promise.all([
    fetch(`${serverUrl}/blog/first-post`, { redirect: "manual" }),
    fetch(`${serverUrl}/blog/reflecting-on-2024`, { redirect: "manual" }),
    fetch(`${serverUrl}/blog/one-year-at-dedalus`, { redirect: "manual" }),
  ]);

  for (const response of responses) {
    assert.equal(response.status, 200, `${response.url} returned ${response.status}`);
  }

  const [firstPostHtml, reflectionHtml, dedalusHtml] = await Promise.all(
    responses.map((response) => response.text()),
  );

  assert.match(firstPostHtml, /first post/);
  assert.match(firstPostHtml, /wanted to start a blog/);
  assert.match(reflectionHtml, /reflecting on 2024/);
  assert.match(reflectionHtml, /Get at least/);
  assert.match(dedalusHtml, /Princeton dorm room/);
  assert.doesNotMatch(dedalusHtml, /rel="stylesheet"/);
  assert.match(dedalusHtml, /<style>/);
});

test("hashed assets are served as immutable for one year", async () => {
  const html = await readFile("build/client/index.html", "utf8");
  const manifestHref = html.match(/href="(\/assets\/manifest-[^"]+\.js)"/)?.[1];
  assert.ok(manifestHref, "missing initial React Router manifest asset");

  const response = await fetch(`${serverUrl}${manifestHref}`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "public, max-age=31536000, immutable");
});

test("robots and sitemap are exposed", async () => {
  const robotsText = await fetch(`${serverUrl}/robots.txt`).then((response) => response.text());
  const sitemapXml = await fetch(`${serverUrl}/sitemap.xml`).then((response) => response.text());

  assert.match(robotsText, /Sitemap: https:\/\/windsornguyen\.com\/sitemap\.xml/);
  assert.match(sitemapXml, /https:\/\/windsornguyen\.com\/blog\/first-post/);
  assert.match(sitemapXml, /https:\/\/windsornguyen\.com\/blog\/reflecting-on-2024/);
});
