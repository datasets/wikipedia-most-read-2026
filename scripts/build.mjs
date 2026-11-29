// Builds data/*.csv from the archived Wikimedia Pageviews API responses.
// - data/monthly-top.csv: each edition's monthly top-1000 list, articles only.
// - data/top-100-2026.csv: per edition, the 100 articles with the most views
//   summed over the months in which they made the monthly top list, with
//   suspected_automated: OUR screening heuristic (not Wikimedia's), true when the
//   published desktop_share s <= m/10 or (1-s) <= (1-m)/10, where m is the median
//   published desktop_share across that edition's 100 aggregate rows.
// Non-article pages are dropped: any title whose prefix before ":" is a name,
// canonical name or alias of a non-content namespace on that wiki (Special:,
// Wikipedia:, Portal:, File:, Category:, Help:, User:, Talk:, Template: and their
// local names; Spanish "Anexo:" lists are content and kept), the wiki's main page
// and the article-namespace redirects to it (e.g. "Hauptseite"), and "-"
// (requests whose title the pipeline could not determine).
// Writes archive/excluded-pages.csv listing every dropped row's title and views.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EDITIONS = ["en", "de", "es", "fr", "ja", "ru", "it", "pt", "zh", "ar"];
const TOP_N = 100;

const csvCell = (v) => {
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const writeCsv = (path, header, rows) =>
  writeFileSync(path, [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n");

function exclusionRules(ed) {
  const si = JSON.parse(readFileSync(join(ROOT, "archive", "siteinfo", `${ed}.wikipedia-siteinfo.json`), "utf8")).query;
  // Every namespace that is not a content namespace (on these wikis, content is
  // the main namespace plus Spanish Wikipedia's "Anexo" lists namespace).
  const prefixes = new Set();
  const nonContent = new Set(Object.values(si.namespaces).filter((ns) => !ns.content).map((ns) => ns.id));
  for (const ns of Object.values(si.namespaces)) {
    if (!nonContent.has(ns.id)) continue;
    for (const n of [ns.name, ns.canonical]) if (n) prefixes.add(n.toLowerCase());
  }
  for (const a of si.namespacealiases) if (nonContent.has(a.id)) prefixes.add(a.alias.toLowerCase());
  // MediaWiki title form: spaces, first letter upper case.
  const norm = (t) => { const s = t.replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
  const mainPages = new Set([norm(si.general.mainpage), "Main Page"]);
  const redirects = JSON.parse(readFileSync(join(ROOT, "archive", "siteinfo", `${ed}.wikipedia-mainpage-redirects.json`), "utf8")).query.backlinks;
  for (const r of redirects) mainPages.add(norm(r.title));
  // Titles that are not pages: "wiki.phtml" is a legacy URL entry point, not an
  // article (20 rows across the pt, de, ru, en, fr, ar, es and it lists). Hand-checked
  // against archive/checks/page-status/. Other "missing" titles there are kept
  // under the title reported (the archive does not say if renamed or deleted).
  const notPages = new Set(["wiki.phtml", "Wiki.phtml"]);
  return (article) => {
    if (article === "-") return "unknown title (-)";
    if (notPages.has(article)) return "not a page (legacy URL)";
    if (mainPages.has(norm(article))) return "main page or a redirect to it";
    const i = article.indexOf(":");
    if (i > 0) {
      const p = article.slice(0, i).replace(/_/g, " ").toLowerCase();
      if (prefixes.has(p)) return `namespace ${article.slice(0, i)}`;
    }
    return null;
  };
}

const files = readdirSync(join(ROOT, "archive", "api")).filter((f) => f.endsWith(".json")).sort();
const monthly = [];
const excluded = [];
const months = new Set();
for (const ed of EDITIONS) {
  const why = exclusionRules(ed);
  for (const f of files.filter((f) => f.startsWith(`top-${ed}.wikipedia-`))) {
    const item = JSON.parse(readFileSync(join(ROOT, "archive", "api", f), "utf8")).items[0];
    if (item.access !== "all-access" || item.day !== "all-days" || item.project !== `${ed}.wikipedia`) throw new Error(`unexpected response in ${f}`);
    // Lists hold 1000 rows, or 999 when the API gives two pages the same rank.
    if (item.articles.length < 990 || item.articles.length > 1000) throw new Error(`${f}: ${item.articles.length} rows`);
    const month = `${item.year}-${item.month}`;
    months.add(month);
    let kept = 0;
    let rank = 0;
    let prevViews = Infinity;
    let prevKeptViews = null;
    const seen = new Set();
    for (const a of [...item.articles].sort((x, y) => x.rank - y.rank || y.views - x.views)) {
      if (a.views > prevViews) throw new Error(`${f}: views not descending at source rank ${a.rank}`);
      prevViews = a.views;
      const reason = why(a.article);
      if (reason) {
        excluded.push([`${ed}.wikipedia`, month, a.rank, a.article.replace(/_/g, " "), a.views, reason]);
        continue;
      }
      if (seen.has(a.article)) throw new Error(`${f}: duplicate ${a.article}`);
      seen.add(a.article);
      // Standard competition ranking among articles: equal views share a rank.
      kept += 1;
      if (a.views !== prevKeptViews) rank = kept;
      prevKeptViews = a.views;
      monthly.push({ edition: `${ed}.wikipedia`, month, rank, source_rank: a.rank, article: a.article.replace(/_/g, " "), views: a.views });
    }
  }
}

const monthList = [...months].sort();
for (const ed of EDITIONS) {
  const got = new Set(monthly.filter((r) => r.edition === `${ed}.wikipedia`).map((r) => r.month));
  if (got.size !== monthList.length) throw new Error(`${ed}: months ${[...got]} vs ${monthList}`);
}

mkdirSync(join(ROOT, "data"), { recursive: true });
writeCsv(
  join(ROOT, "data", "monthly-top.csv"),
  ["edition", "month", "rank", "source_rank", "article", "views"],
  monthly.map((r) => [r.edition, r.month, r.rank, r.source_rank, r.article, r.views]),
);

const top = [];
for (const ed of EDITIONS) {
  const agg = new Map();
  for (const r of monthly.filter((r) => r.edition === `${ed}.wikipedia`)) {
    const a = agg.get(r.article) || { views: 0, months: 0, best: Infinity, peak: null, peakViews: -1 };
    a.views += r.views;
    a.months += 1;
    a.best = Math.min(a.best, r.rank);
    if (r.views > a.peakViews) { a.peakViews = r.views; a.peak = r.month; }
    agg.set(r.article, a);
  }
  // Desktop views (agent=user) for the leading articles, from scripts/fetch-checks.mjs.
  const deskFile = join(ROOT, "archive", "checks", "desktop", `${ed}.wikipedia-index.json`);
  const desk = existsSync(deskFile) ? JSON.parse(readFileSync(deskFile, "utf8")).files : {};
  const sorted = [...agg.entries()].sort((x, y) => y[1].views - x[1].views || x[0].localeCompare(y[0]));
  let rank = 0;
  const rows = [];
  sorted.slice(0, TOP_N).forEach(([article, a], i) => {
    if (i === 0 || a.views !== sorted[i - 1][1].views) rank = i + 1;
    // Desktop share of the counted views: desktop views in the months the article
    // was in the monthly top list, divided by its all-access views in those months.
    let share = "";
    if (desk[article]) {
      const inTop = new Set(monthly.filter((r) => r.edition === `${ed}.wikipedia` && r.article === article).map((r) => r.month));
      const d = desk[article].filter(([m]) => inTop.has(m)).reduce((s, [, v]) => s + v, 0);
      if (d > a.views) throw new Error(`${ed} ${article}: desktop views above total`);
      share = (d / a.views).toFixed(3);
    }
    rows.push([`${ed}.wikipedia`, rank, article, a.views, a.months, a.best, a.peak, share]);
  });
  // suspected_automated: our heuristic on the published (3-decimal) desktop_share,
  // against the edition median of the 100 rows, computed before any filtering.
  const shares = rows.map((r) => r[7]).filter((v) => v !== "").map(Number).sort((x, y) => x - y);
  if (shares.length !== rows.length) throw new Error(`${ed}: missing desktop_share`);
  const n = shares.length;
  const m = n % 2 ? shares[(n - 1) / 2] : (shares[n / 2 - 1] + shares[n / 2]) / 2;
  for (const r of rows) {
    const s = Number(r[7]);
    top.push([...r, s <= m / 10 || 1 - s <= (1 - m) / 10]);
  }
}
writeCsv(
  join(ROOT, "data", "top-100-2026.csv"),
  ["edition", "rank", "article", "views", "months_in_top", "best_monthly_rank", "peak_month", "desktop_share", "suspected_automated"],
  top,
);

writeCsv(
  join(ROOT, "archive", "excluded-pages.csv"),
  ["edition", "month", "source_rank", "title", "views", "reason"],
  excluded,
);

console.log(`months ${monthList[0]} to ${monthList.at(-1)} (${monthList.length})`);
console.log(`monthly-top.csv ${monthly.length} rows; top-100-2026.csv ${top.length} rows; excluded ${excluded.length} rows`);
