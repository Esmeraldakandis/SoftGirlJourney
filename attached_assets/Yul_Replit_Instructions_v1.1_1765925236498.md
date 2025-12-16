
# **Yul – Replit Agent Runbook (v1.1)**  
*Complete instructions for endpoint discovery, calling patterns, decision logic, storage, ERP delivery, and the **Zero Dry Weeks Policy**.*

> **Note:** Steps **1–3** are already completed on your side; they remain here for completeness. New in v1.1: Section **12. Zero Dry Weeks Policy** and an updated orchestrator that enforces it.

---

## 0) Mission & KPIs
**Mission:** Continuously discover and evaluate **bookable, cost‑efficient itineraries** and **high‑signal travel insights** for clients. Convert data into **actionable itineraries** and **audit‑ready decisions** for Scorpia.

**Primary KPIs**
- **Cheapest “true total” fare** (base price + bags + stop penalty).
- **Nonstop preference score** and **vendor flexibility** (airline vs. OTA).
- **Run efficiency:** calls per day under budget, success rate, and average reward.

---

## 1) Environment & Secrets *(Completed)*
```bash
export SERPAPI_KEY="***"      # SerpAPI key (query param api_key)
export APIFY_TOKEN="***"      # Apify token (Authorization: Bearer)
export YUL_WEBHOOK_URL="https://your-erp.example.com/yul/webhook"
```
- **SerpAPI**: Google Flights endpoint via `/search?engine=google_flights` (GET).  
  **Docs:** https://serpapi.com/google-flights-api  
- **Apify**: Use **Bearer** header or `?token=` query (less secure).  
  **Docs:** https://docs.apify.com/api/v2 • https://docs.apify.com/platform/integrations/api

---

## 2) APIs in Scope *(Completed)*
### A) **SerpAPI – Google Flights**
- **Base:** `https://serpapi.com/search?engine=google_flights` (GET).  
  **Docs:** https://serpapi.com/google-flights-api
- **Key params:** `departure_id`, `arrival_id`, `outbound_date`, `return_date`, `currency`, `hl`, `gl`, optional `deep_search`.  
  **Docs:** https://serpapi.com/google-flights-api
- **Output fields:** `booking_options[]`, `selected_flights[]`, `baggage_prices[]`.  
  **Docs:** https://serpapi.com/google-flights-booking-options

### B) **Apify – Instagram Scraper**
- **Actor:** `apify/instagram-scraper` (posts/profiles/hashtags/places/comments).  
  **Docs:** https://apify.com/apify/instagram-scraper
- **Sync:** `POST /v2/acts/apify~instagram-scraper/run-sync-get-dataset-items` (~300s).  
  **Docs:** https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
- **Async:** `POST /v2/acts/apify~instagram-scraper/runs` (+ dataset fetch).  
  **Docs:** https://docs.apify.com/api/v2/act-runs-post
- **Tasks:** `POST /v2/actor-tasks/{TASK_ID}/run-sync-get-dataset-items` or `/runs`.  
  **Docs:** https://docs.apify.com/api/v2/actor-tasks

---

## 3) Input Templates *(Completed)*
### A) SerpAPI Flights (round‑trip)
```json
{
  "engine": "google_flights",
  "departure_id": "JFK",
  "arrival_id": "MSY",
  "outbound_date": "2026-02-13",
  "return_date": "2026-02-17",
  "currency": "USD",
  "hl": "en",
  "gl": "us",
  "api_key": "${SERPAPI_KEY}"
}
```

### B) Apify Instagram (hashtags, sync)
```json
{
  "hashtags": ["travel", "wanderlust", "photography"],
  "resultsType": "posts",
  "resultsLimit": 50,
  "proxyConfig": { "useApifyProxy": true }
}
```

---

## 4) Decision Algorithm – Endpoint Maximizer (EM)
**Multi‑armed bandit (UCB1)** loops over arms (**endpoint + query**). Rewards:
- **Flights:** `reward = -(true_total + stops_penalty)`; `true_total = min(booking_options.price) + min(baggage_prices.price)`; `stops_penalty = stops*50`.  
  **Docs:** https://serpapi.com/google-flights-booking-options
