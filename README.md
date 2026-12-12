Leaving aside pages with bot-like traffic, 'Deaths in 2026' and the FIFA World Cup were English Wikipedia's most-read articles this year, with about 40 million views each by October. The most-viewed articles each month in ten Wikipedia languages, January to October 2026, with a ranking for the year so far.

## Coverage and sources

What people read most on Wikipedia in January-October 2026, in ten language editions: English, German, Spanish, French, Japanese, Russian, Italian, Portuguese, Chinese and Arabic. For each edition and each month from January to October 2026 there is the list of the most-viewed articles (Wikimedia's monthly top 1000, with the main page, search and other non-article pages taken out), and a top 100 per edition ranked by the sum of each title's views in the January-October 2026 monthly top-1000 lists (months outside those lists are omitted, so these are incomplete period totals). Views are Wikimedia's agent=user counts for all access methods: self-identified bots and detected automated traffic are excluded, but undetected automation may remain.

## What stands out

Among English titles not flagged by our traffic-mix heuristic, **Deaths in 2026** leads with **41.0 million counted views** for **January-October 2026**, followed by the **2026 FIFA World Cup** with **40.2 million**. These figures sum views from Wikimedia's monthly top-1000 lists; months outside those lists are omitted. Both titles appeared in all ten lists. Unflagged does not mean verified human readership. The English title with the most counted views overall, **.xxx** (56.4 million, January-October 2026, summed the same way), is flagged: only 1.2% of its views used the desktop access method, against 22% for the median English top-100 title.

One story ran across all ten editions: in February 2026 the article on **Jeffrey Epstein** was the most-viewed article of the month in seven of the ten editions (English, German, Spanish, Russian, Italian, Portuguese and Arabic), and in the top five in the other three (second in French, third in Chinese, fifth in Japanese). On English Wikipedia it had 12.5 million views that month.

## Data

`data/monthly-top.csv`: one row per edition, month and article; 98,538 rows (10 editions x 10 months, about 985 articles each after non-article pages are removed).

- `edition`: the Wikipedia edition as Wikimedia names it: `en.wikipedia` (English), `de.wikipedia` (German), `es.wikipedia` (Spanish), `fr.wikipedia` (French), `ja.wikipedia` (Japanese), `ru.wikipedia` (Russian), `it.wikipedia` (Italian), `pt.wikipedia` (Portuguese), `zh.wikipedia` (Chinese), `ar.wikipedia` (Arabic).
- `month`: YYYY-MM (months in UTC), 2026-01 to 2026-10.
- `rank`: rank among articles that month, after non-article pages are removed. Equal views share a rank.
- `source_rank`: rank in Wikimedia's own list, which includes the main page and other non-article pages.
- `article`: the title as Wikimedia reports it, with underscores shown as spaces.
- `views`: page views that month, all access methods (desktop, mobile web and the apps), agent `user`.

`data/top-100-2026.csv`: the 100 titles per edition with the largest sums of views recorded in January-October 2026 monthly top-1000 lists; 1,000 rows. Months outside those lists are omitted, so these are incomplete period totals and may produce a different ranking from complete January-October counts.

- `edition`, `rank`, `article`: as above; `rank` is by `views` (the truncated January-October sum).
- `views`: the article's monthly views added up over the months in which it was in that month's top 1000.
- `months_in_top`: how many of the ten months were added up.
- `best_monthly_rank`: its best monthly `rank`.
- `peak_month`: the month with its highest views.
- `desktop_share`: views using Wikimedia's desktop access method in the counted months divided by `views`, from 0 to 1 (calculated for this dataset from the per-article Pageviews API). In the English top 100 the median is 0.22. This measures access method, not physical device type.
- `suspected_automated`: `true` or `false`, our conservative screening heuristic. It is `true` when `s <= m/10` or `(1-s) <= (1-m)/10`, where `s` is the published `desktop_share` and `m` is its median across that edition's 100 aggregate rows, calculated before filtering. This flags an access-method share at most one tenth of the corresponding median share. It is our heuristic, not Wikimedia's classification or proof of automation; `false` does not certify human traffic. It flags 17 of the 1,000 rows: English 5, French 5, Spanish 3, German 2 and Russian 2.

## How the January-October 2026 totals are made

Wikimedia publishes a ranked list of the 1000 most-viewed pages for each edition and month. The January-October 2026 total for an article is the sum of its views in the monthly lists it appears in. A month in which the article was not in the top 1000 adds nothing, so the totals undercount articles that dropped out of some months' lists: by up to the entry level of the list for each missing month (the lowest-ranked article in each English list had 222,230 to 283,243 views). Articles that were popular throughout January-October 2026 but never reached a monthly top 1000 are missing altogether. `months_in_top` shows how many months each total covers.

## What was taken out

From each monthly list, before ranking:

- **Pages outside the article namespace**: any title starting with the local, English or alias name of a non-content namespace on that wiki, such as Special: (Spezial:, Especial:, Служебная:, 特別:, خاص:), Wikipedia: (and Wikipédia:, Википедия:), Portal:, File: (Datei:, Fichier:, Archivo:), Category: (Kategorie:, Categoría:, تصنيف:), Help:, Template:, User:, Talk: and their talk pages. On Spanish Wikipedia "Anexo:" pages are encyclopedic lists in a content namespace, and are kept. Names come from each wiki's own namespace settings.
- **Main pages and article-namespace redirects to them.** Removed titles actually present in these lists were: English `Main Page`; German `Wikipedia:Hauptseite` and `Hauptseite`; Spanish `Wikipedia:Portada`; French `Wikipédia:Accueil principal`; Japanese `メインページ`; Russian `Заглавная страница`; Italian `Pagina principale`; Portuguese `Wikipédia:Página principal`; Chinese `Wikipedia:首页`; Arabic `الصفحة الرئيسة` and `الصفحة الرئيسية`. Other article redirects remain separate from their targets. Every removed row and its reason is listed in `archive/excluded-pages.csv`.
- **"wiki.phtml"**, a legacy URL entry point rather than an article: 20 rows across Portuguese (5), German (4), Russian (3), English (2), French (2), Arabic (2), Spanish (1) and Italian (1). The rule also excludes "-", Wikimedia's unknown-title marker; no such rows occur in this snapshot.

1,457 rows were taken out in all, 1.5% of the rows but 3.4 billion views, 79% of them views of the main pages.

## Caveats

- **Suspected automated traffic.** Wikimedia filters self-identified bots and detected automation, but undetected automation can remain. Our `suspected_automated` flag screens extreme access-method mixes using the documented rule above. For January-October 2026 sums of monthly-top-1000 views, English ".xxx" has 56.4 million counted views and 1.2% desktop access, while French "Cookie (informatique)" has 80.8 million and 99.4%. Both are flagged and appeared in all ten lists; generally, months outside the lists are omitted. Flagged rows remain in the data but do not lead the headline.
- **Titles, not topics.** A redirect and its target are counted separately, as are separate articles on one subject (for example "Jeffrey Epstein" and "Epstein files"). The CSVs keep editions separate and do not merge articles across languages. The February Epstein comparison uses a manual match of the ten article titles documented in FACT.md.
- **Titles as reported.** Titles are preserved from the monthly source lists. Some were missing under those names in the archived page-status check, including German "Chronik des russischen Überfalls auf die Ukraine ab 2026". The archive does not establish whether they were renamed or deleted.
- Months are calendar months in UTC. All values are as published on the retrieval date.

## Source and licence

Wikimedia Foundation, Wikimedia Analytics API (Pageviews), retrieved 2026-11-29 without a key:

- Monthly top lists: `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/{edition}/all-access/2026/{MM}/all-days` (the endpoint counts agent `user` only; checked against the per-article endpoint, see `archive/PROVENANCE.md`).
- Desktop views: `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/{edition}/desktop/user/{article}/monthly/2026010100/2026103100`.
- Namespaces, main pages and redirects to them: the MediaWiki Action API of each edition (`https://{lang}.wikipedia.org/w/api.php`).
- Documentation: https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/

Licence: CC0 1.0 (public domain dedication). Wikimedia's Analytics API access policy says: "Data provided by the API is available under the CC0 1.0 license", and its dumps licensing page says: "All Analytics datasets are available under the Creative Commons Zero (CC0) public domain dedication, unless otherwise specified." Article titles are short names, not creative text. Credit: Wikimedia Foundation, Pageviews API.

This is a frozen snapshot taken on 2026-11-29, covering January to October 2026 (November was not complete). `scripts/fetch.mjs` downloads the monthly lists and the wiki settings into `archive/`, `scripts/fetch-checks.mjs` the desktop views for the leading articles, and `scripts/build.mjs` rebuilds the CSVs from them; to extend the snapshot, fetch additional months, refresh cached per-article desktop series for the complete new period, rebuild the CSVs, and update coverage descriptions and archive checksums.
