// Run against a local production build. Never submit forms or follow external links.
import { readFileSync } from "node:fs";
import { get as httpGet } from "node:http";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as wait } from "node:timers/promises";

const port = "3218";
const origin = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, [
  createRequire(import.meta.url).resolve("next/dist/bin/next"),
  "start", "-H", "127.0.0.1", "-p", port,
], { stdio: "inherit" });
const get = (path) => fetch(origin + path, { redirect: "manual" });

try {
  for (let i = 0; i < 80; i++) {
    await wait(125);
    assert.equal(server.exitCode, null, "Failed to start test server");
    if (await get("/robots.txt").catch(() => null)) break;
  }
  for (const host of ["alkeiflv.com", "test--3200--preview.chatgpt.site", "stage.example.org"]) {
    const header = await new Promise((resolve, reject) => {
      httpGet(origin, { headers: { host } }, response => {
        response.resume();
        resolve(response.headers["x-robots-tag"]);
      }).on("error", reject);
    });
    if (host === "alkeiflv.com" && process.env.SITE_INDEXABLE === "true") assert.equal(header, undefined);
    else assert.match(header ?? "", /noindex/, host);
  }
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /Sitemap: https:\/\/alkeiflv\.com\/sitemap.xml/);
  const sitemap = await (await get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  assert.ok(paths.includes("/") && paths.includes("/menu"));
  assert.ok(!paths.includes("/reservations"));
  for (const path of ["/reservations", "/en/reservations", "/ar/reservations"]) {
    const response = await get(path);
    assert.equal(response.status, 307);
    assert.equal(new URL(response.headers.get("location"), origin).pathname, "/location-contact");
  }
  const pages = new Map();
  const descriptions = new Set();
  const titles = new Set();
  assert.equal(paths.length, new Set(paths).size);
  const production = process.env.SITE_INDEXABLE === "true";
  for (const path of paths) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.equal(html.match(/<h1\b/g)?.length, 1, path);
    const robotsMeta = html.match(/name="robots" content="([^"]+)"/)?.[1];
    assert.ok(robotsMeta?.startsWith(production ? "index," : "noindex,"), path);
    if (!production) assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
    const description = html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(description && !descriptions.has(description), path);
    descriptions.add(description);
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(image, / alt="[^"]*"/, path);
    }
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), path);
    titles.add(title);
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(new URL(canonical).href, new URL(path, "https://alkeiflv.com").href);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
      .map(([, data]) => JSON.parse(data));
    const business = schemas.find(s => s["@type"] === "Restaurant");
    assert.equal(business.openingHoursSpecification.length, 7);
    assert.ok(html.includes("tel:" + business.telephone));
    assert.ok(html.includes("https://wa.me/" + business.telephone.slice(1)));
    assert.ok(html.includes(business.hasMap));
    assert.equal(business.hasMenu, "https://alkeiflv.com/menu");
    assert.doesNotMatch(html, /<form\b|temporarily unavailable|message form|inquiry form/i, path);
    if (path.startsWith("/legal/")) {
      const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? "";
      assert.doesNotMatch(main, /placeholder|pending final review|do not treat as binding/i, path);
      assert.ok(main.includes("tel:" + business.telephone) && main.includes("mailto:"), path);
    }
    const contacts = [...html.matchAll(/href="((?:tel|mailto):[^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(new Set(contacts), new Set([
      "tel:+17026409999", "mailto:alkeifrestaurantandloungevegas@gmail.com",
    ]), path);
    assert.equal(business.potentialAction, undefined);
    assert.equal(business.acceptsReservations, undefined);
    assert.doesNotMatch(html, /href="[^"]*\/reservations|ReserveAction/i);
    const types = schemas.map(s => s["@type"]);
    assert.ok(types.includes("Restaurant"), path);
    if (path === "/menu") {
      const sections = schemas.find(s => s["@type"] === "Menu").hasMenuSection;
      const entries = sections.flatMap(section => section.hasMenuItem.map(item => {
        const [cash, nonCash, ...special] = item.offers;
        assert.ok(item.offers.every(o => o.priceCurrency === "USD" && /^\d+\.\d{2}$/.test(o.price)));
        assert.deepEqual([cash.name, nonCash.name], ["Regular · Cash", "Regular · Non-Cash"]);
        assert.deepEqual(special.map(o => o.price), item.name === "Mazaya Hookah" ? ["14.99", "15.59"] : []);
        return [section.name, item.name, cash.price, nonCash.price].join(",");
      }));
      assert.equal(sections.length, 11);
      assert.equal(entries.length, 42);
      const approved = readFileSync("docs/menu-confirmation.csv", "utf8").trim().split(/\r?\n/).slice(1);
      assert.deepEqual(entries, approved);
    }
    if (path === "/faq") assert.ok(types.includes("FAQPage"));
    pages.set(path, html);
  }
  const links = new Set();
  for (const [source, html] of pages) {
    for (const [, href] of html.matchAll(/<a\b[^>]*?href="([/#][^"]*)"/g)) {
      const url = new URL(href, origin + source);
      assert.ok(pages.has(url.pathname), href);
      if (url.hash) assert.ok(pages.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'), href);
      links.add(url.pathname + url.hash);
    }
  }
  for (const asset of ["/icon", "/apple-icon", "/en/opengraph-image", "/en/twitter-image"]) {
    const response = await get(asset);
    assert.equal(response.status, 200, asset);
    assert.match(response.headers.get("content-type"), /^image\//);
  }
  for (const [path, target, status] of [["/en", "/", 308], ["/ar/menu", "/menu", 301], ["/en/menu?q=1", "/menu?q=1", 308]]) {
    const response = await get(path);
    assert.equal(response.status, status);
    assert.equal(new URL(response.headers.get("location"), origin).href, origin + target);
  }
  assert.equal((await get("/nonexistent-route")).status, 404);
  console.log(`Verified ${pages.size} pages, ${links.size} link targets, metadata, icons and redirects.`);
} finally {
  server.kill();
}
