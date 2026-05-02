# Soft Girl Travels

## Overview
A travel agency website for "Soft Girl Travels" - featuring a soft, feminine aesthetic with vibrant pink accents (hsl 350). The site showcases travel destinations, services, exclusive deals, customer testimonials, photo gallery, AI-powered client qualification chat, and a blog. Designed to be embeddable in Squarespace.

## Current State
MVP Complete with AI features and trip planning:
- **Video Hero Section** - Luxury travel montage backdrop with gradient overlay and heart scroll button
- Tour packages with category filtering and booking with Stripe payments
- Journey Solutions (services) section
- Exclusive deals and discounts
- Photo gallery with hover effects
- Customer testimonials
- Responsive header with mobile navigation
- Footer with newsletter signup
- **AI Survey Chat ("Yul")** - Lead qualification chatbot
- **Blog** - Content marketing with admin management
- **Admin Dashboard** - Manage bookings, tours, blog posts, and trip planning
- **Funliday-style Trip Planner** - Day-by-day itinerary builder with activities, costs, and budget tracking

## Project Architecture

### Frontend (client/)
- **React + TypeScript** with Vite
- **Tailwind CSS** with custom design tokens
- **Shadcn UI** components
- Stock images from `attached_assets/stock_images/`

### Backend (server/)
- **Express.js** API with authentication
- **PostgreSQL** database with Drizzle ORM
- **OpenAI** integration via Replit AI Integrations (for Yul chatbot)
- **Stripe** integration for payments

### Database Tables
- `users` - Admin authentication
- `bookings` - Tour booking records
- `survey_sessions` - AI chat sessions with lead data
- `survey_messages` - Chat message history
- `blog_posts` - Blog content with draft/published status
- `clients` - Client profiles with destination preferences
- `client_trips` - Trip plans with budget and status tracking
- `trip_days` - Day-by-day itinerary structure
- `trip_activities` - Activities with time, location, cost, and category
- `destination_videos` - Video backdrops for personalized experiences
- `affiliate_programs` - API/affiliate pipeline tracking from CSV import

### Shared (shared/)
- TypeScript interfaces and Zod schemas for data models

## Key Files
- `client/src/pages/Home.tsx` - Main landing page with SurveyChat
- `client/src/components/SurveyChat.tsx` - AI chat widget ("Meet Yul")
- `client/src/pages/Calendar.tsx` - Trip calendar visualization with ICS export
- `client/src/pages/Blog.tsx` - Blog listing page
- `client/src/pages/BlogPost.tsx` - Blog detail page
- `client/src/pages/AdminDashboard.tsx` - Admin with blog management
- `server/routes.ts` - All API endpoints including survey and blog
- `server/storage.ts` - Database operations

## API Endpoints
- Survey: `POST /api/survey/sessions`, `POST /api/survey/sessions/:id/messages`
- Blog Public: `GET /api/blog/posts`, `GET /api/blog/posts/slug/:slug`
- Blog Admin: `GET/POST/PATCH/DELETE /api/admin/blog/posts`
- Clients: `GET/POST/PATCH/DELETE /api/admin/clients`
- Trip Planning: `GET/POST /api/admin/trips`, `GET/PUT/DELETE /api/admin/trips/:id`
- Trip Days: `POST /api/admin/trips/:tripId/days`, `PUT/DELETE /api/admin/days/:id`
- Activities: `POST /api/admin/days/:dayId/activities`, `PUT/DELETE /api/admin/activities/:id`
- Weather: `GET /api/weather/:destination` - Real-time NOAA weather for US destinations
- Affiliate Pipeline: `GET/POST/PATCH/DELETE /api/admin/affiliates`, `POST /api/admin/affiliates/seed`
- SerpAPI Search: `GET /api/search/destinations/:query`, `GET /api/search/hotels/:destination`, `GET /api/search/images/:destination`, `GET /api/search/events/:destination`, `GET /api/search/tripadvisor/:query`
- SerpAPI Extended: `GET /api/search/yelp/:query`, `GET /api/search/travel-explore/:destination`, `GET /api/search/maps/:query`, `GET /api/search/maps-autocomplete/:query`, `GET /api/search/forums/:query`
- Apify Instagram: `POST /api/admin/instagram/scrape` (requires APIFY_TOKEN)
- Viator Partner API: `GET /api/viator/products/search`, `GET /api/viator/destinations`, `GET /api/viator/products/:productCode`, `GET /api/viator/attractions/search`, `GET /api/viator/availability/:productCode`
- Client Portal: `GET /api/portal/trips/:tripId`
- Brevo (via mailerlite routes): `GET /api/admin/mailerlite/status`, `GET /api/admin/mailerlite/groups`, `GET/POST /api/admin/mailerlite/subscribers`, `GET/POST /api/admin/mailerlite/campaigns`
- Yul Admin: `POST /api/admin/yul/command` - AI-powered admin commands for email marketing
- Yul Discovery (Endpoint Maximizer):
  - `GET /api/admin/yul/status` - Get bandit status, API keys, usage stats
  - `POST /api/admin/yul/run-step` - Run single UCB1 bandit iteration
  - `POST /api/admin/yul/run-batch` - Run multiple bandit iterations
  - `GET /api/admin/yul/flights?from=JFK&to=LAX&outbound=2026-01-15&return=2026-01-20` - Direct flight search
  - `GET /api/admin/yul/instagram?hashtags=luxurytravel,wanderlust&limit=30` - Direct Instagram scrape
  - `POST /api/admin/yul/reset-bandit` - Reset bandit with default arms
  - `POST /api/admin/yul/add-arm` - Add custom arm to bandit

