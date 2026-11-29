# Provenance

All files retrieved on 2026-11-29 with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`, one request at a time with a pause of 0.5-1 second between requests, no API key. Publisher: Wikimedia Foundation. `SHA256SUMS` lists the sha256 of every file here.

| Files | Request | Count |
|---|---|---|
| `api/top-{edition}-2026-{MM}.json` | `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/{edition}/all-access/2026/{MM}/all-days` for en, de, es, fr, ja, ru, it, pt, zh and ar .wikipedia, months 01-10 (`scripts/fetch.mjs`) | 100 |
| `agent-check-en-Christa_Pike-2026-10.json` | `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/{agent}/Christa_Pike/monthly/2026100100/2026103100` for agent user, all-agents, automated, spider | 1 |
| `siteinfo/{edition}-siteinfo.json` | `https://{lang}.wikipedia.org/w/api.php?action=query&meta=siteinfo&siprop=general\|namespaces\|namespacealiases&format=json&formatversion=2` | 10 |
| `siteinfo/{edition}-mainpage-redirects.json` | `https://{lang}.wikipedia.org/w/api.php?action=query&list=backlinks&bltitle={main page}&blfilterredir=redirects&blnamespace=0&bllimit=max&format=json&formatversion=2` | 10 |
| `checks/page-status/{edition}.json` | Action API `action=query&titles=...&prop=info` for each edition's 150 leading titles, 50 per request (`scripts/fetch-checks.mjs`) | 10 |
| `checks/desktop/{edition}-index.json` | `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/{edition}/desktop/user/{article}/monthly/2026010100/2026103100` for each edition's 110 leading titles, saved as [month, views] pairs per title | 10 (1,100 requests) |
| `pageviews-api-spec.json` | `https://wikimedia.org/api/rest_v1/metrics/pageviews/api-spec.json` (OpenAPI description of the Pageviews API) | 1 |
| `analytics-api-documentation-access-policy.html` | https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html | 1 |
| `analytics-api-concepts-page-views.html`, `analytics-api-reference-page-views.html` | https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/concepts/page-views.html and .../reference/page-views.html (the reference page renders in the browser from the API spec above) | 2 |
| `wikimedia-dumps-legal.html` | https://dumps.wikimedia.org/legal.html | 1 |
| `wikimedia-user-agent-policy.html` | https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy | 1 |
| `wikimedia-api-usage-guidelines.html` | https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_API_Usage_Guidelines | 1 |
| `wikitech-aqs-pageviews.html` | https://wikitech.wikimedia.org/wiki/Data_Platform/Data_Lake/Traffic/Pageviews (how page views are defined and filtered) | 1 |
| `excluded-pages.csv` | written by `scripts/build.mjs`: every row taken out of the monthly lists, with the reason | 1 |

## Terms read before fetching

Licence, from the Wikimedia Analytics API access policy (archived above), quoted verbatim:

> Data licensing: Data provided by the API is available under the CC0 1.0 license

The API's own description (`pageviews-api-spec.json`, `info.description`): "Data provided by this API is available under the [CC0 1.0 license](https://creativecommons.org/publicdomain/zero/1.0/)."

From https://dumps.wikimedia.org/legal.html (archived above):

> Analytics Datasets: All Analytics datasets are available under the Creative Commons Zero (CC0) public domain dedication, unless otherwise specified.

Client identification and rate, from the same access policy:

> The API requires an HTTP User-Agent header for all requests. This helps identify your app and ensures that system administrators can contact you if a problem arises. [...] The User-Agent header can include a link to a user page on a Wikimedia wiki, a URL for a relevant external website, or an email address.

> Your client may be blocked if you endanger the stability of the service. To stay within a safe request rate, wait for each request to finish before sending another request.

From the User-Agent policy: "Scripts should use an informative User-Agent string with contact information, or they may be blocked without notice." The house User-Agent names DataHub's GitHub organisation and a contact address. Requests were sequential with pauses, as the API usage guidelines ask (no concurrent connections, no spikes). Nothing in these terms restricts scripted download, redistribution or commercial reuse of the page view data.

## Notes

- **The archived spot-check matches agent=user.** The top endpoint takes no agent parameter. For the English no. 1 of October 2026 (Christa Pike), the top list gives 10,422,446 views; the per-article endpoint gives exactly 10,422,446 for agent `user`, against 11,052,678 for all agents (automated 192,307, spider 437,925). This comparison supports interpreting the top lists as agent=user; it does not establish that every counted request came from a human.
- **Ties.** Five lists have 999 rows instead of 1000 (es 2026-02, it 2026-10, pt 2026-02, 03 and 06): the API gives some pages the same rank and its ranks skip numbers. The build re-ranks articles by views (equal views share a rank) and keeps the API rank as `source_rank`.
- **Namespaces.** Non-content namespaces are read from each wiki's `siteinfo` (namespaces without the `content` flag, with their local, canonical and alias names). The only extra content namespace in these ten wikis is Spanish "Anexo" (104). Taken out: 1,317 rows by namespace, 120 main-page rows (the main page and redirects to it in the article namespace, e.g. "Hauptseite" on de and "الصفحة الرئيسية" on ar), and 20 rows of "wiki.phtml", a legacy URL entry point (pt 5, de 4, ru 3, en 2, fr 2, ar 2, es 1, it 1).
- **Page status.** Among the 1,500 leading titles checked, the only missing pages are "Wiki.phtml" (fr, it) and German "Chronik des russischen Überfalls auf die Ukraine ab 2026" (kept under the title reported; the archive does not establish whether it was renamed or deleted).
- **Desktop views.** The per-article endpoint was asked for desktop, agent `user`, monthly; the build adds up the months in which the article was in the monthly top list and divides by the counted views. No per-article request returned 404.
