
# Yul LeadShark – Autonomous B2B Lead Generation Spec (v1.0)

**Goal:** mine qualified B2B leads in seconds by orchestrating multiple data sources, enriching contacts, and pushing ready-to-outreach records to CRM.

## Sources & Endpoints (API quick refs)
- **Facebook Posts (Apify)** → `/v2/acts/apify~facebook-posts-scraper/run-sync-get-dataset-items` — inputs: `startUrls[]`, `resultsLimit`. Extract posts + engagement for brand/intent signals.
- **Google Maps (Compass)** → `/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items` — inputs: `searchStringsArray`, `locationQuery`. Extract business names, phones, emails, websites.
- **Upwork Jobs (neatrat)** → `/v2/acts/neatrat~upwork-job-scraper/runs` — inputs: keywords/filters. Extract fresh jobs for service lead generation.
- **Instagram Scraper (apidojo)** → `/v2/acts/apidojo~instagram-scraper/runs` — inputs: profiles/hashtags. Extract media, owner metadata, hashtags.
- **Instagram Following (louisdeconinck)** → `/v2/acts/louisdeconinck~instagram-following-scraper/run-sync-get-dataset-items` — inputs: `usernames[]`. Extract following networks for influencer → business mapping.
- **Skip Trace (ONE API)** → `/v2/acts/one-api~skip-trace/run-sync-get-dataset-items` — inputs: names/addresses/phones/emails. Return enriched contact info (phones/emails).
- **Pipeline Labs Lead Scraper** → `/v2/acts/pipelinelabs~lead-scraper-apollo-zoominfo-lusha/runs` — filters by keywords/attributes; returns large-contact sets with emails/LinkedIn.

> **Auth:** Apify uses `Authorization: Bearer <APIFY_TOKEN>` headers; prefer header to `?token=` query.

## Scoring & Prioritization
Compute a lead score per record:
- **ICP Fit (0–30):** industry/location/size matches.
- **Contactability (0–25):** valid email/phone present; emailStatus verified.
- **Intent (0–25):** recency & engagement (FB reactions/posts; Upwork posted age).
- **Network Lift (0–10):** appears in target following graph (Instagram Following).
- **Compliance Risk (0–10):** avoid DNC/PII risks; public-only sources.

Thresholds route to **CRM → Outreach** or **Enrichment** queues.

## No-Dry-Weeks Enforcement
- Daily minimum: `maps ≥20`, `facebook ≥20`, `upwork ≥10`, `insta ≥10` calls (tunable).
- 30% exploration for new queries (cities, categories, hashtags, job keywords).
- Dynamic arm injection when category reward < threshold.

## Reward Proxies
- **Maps:** `reward = #leads_verified_email + 0.5*#leads_phone - bounce_rate`.
- **Facebook:** `reward = f(reactions, comments, recency)`; prioritize pages with active audience.
- **Upwork:** `reward = (#fresh_jobs within 24h) * fee_potential`.
- **Instagram Following:** `reward = #unique businesses discovered via following graph`.
- **Skip Trace:** `reward = % contacts enriched`.
- **Pipeline Labs:** `reward = #emails_verified + #linkedin_urls`.

## CRM Push (payload)
```json
{
  "lead": {
    "company": "Acme HVAC",
    "contact": {"name": "Jane Roe", "email": "jroe@acme.com", "phone": "+1-401-555-1212", "linkedin": "https://..."},
    "source": "google_maps",
    "score": 86,
    "intent": {"signal": "recent_fb_post", "value": 0.72},
    "provenance": {"endpoint": "compass~crawler-google-places", "query": {"search": "hvac", "location": "Providence, RI"}}
  }
}
```

## Compliance & Audit
- Store raw JSON + transforms; log provenance; public data only.

