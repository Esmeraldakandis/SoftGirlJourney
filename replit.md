# Soft Girl Travels

## Overview
A travel agency website frontend built for "Soft Girl Travels" - featuring a soft, feminine aesthetic with pink/pastel accents. The site showcases travel destinations, services, exclusive deals, customer testimonials, and a photo gallery. Designed to be embeddable in Squarespace.

## Current State
MVP Complete - A fully functional travel agency landing page with:
- Hero section with call-to-action buttons
- Tour packages with category filtering (All, Beach, Mountain, City, Forest)
- Journey Solutions (services) section
- Exclusive deals and discounts
- Photo gallery with hover effects
- Customer testimonials
- Responsive header with mobile navigation
- Footer with newsletter signup

## Project Architecture

### Frontend (client/)
- **React + TypeScript** with Vite
- **Tailwind CSS** with custom design tokens
- **Shadcn UI** components
- Static data loaded from `client/src/lib/data.ts`
- Stock images from `attached_assets/stock_images/`

### Backend (server/)
- **Express.js** API
- In-memory storage with tour, service, deal, and testimonial data
- API endpoints: `/api/tours`, `/api/services`, `/api/deals`, `/api/testimonials`, `/api/gallery`

### Shared (shared/)
- TypeScript interfaces and schemas for data models

## Key Files
- `client/src/pages/Home.tsx` - Main landing page
- `client/src/components/` - All UI components
- `client/src/lib/data.ts` - Static data with imported images
- `design_guidelines.md` - Design system documentation
- `server/routes.ts` - API endpoints
- `server/storage.ts` - Data storage

## Design Theme
- **Primary Color**: Pink (hsl 340)
- **Font**: Poppins
- **Style**: Soft girl aesthetic - feminine, approachable, wanderlust-inspiring
- **Card Style**: Subtle borders with hover elevation effects

## User Preferences
- Wants embeddable frontend for Squarespace integration
- Lazy approach - prefers working solution over complex setup
- Brand name: "Soft Girl Travels"

## Recent Changes
- December 2024: Initial MVP built with all core sections
