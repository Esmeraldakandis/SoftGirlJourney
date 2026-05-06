# Soft Girl Travels

## Overview
A travel agency website for "Soft Girl Travels" - featuring a soft, feminine aesthetic with vibrant pink accents (hsl 350). The site showcases travel destinations, services, exclusive deals, customer testimonials, photo gallery, AI-powered client qualification chat, and a blog. Designed to be embeddable in Squarespace.

## Current State
Full Platform Ecosystem — CRM + ERP + Agent Portal + Lead Pool + Deal Publisher + Affiliate Funnel:
- **Video Hero Section** - Luxury travel montage backdrop with gradient overlay, Browse Tours + Plan My Trip CTAs
- Tour packages with category filtering and booking with Stripe payments
- Journey Solutions (services) section
- Exclusive deals and discounts
- Photo gallery with hover effects
- Customer testimonials
- Responsive header with mobile navigation
- Footer with newsletter signup
- **AI Survey Chat ("Yul")** - Lead qualification chatbot
- **Blog** - Content marketing with admin management (12 published posts with real cover images)
- **Admin Dashboard** - 12-tab mega dashboard:
  - Trip Planner, Clients, Bookings, Tours, Blog, Dream to Deal, Yul Discovery, Clock & Reminders, LeadShark
  - **Lead Pool** — all incoming leads (website, affiliate, Yul, walk-in) with filtering, scoring, assignment, concierge routing, convert-to-client
  - **Deal Publisher** — publish boutique/casino/chain hotel deals with pricing, discount %, image, affiliate link; toggle active/draft
  - **ERP / Vendors** — vendor contract management (hotels, airlines, tour ops) with commission tracking
- **Funliday-style Trip Planner** - Day-by-day itinerary builder with activities, costs, and budget tracking
- **TrustStrip** - Animated stats + trust badges section on home page
- **Contact Form** - Upgraded to capture destination, budget, travel dates, phone; auto-routes to Lead Pool
- **Affiliate Tracking** - `/api/aff-track` webhook + `?ref=` URL param tracking with session storage
- **Yul Ecosystem Endpoints** - `/api/yul/vendor-check`, `/api/yul/intake-verify`, `/api/yul/lead-filter`
- **FeaturedBlogPosts** - Home page blog preview section
- **NewsletterSection** - Animated signup section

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
- `b2b_leads` - LeadShark B2B lead records with scoring

### Shared (shared/)
- TypeScript interfaces and Zod schemas for data models

## Key Files
- `client/src/pages/Home.tsx` - Main landing page with all sections
- `client/src/components/Hero.tsx` - Video hero with Browse Tours + Plan My Trip CTAs
- `client/src/components/TrustStrip.tsx` - Animated stats + trust badges
- `client/src/components/FeaturedBlogPosts.tsx` - Home page blog preview
- `client/src/components/NewsletterSection.tsx` - Email signup section
- `client/src/components/TourCard.tsx` - Tour card with badges, ratings, wishlist
- `client/src/components/SurveyChat.tsx` - AI chat widget ("Meet Yul")
- `client/src/pages/Blog.tsx` - Blog listing with hero, tag filters, search, featured post
- `client/src/pages/BlogPost.tsx` - Blog detail with markdown rendering, reading time, share buttons, related posts
- `client/src/pages/Calendar.tsx` - Trip calendar visualization with ICS export
- `client/src/pages/AdminDashboard.tsx` - Admin with all management tabs + Lead detail Sheet
- `server/routes.ts` - All API endpoints including survey and blog
- `server/storage.ts` - Database operations

