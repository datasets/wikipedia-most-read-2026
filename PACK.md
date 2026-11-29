# Promotion pack: wikipedia-most-read-2026

Link: https://datahub.io/core/wikipedia-most-read-2026

Rules for every post: always scope as "January-October 2026" (not "2026" alone). Say "counted views" or "views in the monthly top-1000 lists": totals leave out months an article was outside the top 1000. Never call ".xxx" (or any article) bot traffic or fake: say its view mix is unusual and may include automated traffic. Do not compare view counts across editions as if they measured interest in a country: editions are languages, not countries.

## One-liner

The most-read articles on ten Wikipedia language editions, January-October 2026: monthly top-1000 lists from Wikimedia's Pageviews API with non-article pages removed, plus a top 100 per edition ranked by summed listed-month views. Months outside the lists are omitted. CC0.

## Short post (Bluesky / X)

In February 2026 the Jeffrey Epstein article was the most-viewed article of the month on 7 of the 10 Wikipedia language editions in this dataset (English, German, Spanish, Russian, Italian, Portuguese, Arabic) and top 5 on the other three. Monthly top lists for ten editions, January-October 2026: https://datahub.io/core/wikipedia-most-read-2026

## Longer post (dev.to / Discord)

Wikimedia publishes a list of the 1000 most-viewed pages for every Wikipedia edition every month. We took the lists for English, German, Spanish, French, Japanese, Russian, Italian, Portuguese, Chinese and Arabic Wikipedia for January to October 2026, removed the main pages, search and other non-article pages using each wiki's own namespace settings, and added a top 100 per edition ranked by January-October 2026 sums of listed-month views; months outside the monthly top 1000 are omitted.

What stands out: among English titles not flagged by our traffic-mix heuristic, "Deaths in 2026" leads with 41.0 million counted views for January-October 2026, followed by the 2026 FIFA World Cup with 40.2 million. These figures sum views from Wikimedia's monthly top-1000 lists; months outside those lists are omitted. Both titles appeared in all ten lists. Unflagged does not mean verified human readership. Each top-100 row carries its desktop-access share and a suspected_automated flag (our heuristic, not Wikimedia's), so you can judge for yourself.

Read before using: January-October 2026 totals sum only months in which a title appeared in a monthly top-1000 list, so missing months are omitted. Redirects and their targets are counted separately. Views use Wikimedia's agent=user classification, which excludes self-identified bots and detected automation but can include undetected automated traffic.

## Chart idea

Small multiples, one per edition: the top 10 articles January-October 2026 as horizontal bars, with bars whose `suspected_automated` value is true drawn in grey and labelled "unusual traffic mix". Subtitle: "Views summed over the months each article was in Wikimedia's monthly top 1000."
