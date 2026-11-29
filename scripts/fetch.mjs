// Downloads the Wikimedia Pageviews API monthly top-1000 lists for ten Wikipedia
// editions, January 2026 to END_MONTH (default 2026-10), into archive/api/.
// One request at a time with a pause between them, as Wikimedia's Analytics API
// access policy asks ("wait for each request to finish before sending another").
// Usage: node scripts/fetch.mjs [END_MONTH as YYYY-MM]
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "archive", "api");
export const EDITIONS = ["en", "de", "es", "fr", "ja", "ru", "it", "pt", "zh", "ar"];
const END = process.argv[2] || "2026-10";
const endMonth = Number(END.slice(5, 7));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(OUT, { recursive: true });
mkdirSync(join(ROOT, "archive", "siteinfo"), { recursive: true });

async function get(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (res.ok) return res.text();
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

for (const ed of EDITIONS) {
  for (let m = 1; m <= endMonth; m++) {
    const mm = String(m).padStart(2, "0");
    const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/${ed}.wikipedia/all-access/2026/${mm}/all-days`;
    const body = await get(url);
    const n = JSON.parse(body).items[0].articles.length;
    writeFileSync(join(OUT, `top-${ed}.wikipedia-2026-${mm}.json`), body);
    console.log(`${ed} 2026-${mm}: ${n} articles`);
    await sleep(1000);
  }
}

// The top endpoint takes no agent parameter. This check shows its counts are
// agent=user (bots and detected automated traffic excluded): the per-article
// endpoint's agent=user monthly count for the October 2026 English no. 1 article
// equals its top-list count.
const checks = {};
for (const agent of ["user", "all-agents", "automated", "spider"]) {
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/${agent}/Christa_Pike/monthly/2026100100/2026103100`;
  checks[agent] = JSON.parse(await get(url));
  await sleep(1000);
}
writeFileSync(join(ROOT, "archive", "agent-check-en-Christa_Pike-2026-10.json"), JSON.stringify(checks, null, 1) + "\n");
console.log("agent check saved");

// Namespace names (local, canonical and aliases) and the main page title of each
// edition, from the MediaWiki Action API, so the build can drop non-article pages.
for (const ed of EDITIONS) {
  const url = `https://${ed}.wikipedia.org/w/api.php?action=query&meta=siteinfo&siprop=general%7Cnamespaces%7Cnamespacealiases&format=json&formatversion=2`;
  const body = await get(url);
  writeFileSync(join(ROOT, "archive", "siteinfo", `${ed}.wikipedia-siteinfo.json`), body);
  console.log(`${ed} siteinfo saved`);
  await sleep(1000);
}

// Redirects to each edition's main page (e.g. "Hauptseite" on German Wikipedia):
// views of these are main-page views and the build drops them.
for (const ed of EDITIONS) {
  const si = JSON.parse(readFileSync(join(ROOT, "archive", "siteinfo", `${ed}.wikipedia-siteinfo.json`), "utf8"));
  const main = si.query.general.mainpage;
  const url = `https://${ed}.wikipedia.org/w/api.php?action=query&list=backlinks&bltitle=${encodeURIComponent(main)}&blfilterredir=redirects&blnamespace=0&bllimit=max&format=json&formatversion=2`;
  const body = await get(url);
  writeFileSync(join(ROOT, "archive", "siteinfo", `${ed}.wikipedia-mainpage-redirects.json`), body);
  console.log(`${ed} main page redirects: ${JSON.parse(body).query.backlinks.length}`);
  await sleep(1000);
}