## Yul Endpoint Maximizer Architecture
Located in `server/yul/`:
- `scheduler.ts` - UCB1 multi-armed bandit for query optimization
- `rewards.ts` - Reward calculation (flights: -true_total, Instagram: avg engagement)
- `clients.ts` - SerpAPI Google Flights and Apify Instagram scraper clients
- `storage.ts` - Raw JSON audit trails and normalized data storage
- `orchestrator.ts` - Main coordination: bandit selection, API calls, webhook delivery
- `zero-dry-weeks.ts` - ZDW scheduler with daily quotas, 7-day planning, arm health monitoring

### Zero Dry Weeks Policy
Ensures continuous API optimization with no idle periods:
- **Daily Quotas**: 20 flight searches + 20 Instagram scrapes per day (Yul Discovery); maps ≥20, facebook ≥20, upwork ≥10, instagram ≥10 (LeadShark)
- **30% Forced Exploration**: Guaranteed exploration of less-tried arms
- **7-Day Planning**: Pre-generated weekly allocation schedule
- **Arm Health Monitoring**: Rolling 7-day reward averages with auto-cooldown for failing arms
- **Dynamic Arm Injection**: Automatic generation of new arms when performance drops

## LeadShark B2B Engine
Autonomous B2B lead generation system using Apify scrapers, UCB1 lead scoring, and Zero Dry Weeks quota enforcement.

### Scrapers (via Apify)
- **Google Maps** (`compass~crawler-google-places`) — local businesses, emails, phones
- **Facebook Posts** (`apify~facebook-posts-scraper`) — engagement signals, intent scoring
- **Upwork Jobs** (`neatrat~upwork-job-scraper`) — fresh postings within 24h
- **Instagram Following** (`louisdeconinck~instagram-following-scraper`) — influencer → business network mapping
- **Skip Trace** (`one-api~skip-trace`) — contact enrichment
- **Pipeline Labs** (`pipelinelabs~lead-scraper-apollo-zoominfo-lusha`) — Apollo/ZoomInfo/Lusha verified emails + LinkedIn

### Lead Scoring (0–100)
- ICP Fit (0–30): industry/location/company-size match
- Contactability (0–25): email/phone presence and verification status
- Intent (0–25): recency signals (FB reactions, Upwork posting age)
- Network Lift (0–10): appears in target following graph
- Compliance (0–10): public-data-only sources

Tier routing: **Hot** ≥75 → CRM outreach, **Warm** 50–74 → enrichment queue, **Cold** <50 → archive

### Database
- `b2b_leads` table — full lead records with scoring, provenance, status lifecycle

### API Endpoints
- `GET /api/admin/leadshark/status` — API key check + lead stats
- `GET /api/admin/leadshark/leads` — all leads (filterable by source/status/minScore)
- `GET /api/admin/leadshark/stats` — aggregate stats by source and status
- `PATCH /api/admin/leadshark/leads/:id` — update lead status
- `DELETE /api/admin/leadshark/leads/:id` — remove lead
- `POST /api/admin/leadshark/scrape/google-maps` — run Maps scrape
- `POST /api/admin/leadshark/scrape/facebook` — run Facebook scrape
- `POST /api/admin/leadshark/scrape/upwork` — run Upwork scrape
- `POST /api/admin/leadshark/scrape/instagram-following` — run IG Following scrape
- `POST /api/admin/leadshark/enrich/skip-trace` — enrich contacts via Skip Trace
- `POST /api/admin/leadshark/scrape/pipeline-labs` — run Pipeline Labs scrape

### Key Files
- `server/yul/b2b-clients.ts` — Apify scraper client functions
- `server/yul/lead-scoring.ts` — scoring algorithm + reward calculation

