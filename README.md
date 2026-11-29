What people read most on Wikipedia in 2026, in ten language editions: English, German, Spanish, French, Japanese, Russian, Italian, Portuguese, Chinese and Arabic. For each edition and each month from January to October 2026 there is the list of the most-viewed articles (Wikimedia's monthly top 1000, with the main page, search and other non-article pages taken out), and a 2026-to-date top 100 per edition. Views are Wikimedia's counts for all devices with known bots and detected automated traffic removed.

## What stands out

From January to October 2026, the English Wikipedia article with the most counted views was **.xxx**, the article on the internet domain for adult sites, with 56.4 million views (summed over the ten months, in all of which it was in the top 1000). Only 1.2% of those views came from desktop computers, against 22% for the median article in the English top 100, an unusual mix that can be a sign of automated traffic Wikimedia's filters did not catch. Next come **Deaths in 2026** (41.0 million) and the **2026 FIFA World Cup** (40.2 million).

One story ran across all ten editions: in February 2026 the article on **Jeffrey Epstein** was the most-viewed article of the month in seven of the ten editions (English, German, Spanish, Russian, Italian, Portuguese and Arabic), and in the top five in the other three (second in French, third in Chinese, fifth in Japanese). On English Wikipedia it had 12.5 million views that month.

## Data

`data/monthly-top.csv`: one row per edition, month and article; 98,538 rows (10 editions x 10 months, about 985 articles each after non-article pages are removed).

- `edition`: the Wikipedia edition as Wikimedia names it: `en.wikipedia` (English), `de.wikipedia` (German), `es.wikipedia` (Spanish), `fr.wikipedia` (French), `ja.wikipedia` (Japanese), `ru.wikipedia` (Russian), `it.wikipedia` (Italian), `pt.wikipedia` (Portuguese), `zh.wikipedia` (Chinese), `ar.wikipedia` (Arabic).
- `month`: YYYY-MM (months in UTC), 2026-01 to 2026-10.
- `rank`: rank among articles that month, after non-article pages are removed. Equal views share a rank.
- `source_rank`: rank in Wikimedia's own list, which includes the main page and other non-article pages.
- `article`: the title as Wikimedia reports it, with underscores shown as spaces.
- `views`: page views that month, all access methods (desktop, mobile web and the apps), agent `user`.

`data/top-100-2026.csv`: the 100 most-viewed articles in each edition from January to October 2026; 1,000 rows.

- `edition`, `rank`, `article`: as above; `rank` is by `views` for the ten months.
- `views`: the article's monthly views added up over the months in which it was in that month's top 1000.
- `months_in_top`: how many of the ten months were added up.
- `best_monthly_rank`: its best monthly `rank`.
- `peak_month`: the month with its highest views.
- `desktop_share`: desktop views in the counted months divided by `views`, from 0 to 1 (calculated for this dataset from the per-article Pageviews API). In the English top 100 the median is 0.22; values far outside an edition's usual range, either way, are worth a second look (see Caveats).

## How the 2026 totals are made

Wikimedia publishes a ranked list of the 1000 most-viewed pages for each edition and month. The 2026-to-date total for an article is the sum of its views in the monthly lists it appears in. A month in which the article was not in the top 1000 adds nothing, so the totals undercount articles that dropped out of some months' lists: by up to the entry level of the list for each missing month (the lowest-ranked article in each English list had 222,230 to 283,243 views). Articles that were popular all year but never reached a monthly top 1000 are missing altogether. `months_in_top` shows how many months each total covers.

## What was taken out

From each monthly list, before ranking:

- **Pages outside the article namespace**: any title starting with the local, English or alias name of a non-content namespace on that wiki, such as Special: (Spezial:, Especial:, Служебная:, 特別:, خاص:), Wikipedia: (and Wikipédia:, Википедия:), Portal:, File: (Datei:, Fichier:, Archivo:), Category: (Kategorie:, Categoría:, تصنيف:), Help:, Template:, User:, Talk: and their talk pages. On Spanish Wikipedia "Anexo:" pages are encyclopedic lists in a content namespace, and are kept. Names come from each wiki's own namespace settings.
- **The main page** of each edition and the article-namespace redirects to it (for example "Hauptseite" on German Wikipedia, "الصفحة الرئيسية" on Arabic Wikipedia).
- **"wiki.phtml"**, a legacy URL that is not an article (French, Italian and Portuguese lists), and "-", Wikimedia's label for views whose title could not be read (none in these lists).

1,457 rows were taken out in all, 1.5% of the rows but 3.4 billion views, 79% of them views of the main pages.

## Caveats

- **Automated traffic.** Wikimedia removes self-identified bots and traffic that its heuristics classify as automated, but some gets through, and an article can be pushed up a list by a script rather than by readers. This dataset does not remove or flag any article; `desktop_share` is there to help spot candidates. Among the leading articles, English Wikipedia's ".xxx" (1.2% desktop) and "Nahui Ollin" (98.8% desktop), German "Liste der größten Auslegerbrücken" (98.3%) and French "Cookie (informatique)" (99.4%, 80.8 million views, more than ten times the next French article) are examples of unusual mixes. Treat them as possibly inflated; whether they are is not established here.
- **Titles, not topics.** A redirect and its target are counted separately, as are separate articles on one subject (for example "Jeffrey Epstein" and "Epstein files"). Each edition is separate: no article is matched across languages.
- **Titles as of the month.** A page that was renamed later appears under its old title (for example German "Chronik des russischen Überfalls auf die Ukraine ab 2026", which no longer exists under that name).
- Months are calendar months in UTC. All values are as published on the retrieval date.

## Source and licence

Wikimedia Foundation, Wikimedia Analytics API (Pageviews), retrieved 2026-11-29 without a key:

- Monthly top lists: `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/{edition}/all-access/2026/{MM}/all-days` (the endpoint counts agent `user` only; checked against the per-article endpoint, see `archive/PROVENANCE.md`).
- Desktop views: `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/{edition}/desktop/user/{article}/monthly/2026010100/2026103100`.
- Namespaces, main pages and redirects to them: the MediaWiki Action API of each edition (`https://{lang}.wikipedia.org/w/api.php`).
- Documentation: https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/

Licence: CC0 1.0 (public domain dedication). Wikimedia's Analytics API access policy says: "Data provided by the API is available under the CC0 1.0 license", and its dumps licensing page says: "All Analytics datasets are available under the Creative Commons Zero (CC0) public domain dedication, unless otherwise specified." Article titles are short names, not creative text. Credit: Wikimedia Foundation, Pageviews API.

This is a frozen snapshot taken on 2026-11-29, covering January to October 2026 (November was not complete). `scripts/fetch.mjs` downloads the monthly lists and the wiki settings into `archive/`, `scripts/fetch-checks.mjs` the desktop views for the leading articles, and `scripts/build.mjs` rebuilds the CSVs from them; the same scripts with `2026-12` can extend it to the full year.
