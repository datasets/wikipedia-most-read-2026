# Fact check: wikipedia-most-read-2026

Claims (README "What stands out", Data and Caveats, PACK.md). All aggregate figures and ranks below use January-October 2026 sums of monthly-top-1000 views; months outside those lists are omitted.

1. `suspected_automated` (our heuristic, not Wikimedia's): true when `s <= m/10` or `(1-s) <= (1-m)/10`, `s` the published `desktop_share`, `m` its median over the edition's 100 aggregate rows. It flags 17 of 1,000 rows: English 5, French 5, Spanish 3, German 2, Russian 2. Edition medians: English 0.2215 (22%), French 0.1745.
2. Among unflagged English titles, "Deaths in 2026" leads with 41,036,125 counted views (41.0 million), then "2026 FIFA World Cup" 40,191,500 (40.2 million), both in all 10 monthly lists. The overall English no. 1 ".xxx" (56,417,788, 56.4 million; all 10 months; desktop share 0.012, 1.2%) is flagged.
3. February 2026: "Jeffrey Epstein" was no. 1 of the month in en, de, es, ru, it, pt, ar (7 of 10), 2nd in fr, 3rd in zh, 5th in ja; 12,488,220 English views that month (12.5 million).
4. Caveats: "Cookie (informatique)" 0.994 desktop and 80,756,324 views (80.8 million), 14.3 times the next French title, all 10 months, flagged; 1,457 rows taken out with 3.44 billion views, 78.7% of them main-page views; 20 "wiki.phtml" rows (pt 5, de 4, ru 3, en 2, fr 2, ar 2, es 1, it 1); lowest English monthly entry 222,230 to 283,243.

Recompute (run in the dataset root):

```sh
python3 - <<'PY2'
import csv,statistics as st,collections as co
T=list(csv.DictReader(open('data/top-100-2026.csv',encoding='utf-8')))
M=list(csv.DictReader(open('data/monthly-top.csv',encoding='utf-8')))
fl=[r for r in T if r['suspected_automated']=='true']
print('flagged', len(fl), dict(co.Counter(r['edition'] for r in fl)))
for ed in ('en','fr'): print(ed, 'median desktop share', st.median(float(r['desktop_share']) for r in T if r['edition']==ed+'.wikipedia'))
ok=True
for r in T:
  s=float(r['desktop_share']); m=st.median(float(x['desktop_share']) for x in T if x['edition']==r['edition'])
  ok&=((s<=m/10 or 1-s<=(1-m)/10)==(r['suspected_automated']=='true'))
print('flag rule reproduces', ok)
en=[r for r in T if r['edition']=='en.wikipedia']
for r in en[:1]+[r for r in en if r['suspected_automated']=='false'][:2]: print('en', r['rank'], r['article'], r['views'], 'months', r['months_in_top'], 'desktop', r['desktop_share'], 'flagged', r['suspected_automated'])
ep={'en':'Jeffrey Epstein','de':'Jeffrey Epstein','es':'Jeffrey Epstein','fr':'Jeffrey Epstein','ja':'ジェフリー・エプスタイン','ru':'Эпштейн, Джеффри','it':'Jeffrey Epstein','pt':'Jeffrey Epstein','zh':'杰弗里·爱泼斯坦','ar':'جيفري إبستين'}
for ed,a in ep.items():
  y=[r for r in T if r['edition']==ed+'.wikipedia' and r['article']==a][0]
  f=[r for r in M if r['edition']==ed+'.wikipedia' and r['article']==a and r['month']=='2026-02'][0]
  print(ed, 'January-October counted rank', y['rank'], 'views', y['views'], '| Feb rank', f['rank'], 'Feb views', f['views'])
print('rows', len(M), len(T))
fr=[r for r in T if r['edition']=='fr.wikipedia']
print('fr top2', [(r['article'],r['views'],r['months_in_top'],r['desktop_share'],r['suspected_automated']) for r in fr[:2]], 'ratio %.1f'%(int(fr[0]['views'])/int(fr[1]['views'])))
ex=list(csv.DictReader(open('archive/excluded-pages.csv',encoding='utf-8')))
print('excluded rows', len(ex), 'views', sum(int(r['views']) for r in ex), 'main-page share %.3f'%(sum(int(r['views']) for r in ex if r['reason'].startswith('main'))/sum(int(r['views']) for r in ex)))
print('wiki.phtml', dict(co.Counter(r['edition'] for r in ex if r['title'].lower()=='wiki.phtml')))
en_m={}
for r in M:
  if r['edition']=='en.wikipedia': en_m.setdefault(r['month'],[]).append(int(r['views']))
print('en 1000th-entry views range', min(min(v) for v in en_m.values()), max(min(v) for v in en_m.values()))
PY2
```

Output:

```
flagged 17 {'en.wikipedia': 5, 'de.wikipedia': 2, 'es.wikipedia': 3, 'fr.wikipedia': 5, 'ru.wikipedia': 2}
en median desktop share 0.2215
fr median desktop share 0.1745
flag rule reproduces True
en 1 .xxx 56417788 months 10 desktop 0.012 flagged true
en 2 Deaths in 2026 41036125 months 10 desktop 0.452 flagged false
en 3 2026 FIFA World Cup 40191500 months 10 desktop 0.376 flagged false
en January-October counted rank 8 views 18550553 | Feb rank 1 Feb views 12488220
de January-October counted rank 4 views 3299991 | Feb rank 1 Feb views 2447407
es January-October counted rank 4 views 3274892 | Feb rank 1 Feb views 2119680
fr January-October counted rank 9 views 2519777 | Feb rank 2 Feb views 1960800
ja January-October counted rank 76 views 1241192 | Feb rank 5 Feb views 967647
ru January-October counted rank 2 views 4274421 | Feb rank 1 Feb views 2883520
it January-October counted rank 3 views 1976488 | Feb rank 1 Feb views 1332855
pt January-October counted rank 1 views 1640706 | Feb rank 1 Feb views 1237671
zh January-October counted rank 53 views 690924 | Feb rank 3 Feb views 564239
ar January-October counted rank 1 views 1035825 | Feb rank 1 Feb views 832914
rows 98538 1000
fr top2 [('Cookie (informatique)', '80756324', '10', '0.994', 'true'), ('XXX', '5636069', '10', '0.015', 'true')] ratio 14.3
excluded rows 1457 views 3440526238 main-page share 0.787
wiki.phtml {'en.wikipedia': 2, 'de.wikipedia': 4, 'es.wikipedia': 1, 'fr.wikipedia': 2, 'ru.wikipedia': 3, 'it.wikipedia': 1, 'pt.wikipedia': 5, 'ar.wikipedia': 2}
en 1000th-entry views range 222230 283243
```

Things to check:

- Licence quote against https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html ("Data provided by the API is available under the CC0 1.0 license") and https://dumps.wikimedia.org/legal.html.
- Spot-check a monthly list against the live API, e.g. `curl -A "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)" https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/2026/03/all-days` (".xxx" 10,832,136 views, source rank 3 behind Main Page and Special:Search, article rank 1), or offline from `archive/api/`.
- The desktop share and `suspected_automated` flag are ours, not Wikimedia's; ".xxx" being no. 1 is true of the counted views, and the README does not claim it is or is not bot traffic.
- The Japanese `ジェフリー・エプスタイン`, Russian `Эпштейн, Джеффри`, Chinese `杰弗里·爱泼斯坦` and Arabic `جيفري إبستين` titles were checked against the corresponding Wikipedia biographies and identify Jeffrey Edward Epstein (1953–2019). Archived page-status records also confirm these titles exist as nonredirect article pages.
