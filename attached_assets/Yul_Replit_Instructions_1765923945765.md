
# **Yul – Replit Agent Runbook (v1.0)**  
*Complete instructions for endpoint discovery, calling patterns, decision logic, storage, and ERP delivery.*

> **Note:** Per your update, **Steps 1–3 are already completed**. This runbook still includes them for completeness. Sections that depend on vendor documentation include inline citations and a reference list.

---

## 0) Mission & KPIs
**Mission:** Continuously discover and evaluate **bookable, cost‑efficient itineraries** and **high‑signal travel insights** for clients. Convert data into **actionable itineraries** and **audit‑ready decisions** for Scorpia.

**Primary KPIs**
- **Cheapest “true total” fare** (base price + bags + stop penalty).
- **Nonstop preference score** and **vendor flexibility** (airline vs. OTA).
- **Run efficiency:** calls per day under budget, success rate, and average reward.

---

## 1) Environment & Secrets  *(Completed)*
Set secrets in Replit (already done):
```bash
export SERPAPI_KEY="***"      # SerpAPI key (query param api_key)
export APIFY_TOKEN="***"      # Apify token (Authorization: Bearer)
export YUL_WEBHOOK_URL="https://your-erp.example.com/yul/webhook"
```
- **SerpAPI** uses an **API key** and the Google Flights engine is called via `/search?engine=google_flights` (GET).  
  [[SerpAPI Flights API]](https://serpapi.com/google-flights-api)  
- **Apify** recommends **Bearer token** authentication in the `Authorization` header (or `?token=` URL param, less secure).  
  [[Apify API v2 – Authentication]](https://docs.apify.com/api/v2) • [[Apify Integrations – API token usage]](https://docs.apify.com/platform/integrations/api)

---

## 2) APIs in Scope  *(Completed)*
### A) **SerpAPI – Google Flights engine**
- **Base:** `https://serpapi.com/search?engine=google_flights` (GET).  
  [[SerpAPI Flights API]](https://serpapi.com/google-flights-api)
- **Useful params:** `departure_id`, `arrival_id`, `outbound_date`, `return_date`, `currency`, `hl`, `gl`, and optional `deep_search` for browser‑identical results at higher latency.  
  [[SerpAPI Flights API]](https://serpapi.com/google-flights-api)
- **Output fields to use:** `booking_options[]`, `selected_flights[]`, `baggage_prices[]`—used to compute **true_total**.  
  [[SerpAPI Booking Options]](https://serpapi.com/google-flights-booking-options)

### B) **Apify – Instagram Scraper (Actor)**
- **Actor:** `apify/instagram-scraper` (posts, profiles, hashtags, places, comments).  
  [[Apify Instagram Scraper]](https://apify.com/apify/instagram-scraper)
- **Sync run w/ dataset items:** `POST /v2/acts/apify~instagram-scraper/run-sync-get-dataset-items` (≈300s timeout).  
  [[Apify run‑sync‑get‑dataset‑items]](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post)
- **Async run:** `POST /v2/acts/apify~instagram-scraper/runs` then read dataset items via dataset API.  
  [[Apify Actors – Run]](https://docs.apify.com/api/v2/act-runs-post)
- **Tasks:** Run saved input configs via `POST /v2/actor-tasks/{TASK_ID}/run-sync-get-dataset-items` or `/runs` (async).  
  [[Apify Actor Tasks – API]](https://docs.apify.com/api/v2/actor-tasks)

---

## 3) Input Templates  *(Completed)*
### A) SerpAPI Flights (round‑trip example)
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
- Send as `GET https://serpapi.com/search` with the parameters above.  
  [[SerpAPI Flights API]](https://serpapi.com/google-flights-api)

### B) Apify Instagram (hashtags drill, sync dataset return)
```json
{
  "hashtags": ["travel", "wanderlust", "photography"],
  "resultsType": "posts",
  "resultsLimit": 50,
  "proxyConfig": { "useApifyProxy": true }
}
```
- Send to `POST https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items` with header `Authorization: Bearer ${APIFY_TOKEN}`.  
  [[Apify run‑sync‑get‑dataset‑items]](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post) • [[Apify API v2 – Auth]](https://docs.apify.com/api/v2)

---

## 4) Decision Algorithm – Endpoint Maximizer (EM)
Yul runs a **multi‑armed bandit** (UCB1) loop where each “arm” is an **endpoint + query**.

**Reward proxies**
- **Flights:** `reward = -(true_total + stops_penalty)` where  
  `true_total = min(booking_options.price) + min(baggage_prices.price)`; `stops_penalty = stops*50` (configurable).  
  [[SerpAPI Booking Options]](https://serpapi.com/google-flights-booking-options)
- **Instagram:** `reward = mean(likesCount + commentsCount)` over returned posts.  
  [[Apify Instagram Scraper]](https://apify.com/apify/instagram-scraper)

**Explore** new query combos (cities/dates/hashtags) and **exploit** those with high rewards under **rate limits** and **budget**.

---

## 5) Rate Limits, Timeouts & Resilience
- **Apify sync endpoints** time out at ~300 seconds; use async for longer runs and poll for completion.  
  [[Apify run‑sync‑get‑dataset‑items]](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post)
- **SerpAPI** uses plan caps; only **successful requests** are counted. Track usage in Yul and throttle if near your monthly limit.  
  [[SerpAPI Pricing/FAQ]](https://serpapi.com/pricing) • [[SerpAPI FAQ]](https://serpapi.com/faq)
- Implement exponential backoff; cache identical queries; dedupe items by `id/URL+timestamp`.
- Optional: enable **deep_search** for Google‑Flights parity (slower but more complete).  
  [[SerpAPI Flights API]](https://serpapi.com/google-flights-api)

---

## 6) Storage & Audit (Scorpia‑ready)
Write raw JSON under date‑stamped paths:
```
./storage/data/source=serpapi_google_flights/date=YYYY-MM-DD/run=<uuid>.json
./storage/data/source=apify_instagram/date=YYYY-MM-DD/run=<uuid>.json
```
Create normalized tables for analytics:
- **flights.parquet**: vendor, base_price, baggage_price, true_total, stops, depart/arrive times.
- **instagram_posts.parquet**: postUrl, caption_len, likes, comments, engagement, hour, hashtags.
Include **provenance** (query hash, endpoint URL, call time) for Scorpia’s Audit Map.

---

## 7) Webhook Delivery (ERP integration)
On each successful call, send Yul’s **top decisions** to your ERP webhook:
```json
POST ${YUL_WEBHOOK_URL}
{
  "source": "serpapi_google_flights",
  "decision": {
    "itinerary": {"vendor": "Airline Direct", "depart": "2026-02-13T10:25-05:00", "arrive": "2026-02-13T13:00-06:00"},
    "true_total": 287.50,
    "stops": 0,
    "links": ["https://..."]
  },
  "provenance": {
    "endpoint": "https://serpapi.com/search?engine=google_flights",
    "query": {"departure_id": "JFK", "arrival_id": "MSY", "outbound_date": "2026-02-13", "return_date": "2026-02-17"},
    "called_at": "{ISO8601}"
  }
}
```

---

## 8) Replit Project Structure
```
yul/
 ├─ clients/
 │   ├─ serpapi.py        # Google Flights client
 │   └─ apify.py          # Instagram scraper client
 ├─ logic/
 │   ├─ scheduler.py      # UCB1 bandit
 │   ├─ rewards.py        # reward_flights, reward_instagram
 │   └─ normalize.py      # JSON→DataFrame→Parquet
 ├─ storage/              # raw JSON + parquet outputs
 └─ yul.py                # main orchestrator
```

---

## 9) Code Snippets (reference)
### `clients/serpapi.py`
```python
import os, requests
BASE = "https://serpapi.com/search"
API_KEY = os.getenv("SERPAPI_KEY")

def google_flights(params):
    assert API_KEY, "SERPAPI_KEY missing"
    q = {"engine": "google_flights", "api_key": API_KEY}
    q.update(params)
    r = requests.get(BASE, params=q, timeout=30)
    r.raise_for_status()
    return r.json()
```
*SerpAPI Google Flights engine via `/search?engine=google_flights`.*  
[[SerpAPI Flights API]](https://serpapi.com/google-flights-api)

### `clients/apify.py`
```python
import os, requests
TOKEN = os.getenv("APIFY_TOKEN")
HEADERS = {"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"}

def instagram_scraper_sync_items(input_payload):
    url = "https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items"
    r = requests.post(url, headers=HEADERS, json=input_payload, timeout=60)
    r.raise_for_status()
    return r.json()
```
*Apify `run-sync-get-dataset-items` with Bearer token; ~300s timeout.*  
[[Apify run‑sync‑get‑dataset‑items]](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post) • [[Apify API v2 – Auth]](https://docs.apify.com/api/v2)

### `logic/rewards.py`
```python
import pandas as pd

def reward_flights(obj: dict) -> float:
    bo = pd.json_normalize(obj.get("booking_options", []))
    bag = pd.json_normalize(obj.get("baggage_prices", []))
    base_min = bo["price"].astype(float).min() if not bo.empty else float("inf")
    bag_min  = bag["price"].astype(float).min() if not bag.empty else 0.0
    true_total = base_min + bag_min
    sel = pd.json_normalize(obj.get("selected_flights", []))
    stops_min = sel["stops"].fillna(0).min() if "stops" in sel.columns else 0
    stops_penalty = 50 * stops_min
    return -(true_total + stops_penalty)

def reward_instagram(items: list) -> float:
    df = pd.json_normalize(items)
    if df.empty: return 0.0
    df["likesCount"]    = df.get("likesCount", 0).fillna(0)
    df["commentsCount"] = df.get("commentsCount", 0).fillna(0)
    return (df["likesCount"] + df["commentsCount"]).mean()
```
*Uses Flights `booking_options`, `selected_flights`, `baggage_prices`; Instagram likes/comments fields.*  
[[SerpAPI Booking Options]](https://serpapi.com/google-flights-booking-options) • [[Apify Instagram Scraper]](https://apify.com/apify/instagram-scraper)

### `logic/scheduler.py` (UCB1)
```python
import math
class UCB1:
    def __init__(self, arms):
        self.t = 0
        self.counts = {a: 0 for a in arms}
        self.values = {a: 0.0 for a in arms}
    def select(self):
        self.t += 1
        for a, n in self.counts.items():
            if n == 0: return a
        def ucb(a):
            return self.values[a] + math.sqrt(2*math.log(self.t)/self.counts[a])
        return max(self.counts.keys(), key=ucb)
    def update(self, arm, reward):
        n = self.counts[arm] + 1
        self.values[arm] = ((n-1)/n)*self.values[arm] + (1/n)*reward
        self.counts[arm] = n
```

### `yul.py` (orchestrator)
```python
import os, uuid, json, time, requests
from clients.serpapi import google_flights
from clients.apify   import instagram_scraper_sync_items
from logic.rewards   import reward_flights, reward_instagram
from logic.scheduler import UCB1

WEBHOOK = os.getenv("YUL_WEBHOOK_URL")
arms = {
    "flights:JFK-MSY:2026-02-13": ("flights", {"departure_id":"JFK","arrival_id":"MSY","outbound_date":"2026-02-13","return_date":"2026-02-17","currency":"USD","hl":"en","gl":"us"}),
    "flights:PVD-PHX:2026-06-05": ("flights", {"departure_id":"PVD","arrival_id":"PHX","outbound_date":"2026-06-05","return_date":"2026-06-10","currency":"USD","hl":"en","gl":"us"}),
    "insta:#wanderlust": ("insta", {"hashtags":["wanderlust"],"resultsType":"posts","resultsLimit":50}),
    "insta:#travel":     ("insta", {"hashtags":["travel"],"resultsType":"posts","resultsLimit":50}),
}
bandit = UCB1(list(arms.keys()))
DAILY_BUDGET_CALLS = 60
used = 0

def emit(decision):
    if WEBHOOK:
        try: requests.post(WEBHOOK, json=decision, timeout=10)
        except: pass

while used < DAILY_BUDGET_CALLS:
    arm = bandit.select()
    kind, payload = arms[arm]
    run_id = str(uuid.uuid4())
    try:
        if kind == "flights":
            res = google_flights(payload)
            rwd = reward_flights(res)
            decision = {"source":"serpapi_google_flights","run_id":run_id,"query":payload,"reward":rwd}
            emit(decision)
        else:
            items = instagram_scraper_sync_items(payload)
            rwd = reward_instagram(items)
            decision = {"source":"apify_instagram","run_id":run_id,"query":payload,"reward":rwd}
            emit(decision)
        bandit.update(arm, rwd)
    except Exception:
        bandit.update(arm, -0.1)
    used += 1
    time.sleep(0.5)
```

---

## 10) Testing Checklist
- **Auth:** `SERPAPI_KEY` present; Apify calls include `Authorization: Bearer TOKEN`.  
  [[SerpAPI Docs]](https://serpapi.com/) • [[Apify API v2]](https://docs.apify.com/api/v2)
- **Flights:** GET `/search?engine=google_flights` returns JSON with `booking_options`.  
  [[SerpAPI Flights API]](https://serpapi.com/google-flights-api) • [[Booking Options]](https://serpapi.com/google-flights-booking-options)
- **Apify Sync:** `.../run-sync-get-dataset-items` returns dataset items under ~300s; otherwise use async.  
  [[Apify run‑sync‑get‑dataset‑items]](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post) • [[Apify Actors – Run]](https://docs.apify.com/api/v2/act-runs-post)
- **Rewards:** Inspect logs; confirm **true_total** & **engagement** calculations.
- **Limits:** Track daily calls and monthly caps (SerpAPI counts only successful requests).  
  [[SerpAPI Pricing/FAQ]](https://serpapi.com/pricing) • [[SerpAPI FAQ]](https://serpapi.com/faq)

---

## 11) References
1. **SerpAPI Google Flights API** – endpoint, parameters, deep_search, uptime:  
   https://serpapi.com/google-flights-api
2. **SerpAPI Booking Options** – `booking_options`, `selected_flights`, `baggage_prices` JSON structure:  
   https://serpapi.com/google-flights-booking-options
3. **SerpAPI General Docs / Pricing / FAQ** – authentication, counting only successful searches:  
   https://serpapi.com/ • https://serpapi.com/pricing • https://serpapi.com/faq
4. **Apify Instagram Scraper** – actor capabilities:  
   https://apify.com/apify/instagram-scraper
5. **Apify API v2** – authentication via Bearer header, run endpoints:  
   https://docs.apify.com/api/v2 • https://docs.apify.com/api/v2/act-runs-post
6. **Apify run‑sync‑get‑dataset‑items** – sync dataset items with ~300s timeout:  
   https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
7. **Apify Actor Tasks** – run tasks via API endpoints:  
   https://docs.apify.com/api/v2/actor-tasks

---

*Generated: 2025-12-16T22:22:00.106055Z*
