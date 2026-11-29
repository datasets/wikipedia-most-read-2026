// Second fetch, run after a first build: checks for the leading articles.
// 1. Page status (exists, missing, redirect) of each edition's 150 most-viewed
//    titles, from the MediaWiki Action API, 50 titles per request, used to
//    hand-check titles that are not pages at all (e.g. "wiki.phtml", a legacy URL).
// 2. Monthly desktop views (agent=user) of each edition's 100 most-viewed articles,
//    January to the last month in the data, from the per-article Pageviews API.
//    The build reports the desktop share of each article's counted views: a share
//    far above the edition's norm is a sign of automated traffic that Wikimedia's
//    bot detection did not catch.
// Usage: node scripts/build.mjs && node scripts/fetch-checks.mjs && node scripts/build.mjs
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EDITIONS = ["en", "de", "es", "fr", "ja", "ru", "it", "pt", "zh", "ar"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (res.ok) return res.text();
    if (res.status === 404) return null;
    if (res.status === 429 || res.status >= 500) {
      const wait = Number(res.headers.get("retry-after") || 10) * 1000;
      console.error(`${res.status} on ${url}; waiting ${wait} ms`);
      await sleep(wait);
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
  throw new Error(`gave up on ${url}`);
}

// Parse data/monthly-top.csv (titles may be quoted).
function parseCsv(text) {
  const rows = [];
  for (const line of text.trim().split("\n").slice(1)) {
    const cells = [];
    let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { cells.push(cur); cur = ""; }
      else cur += c;
    }
    cells.push(cur);
    rows.push(cells);
  }
  return rows;
}

const monthly = parseCsv(readFileSync(join(ROOT, "data", "monthly-top.csv"), "utf8"));
const months = [...new Set(monthly.map((r) => r[1]))].sort();
const last = months.at(-1);
const lastDay = new Date(Date.UTC(+last.slice(0, 4), +last.slice(5, 7), 0)).getUTCDate();

const statusDir = join(ROOT, "archive", "checks", "page-status");
const desktopDir = join(ROOT, "archive", "checks", "desktop");
mkdirSync(statusDir, { recursive: true });
mkdirSync(desktopDir, { recursive: true });

for (const ed of EDITIONS) {
  const agg = new Map();
  for (const r of monthly.filter((r) => r[0] === `${ed}.wikipedia`)) agg.set(r[4], (agg.get(r[4]) || 0) + Number(r[5]));
  const ranked = [...agg.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]);

  // 1. page status, 150 titles in 3 requests
  const statusFile = join(statusDir, `${ed}.wikipedia.json`);
  if (!existsSync(statusFile)) {
    const pages = [];
    const top150 = ranked.slice(0, 150);
    for (let i = 0; i < top150.length; i += 50) {
      const titles = top150.slice(i, i + 50).join("|");
      const url = `https://${ed}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(titles)}&prop=info&format=json&formatversion=2`;
      pages.push(JSON.parse(await get(url)).query);
      await sleep(1000);
    }
    writeFileSync(statusFile, JSON.stringify(pages) + "\n");
    console.log(`${ed} page status saved`);
  }

  // 2. desktop views for the top 110 titles (a margin over 100 for titles the
  //    build drops as not being pages)
  const index = { edition: `${ed}.wikipedia`, start: months[0], end: last, files: {} };
  const indexFile = join(desktopDir, `${ed}.wikipedia-index.json`);
  const known = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, "utf8")).files : {};
  for (const article of ranked.slice(0, 110)) {
    if (known[article]) { index.files[article] = known[article]; continue; }
    const t = article.replace(/ /g, "_");
    const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${ed}.wikipedia/desktop/user/${encodeURIComponent(t)}/monthly/${months[0].replace("-", "")}0100/${last.replace("-", "")}${lastDay}00`;
    const body = await get(url);
    index.files[article] = body ? JSON.parse(body).items.map((i) => [i.timestamp.slice(0, 4) + "-" + i.timestamp.slice(4, 6), i.views]) : [];
    await sleep(500);
  }
  writeFileSync(indexFile, JSON.stringify(index) + "\n");
  console.log(`${ed} desktop views: ${Object.keys(index.files).length} articles`);
}
