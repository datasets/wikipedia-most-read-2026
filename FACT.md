# Fact check: wikipedia-most-read-2026

Claims (README "What stands out" and Caveats, PACK.md):

1. January-October 2026, the English Wikipedia article with the most counted views is ".xxx", 56,417,788 views (56.4 million), in the top 1000 in all 10 months; desktop share 0.012 (1.2%), against a median of 0.2215 (22%) for the English top 100. Next: "Deaths in 2026" 41,036,125 (41.0 million), "2026 FIFA World Cup" 40,191,500 (40.2 million).
2. February 2026: "Jeffrey Epstein" was no. 1 of the month in en, de, es, ru, it, pt, ar (7 of 10), 2nd in fr, 3rd in zh, 5th in ja; 12,488,220 English views that month (12.5 million).
3. Caveats: "Nahui Ollin" 0.988 desktop; "Liste der größten Auslegerbrücken" 0.983; "Cookie (informatique)" 0.994 and 80,756,324 views, 14.3 times the next French article; 1,457 rows taken out with 3.44 billion views, 78.7% of them main-page views; lowest English monthly entry 222,230 to 283,243.

Recompute (run in the dataset root):

```sh
python3 - <<'PY'
import csv,statistics as st
T=list(csv.DictReader(open('data/top-100-2026.csv',encoding='utf-8')))
M=list(csv.DictReader(open('data/monthly-top.csv',encoding='utf-8')))
en=[r for r in T if r['edition']=='en.wikipedia']
for r in en[:3]: print('en top', r['rank'], r['article'], r['views'], 'months', r['months_in_top'], 'desktop', r['desktop_share'])
print('en top-100 median desktop share', st.median(float(r['desktop_share']) for r in en))
print('en.xxx monthly:', [(r['month'],r['rank'],r['views']) for r in M if r['edition']=='en.wikipedia' and r['article']=='.xxx'])
ep={'en':'Jeffrey Epstein','de':'Jeffrey Epstein','es':'Jeffrey Epstein','fr':'Jeffrey Epstein','ja':'ジェフリー・エプスタイン','ru':'Эпштейн, Джеффри','it':'Jeffrey Epstein','pt':'Jeffrey Epstein','zh':'杰弗里·爱泼斯坦','ar':'جيفري إبستين'}
for ed,a in ep.items():
  y=[r for r in T if r['edition']==ed+'.wikipedia' and r['article']==a][0]
  f=[r for r in M if r['edition']==ed+'.wikipedia' and r['article']==a and r['month']=='2026-02'][0]
  print(ed, 'year rank', y['rank'], 'views', y['views'], '| Feb rank', f['rank'], 'Feb views', f['views'])
print('rows', len(M), len(T))
fr=[r for r in T if r['edition']=='fr.wikipedia']
print('fr top2', [(r['article'],r['views'],r['desktop_share']) for r in fr[:2]], 'ratio %.1f'%(int(fr[0]['views'])/int(fr[1]['views'])))
print('desktop shares named:', [(r['edition'],r['article'],r['desktop_share']) for r in T if r['article'] in ('Nahui Ollin','Liste der größten Auslegerbrücken')])
ex=list(csv.DictReader(open('archive/excluded-pages.csv',encoding='utf-8')))
print('excluded rows', len(ex), 'views', sum(int(r['views']) for r in ex), 'main-page share %.3f'%(sum(int(r['views']) for r in ex if r['reason'].startswith('main'))/sum(int(r['views']) for r in ex)))
en_m={}
for r in M:
  if r['edition']=='en.wikipedia': en_m.setdefault(r['month'],[]).append(int(r['views']))
print('en 1000th-entry views range', min(min(v) for v in en_m.values()), max(min(v) for v in en_m.values()))
PY
```

Output:

```
en top 1 .xxx 56417788 months 10 desktop 0.012
en top 2 Deaths in 2026 41036125 months 10 desktop 0.452
en top 3 2026 FIFA World Cup 40191500 months 10 desktop 0.376
en top-100 median desktop share 0.2215
en.xxx monthly: [('2026-01', '3', '5715819'), ('2026-02', '3', '7596753'), ('2026-03', '1', '10832136'), ('2026-04', '2', '7137071'), ('2026-05', '1', '6108861'), ('2026-06', '5', '4893613'), ('2026-07', '26', '2532766'), ('2026-08', '9', '3678538'), ('2026-09', '4', '3396768'), ('2026-10', '4', '4525463')]
en year rank 8 views 18550553 | Feb rank 1 Feb views 12488220
de year rank 4 views 3299991 | Feb rank 1 Feb views 2447407
es year rank 4 views 3274892 | Feb rank 1 Feb views 2119680
fr year rank 9 views 2519777 | Feb rank 2 Feb views 1960800
ja year rank 76 views 1241192 | Feb rank 5 Feb views 967647
ru year rank 2 views 4274421 | Feb rank 1 Feb views 2883520
it year rank 3 views 1976488 | Feb rank 1 Feb views 1332855
pt year rank 1 views 1640706 | Feb rank 1 Feb views 1237671
zh year rank 53 views 690924 | Feb rank 3 Feb views 564239
ar year rank 1 views 1035825 | Feb rank 1 Feb views 832914
rows 98538 1000
fr top2 [('Cookie (informatique)', '80756324', '0.994'), ('XXX', '5636069', '0.015')] ratio 14.3
desktop shares named: [('en.wikipedia', 'Nahui Ollin', '0.988'), ('de.wikipedia', 'Liste der größten Auslegerbrücken', '0.983')]
excluded rows 1457 views 3440526238 main-page share 0.787
en 1000th-entry views range 222230 283243
```

Things to check:

- Licence quote against https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html ("Data provided by the API is available under the CC0 1.0 license") and https://dumps.wikimedia.org/legal.html.
- Spot-check a monthly list against the live API, e.g. `curl -A "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)" https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/2026/03/all-days` (".xxx" 10,832,136 views, source rank 3 behind Main Page and Special:Search, article rank 1), or offline from `archive/api/`.
- The desktop share is ours, not Wikimedia's; ".xxx" being no. 1 is true of the counted views, and the README does not claim it is or is not bot traffic.
- The Epstein titles per edition are hand-matched (ja ジェフリー・エプスタイン, ru "Эпштейн, Джеффри", zh 杰弗里·爱泼斯坦, ar جيفري إبستين); check each is the article on Jeffrey Epstein.