ZDW API Endpoints:
- `GET /api/admin/yul/zdw/status` - Get ZDW status, config, arm health
- `POST /api/admin/yul/zdw/plan` - Generate 7-day weekly plan
- `POST /api/admin/yul/zdw/execute-next` - Execute next scheduled allocation
- `POST /api/admin/yul/zdw/execute-batch` - Execute batch of allocations
- `POST /api/admin/yul/zdw/check-health` - Check arm health, inject new arms
- `GET /api/admin/yul/zdw/ledger` - Get execution history
- `PATCH /api/admin/yul/zdw/config` - Update ZDW configuration

Storage paths:
- `./storage/yul/data/source=serpapi_google_flights/date=YYYY-MM-DD/` - Raw flight responses
- `./storage/yul/data/source=apify_instagram/date=YYYY-MM-DD/` - Raw Instagram responses
- `./storage/yul/normalized/flights/` - Normalized flight data
- `./storage/yul/normalized/instagram_posts/` - Normalized post data
- `./storage/yul/decisions/` - Decision audit log

## Design Theme
- **Primary Color**: Vibrant Pink (hsl 350)
- **Font**: Poppins
- **Style**: Soft girl aesthetic - feminine, playful, wanderlust-inspiring
- **Icons**: Heart icons replacing traditional map pins

## User Preferences
- Wants embeddable frontend for Squarespace integration
- Prefers working solution over complex setup
- Brand name: "Soft Girl Travels"
- Agency is brand new, needs lead qualification and content marketing
- Owner: Esmeralda

## Contact Info
- Email: esmeralakandis@soft-girl-living.com

## Recent Changes
- December 2024: Added Trip Calendar page (/calendar) - Month view with trips displayed by date, color-coded by status (planning/confirmed/completed/cancelled), click-through to itinerary details, ICS download for calendar export
- December 2024: Added animated "Yul" Greeter page - dreamy pink clouds, glowing sun, cheeky text flow with Ebonics/sas humor variants, plane flying into sun finale, logo reveal transition
- December 2024: Added Yul Discovery (Endpoint Maximizer) - UCB1 bandit-optimized flight search and Instagram scraping with audit trails
- December 2024: Added Yul Smart Admin - floating chat assistant in admin dashboard for email marketing via Brevo
- December 2024: Integrated Brevo API (free tier: 300 emails/day) for bulk email campaigns, contact management, and lead syncing
- December 2024: Streamlined admin dashboard to 6 tabs (removed standalone API Pipeline and Instagram tabs)
- December 2024: Added "Dream to Deal" engine - combines Instagram scrapes with Viator API for shoppable travel galleries with affiliate links
- December 2024: Integrated Viator Partner API for tours, activities, and attractions with affiliate revenue model
- December 2024: Added MuseumGallery component - Afar magazine-style immersive destination gallery with Framer Motion
- December 2024: Created dedicated /deals and /services pages with proper routing
- December 2024: Re-added Cultural Tours and Medical Trips categories with "Coming Soon" lock badges
- December 2024: Expanded weather API to work globally for ANY city using Open-Meteo (free, no API key)
- December 2024: Created interactive "Soft Girl Travel Studio" for Services with personas and step flow
- December 2024: Enhanced Deals section with countdown timers, scarcity badges, testimonials, and email capture
- December 2024: Added Destination Discovery page (/discover) with live weather, hotels, images, events, and reviews
- December 2024: Enhanced Client Portal with real-time destination enrichment (weather, hotels, events, photos)
- December 2024: Upgraded Yul AI chat to fetch and display live destination data when users mention destinations
- December 2024: Added Trip Planning Assistant in admin dashboard with weather, hotel suggestions, and events
- December 2024: Added API Pipeline management tab in admin dashboard with affiliate program tracking
- December 2024: Integrated NOAA Weather API for real-time US destination weather
- December 2024: Added SerpAPI integration for destination enrichment (hotels, images, events, TripAdvisor)
- December 2024: Created affiliate_programs table for CSV pipeline import
- December 2024: Added Funliday-style Trip Planner with day-by-day itinerary building and activity management
- December 2024: Integrated luxury travel video backdrop in hero section with gradient overlay
- December 2024: Created destination_videos table for personalized video experiences
- December 2024: Custom mascot logo with single box braids, red lipstick, and beauty mark
- December 2024: Enhanced Yul AI with tour browsing + custom trip planning logic
- December 2024: Quick action buttons in chat widget (Browse Tours / Custom Trip)
- December 2024: Added AI Survey Chat with Yul personality
- December 2024: Added Blog feature with admin management
- December 2024: Enhanced girly aesthetic with brighter pinks and heart icons