## API Endpoints
- Survey: `POST /api/survey/sessions`, `POST /api/survey/sessions/:id/messages`
- Blog Public: `GET /api/blog/posts`, `GET /api/blog/posts/slug/:slug`
- Blog Admin: `GET/POST/PATCH/DELETE /api/admin/blog/posts`
- Admin Stats: `GET /api/admin/stats` - Bookings, revenue, clients, trips, blog, leads summary
- Clients: `GET/POST/PATCH/DELETE /api/admin/clients`
- Trip Planning: `GET/POST /api/admin/trips`, `GET/PUT/DELETE /api/admin/trips/:id`
- Trip Days: `POST /api/admin/trips/:tripId/days`, `PUT/DELETE /api/admin/days/:id`
- Activities: `POST /api/admin/days/:dayId/activities`, `PUT/DELETE /api/admin/activities/:id`
- Weather: `GET /api/weather/:destination` - Real-time NOAA weather for US destinations
- Affiliate Pipeline: `GET/POST/PATCH/DELETE /api/admin/affiliates`, `POST /api/admin/affiliates/seed`
- SerpAPI Search: `GET /api/search/destinations/:query`, `GET /api/search/hotels/:destination`, `GET /api/search/images/:destination`, `GET /api/search/events/:destination`, `GET /api/search/tripadvisor/:query`
- Viator Partner API: `GET /api/viator/products/search`, `GET /api/viator/destinations`, `GET /api/viator/products/:productCode`, `GET /api/viator/attractions/search`, `GET /api/viator/availability/:productCode`
- Client Portal: `GET /api/portal/trips/:tripId`
- Brevo: `GET /api/admin/mailerlite/status`, `GET /api/admin/mailerlite/groups`, `GET/POST /api/admin/mailerlite/subscribers`, `GET/POST /api/admin/mailerlite/campaigns`
- Yul Admin: `POST /api/admin/yul/command` - AI-powered admin commands
- LeadShark: `GET /api/admin/leadshark/status`, `GET /api/admin/leadshark/leads`, `GET /api/admin/leadshark/stats`, `PATCH/DELETE /api/admin/leadshark/leads/:id`, scrape endpoints, `GET /api/admin/leadshark/export-csv`, `POST /api/admin/leadshark/push-to-brevo`, `POST /api/admin/leadshark/auto-batch`

## Blog Posts (10 published)
1. Arizona Desert Escape: The Complete Sedona + Grand Canyon Guide
2. Luxury Honeymoon Ideas: The 7 Most Romantic Destinations Right Now
3. Your Ultimate Blue Ridge Mountains Road Trip Guide
4. 10 Solo Travel Tips Every Woman Should Know
5. Rio de Janeiro Travel Guide: Everything You Need to Know
6. Best Hawaii Islands for First-Time Visitors
7. How to Pack Like a Soft Girl (Without Checking a Bag)
8. 5 Reasons Aruba Should Be Your Next Vacation
9. Test Blog Post 123
10. My First Travel Post

## Yul Endpoint Maximizer Architecture
Located in `server/yul/`:
- `scheduler.ts` - UCB1 multi-armed bandit for query optimization
- `rewards.ts` - Reward calculation
- `clients.ts` - SerpAPI Google Flights and Apify Instagram scraper clients
- `storage.ts` - Raw JSON audit trails and normalized data storage
- `orchestrator.ts` - Main coordination
- `zero-dry-weeks.ts` - ZDW scheduler with daily quotas, 7-day planning, arm health monitoring

## LeadShark B2B Engine
Autonomous B2B lead generation system using Apify scrapers, UCB1 lead scoring, Zero Dry Weeks enforcement.
- Admin UI with clickable lead rows → Sheet detail panel (score breakdown, contact info, status update, outreach)
- Export CSV, Push to Brevo, Auto-batch controls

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

## Recent Changes (May 2026 session)
- Upgraded TourCard with auto-assigned badges (Popular/Best Value/New/Limited), wishlist heart, star ratings (4.8), improved hover/layout
- Rewrote Blog.tsx with hero, sticky tag filter bar, search, featured post spotlight, full card grid
- Rewrote BlogPost.tsx with markdown rendering (headers, bold, lists), reading time, share buttons (copy link + Twitter), related posts
- Added admin stats endpoint (`GET /api/admin/stats`) returning bookings/revenue/clients/trips/blog/leads counts
- Seeded 10 quality blog posts with real cover images and proper tags
- Added Sheet import + `selectedLead` state to AdminDashboard — clicking a lead row opens a detail Sheet with score breakdown, contact info, status update, outreach button
- Fixed click propagation on status Select and Delete button in leads table
- Fixed Hero CTAs: "Browse Tours" scrolls to #destinations, "Plan My Trip" links to /contact
- Added OG image + Twitter card image to index.html (Aruba crystal waters photo)
- Improved OpenGraph meta description on index.html
- FeaturedBlogPosts, NewsletterSection, TrustStrip components all live on Home page
- **Rewrote SurveyChat.tsx** — full 4-batch visual survey wizard (Dream Discovery → Travel Profile → Budget & Readiness → Contact/Handoff) with click-to-select OptionCard grid, progress bar, answers recap on Batch 4, then transitions to Yul chat
- **Backend Yul personalization** — `/api/survey/sessions` now accepts `surveyAnswers`, builds personalized system prompt + personalized opening greeting using lead's trip type/destination/budget/name
- **Auto lead capture from Yul** — survey submissions auto-create a scored lead in `lead_pool` table with priority tier (vip/high/normal/low) based on email, phone, timeline signals
- **Upgraded Privacy.tsx** — full branded page with hero, icon sections, summary callout box, contact CTA
- **Upgraded Terms.tsx** — full branded page with hero, amber warning banner, icon sections, contact CTA
