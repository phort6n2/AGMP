# AGMP monthly review

Compare the last two complete 28-day periods for the same geography, page group and acquisition channel. Record the dates, filters and releases in the private roadmap. Keep exports and results out of the public repo. Use aggregate totals only. No lead details or credentials are needed.

- Use Search Console for impressions, clicks and average position. Repeat for the same query and page when diagnosing a change. A lower position number means a better rank. Changes in query mix can move the average.
- Use website analytics for visits. Visits and search clicks have different definitions.
- Count distinct verified audit leads from the same period and scope. Exclude internal tests, tap events and duplicates. Use null for incomplete intake, unknown attribution or unavailable totals. Keep the lead count separate from website visits until the source and scope match.
- Inspect service URLs, indexing and redirects if impressions fall. If visits hold but leads fall, check form availability and verified intake before assuming demand changed. Record one change to test and compare the following period.

Run locally with Node 22+ and supply a two-element JSON array on standard input, oldest first. The tool displays raw differences. CTR is clicks divided by impressions as a percentage and its change is in percentage points. A dash means unknown.

Synthetic example

```sh
node scripts/shop-report.mjs <<'JSON'
[
  {"impressions":3000,"clicks":30,"position":17.2,"visits":28,"leads":null},
  {"impressions":3200,"clicks":48,"position":15.1,"visits":43,"leads":3}
]
JSON
```

Run the offline regression tests with `node --test scripts/check-shop-report.mjs`. This utility makes no network requests and stores no reports.