- **Instagram:** `reward = mean(likesCount + commentsCount)`.  
  **Docs:** https://apify.com/apify/instagram-scraper

---

## 5) Rate Limits, Timeouts & Resilience
- **Apify sync** ~300s timeout; use async if runs are longer.  
  **Docs:** https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
- **SerpAPI plans** count only **successful** searches; monitor usage.  
  **Docs:** https://serpapi.com/pricing • https://serpapi.com/faq
- Backoff with jitter; cache identical queries; dedupe by `id/URL+timestamp`.
- Optional `deep_search` for higher similarity vs. Google Flights UI (slower).  
  **Docs:** https://serpapi.com/google-flights-api

---

## 6) Storage & Audit (Scorpia‑ready)
Raw JSON:
```
./storage/data/source=serpapi_google_flights/date=YYYY-MM-DD/run=<uuid>.json
./storage/data/source=apify_instagram/date=YYYY-MM-DD/run=<uuid>.json
```
Normalized parquet:
- `flights.parquet` → vendor, base_price, baggage_price, true_total, stops, times.
- `instagram_posts.parquet` → postUrl, caption_len, likes, comments, engagement, hour, hashtags.
Add provenance (query hash, endpoint URL, call time).

---

## 7) ERP Webhook Delivery
Send top decisions to `${YUL_WEBHOOK_URL}` with source, decision body, and provenance.

---

## 8) Replit Project Structure
```
yul/
 ├─ clients/
 │   ├─ serpapi.py
 │   └─ apify.py
 ├─ logic/
 │   ├─ scheduler.py
 │   ├─ rewards.py
 │   └─ normalize.py
 ├─ storage/
 └─ yul.py
```

---

## 9) Reference Code (clients, rewards, scheduler, orchestrator)
(See file `yul_orchestrator_zero_dry_weeks.py` for the enforced policy code.)

---

## 10) Testing Checklist
- Auth OK, endpoints return expected fields.
- Rewards computed as specified.
- Daily calls under plan caps.

---

## 11) References
1. SerpAPI Google Flights: https://serpapi.com/google-flights-api  
2. Booking Options JSON: https://serpapi.com/google-flights-booking-options  
3. SerpAPI Pricing/FAQ: https://serpapi.com/pricing • https://serpapi.com/faq  
4. Apify Instagram Scraper: https://apify.com/apify/instagram-scraper  
5. Apify API v2 (Auth & runs): https://docs.apify.com/api/v2 • https://docs.apify.com/api/v2/act-runs-post  
6. Apify run‑sync‑get‑dataset‑items: https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post

---

## 12) **Zero Dry Weeks Policy** (New)
To guarantee **no idle weeks**, Yul enforces these rules in the orchestrator:

**12.1 Daily Allocation**
- Maintain a minimum **per‑category** call quota: e.g., `flights ≥ 20`, `instagram ≥ 20` calls/day (configurable).
- Keep **exploration ratio** at ~30%: at least 30% of calls must try **new arms** (new city pairs/dates/hashtags).

**12.2 Dynamic Arm Injection**
- If average reward for a category falls below the **threshold** (e.g., flights `< -500`, instagram `< 5`), inject new arms:
  - Flights: add new city pairs + date offsets; optionally enable `deep_search` when parity is required.  
    **Docs:** https://serpapi.com/google-flights-api
  - Instagram: add trending hashtags derived from recent runs.

**12.3 Fallback Endpoints**
- On failure or low yield, reallocate budget to higher‑yield categories for the day (e.g., shift to flights if Instagram dips).

**12.4 Resilience & Compliance**
- Respect timeouts and rate limits; only scrape **public** data.  
  **Docs:** https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post • https://serpapi.com/faq

**12.5 Auditability**
- Log rewards, allocation decisions, and arm injections to Scorpia’s Audit Map.

---

*Generated: 2025-12-16T22:46:19.998031Z*
