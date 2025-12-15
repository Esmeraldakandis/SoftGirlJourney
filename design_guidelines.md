# Design Guidelines: Soft Girl Travels

## Design Approach
**Reference-Based Design** inspired by modern travel platforms (Airbnb + the provided Framer reference) with a distinctive "soft girl" aesthetic - feminine, approachable, and wanderlust-inspiring.

## Core Visual Identity

### Typography Hierarchy
- **Hero Headline**: Bold, large display font (48-72px desktop) - inspiring and attention-grabbing
- **Section Headers**: Medium weight (32-42px) - clear hierarchy
- **Card Titles**: Semi-bold (20-24px) - destinations stand out
- **Body Text**: Regular weight (16-18px) - comfortable reading
- **Metadata** (pricing, duration): Smaller (14-16px) with icons

### Layout System
**Spacing Units**: Use Tailwind's 4, 6, 8, 12, 16, 20, 24, 32 scale consistently
- Section padding: py-16 to py-24 (desktop), py-12 (mobile)
- Card spacing: gap-6 to gap-8
- Inner content: p-6 to p-8
- Tight groupings: space-y-2 to space-y-4

## Page Structure & Components

### Hero Section (Full viewport height recommended)
**Large Hero Image**: Dreamy travel destination - beach sunset, exotic location, or serene landscape with soft lighting
- Overlay: Subtle gradient (dark to transparent) for text readability
- **Headline**: "Escape to Paradise" - centered, large, bold
- **Subheading**: Inspiring tagline about wanderlust and travel possibilities
- **Dual CTAs**: "Book a Tour" (primary) + "Learn More" (secondary) - both with blurred backgrounds for contrast
- Social proof badges: Small trust indicators (years in business, client logos)

### Tour Packages Grid (Signature Section)
**Layout**: 3-column grid (desktop), 2-column (tablet), 1-column (mobile)
Each card contains:
- **Destination image**: Full-width, rounded corners (8-12px), 16:9 or 4:3 ratio
- **Destination name**: Bold, prominent (Paris, France / Tokyo, Japan, etc.)
- **Icon + Metadata row**: Max people, pricing ($1,500-2,400 /person), duration (9-15 days)
- **CTA button**: "View Details" - subtle, secondary style
- Cards have soft shadow and hover lift effect

**Category Filter Tabs**: Sticky/fixed bar above cards
- All Destinations | Beach | Mountain | City | Forest
- Active tab has subtle underline or background treatment

### Statistics Banner
**Layout**: Centered, impactful
- "15+ years of experience" badge with large number
- "10+ guides to assist you" callout
- Clean iconography supporting each stat

### Journey Solutions Section
**Layout**: 3-column card grid with icons
Each service card:
- **Large icon** at top (Medical Support, Cultural Tours, Honeymoon Planning)
- **Service image**: Square or portrait ratio, rounded
- **Title + Description**: Short, benefit-focused copy
- Soft card backgrounds with subtle borders

### Exclusive Deals Section
**Layout**: 3-column discount cards
Each deal:
- **Large discount icon/badge**: Circular or shield-shaped graphic
- **Percentage callout**: "30% OFF", "24% OFF", "25% OFF" - bold and prominent
- **Target audience**: "Previous Travelers", "Group Travelers", "Couples"
- **Description text**: Value proposition for each offer
- Colorful accent treatments (soft pastels) differentiating each deal type

### Photo Gallery
**Layout**: Multi-row grid with varied image sizes (Pinterest/masonry style)
- Mix of 2x2, 1x2, 2x1 image cells
- Destination photos showcasing experiences
- Infinite scroll or "Load More" pattern
- Rounded corners, tight gaps between images

### Testimonials Section
**Header**: "460+ Share Experiences" with "9600 travelers" stat
**Layout**: Horizontal scrolling carousel
Each testimonial card:
- **Customer photo**: Circular avatar (48-64px)
- **Quote text**: 2-3 lines, italicized or distinct styling
- **Name + Role**: Below quote (e.g., "Alex Johnson, Software Engineer")
- Cards have consistent width, smooth auto-scroll
- Multiple rows if needed (stacked carousels)

### Footer (Comprehensive)
- Newsletter signup with email input
- Quick navigation links (Destinations, About, Booking, Contact)
- Social media icons
- Contact information
- Trust badges (payment methods, certifications)
- Copyright and legal links

## Component Specifications

### Buttons
- **Primary CTA**: Prominent, rounded (6-8px), medium padding, confident sizing
- **Secondary CTA**: Outlined or ghost style
- **Buttons on images**: Blurred/frosted glass background effect for visibility
- No custom hover states - rely on standard button component

### Cards
- Rounded corners: 8-12px consistently
- Soft shadows: subtle elevation
- Hover state: gentle lift (translateY) + shadow increase
- White/light backgrounds for readability

### Icons
**Library**: Heroicons (outline style for metadata, solid for features)
- User/people icons for group size
- Calendar icons for duration
- Currency/dollar icons for pricing
- Location pins for destinations
- Service-specific icons (medical cross, cultural buildings, heart for honeymoon)

## Images Strategy

### Required Images:
1. **Hero**: Large, aspirational travel photo (beach, exotic destination, sunset scene)
2. **Tour Destinations** (6 cards): Paris, Tokyo, New York, London, Rome, Dubai - iconic landmarks or atmospheric city/beach scenes
3. **Service Cards** (3): Medical/safety, cultural experiences, romantic couple scenes
4. **Gallery Grid** (12-20): Mix of beaches, mountains, cities, cultural moments, food, adventures
5. **Testimonial Avatars** (7+): Diverse customer portraits
6. **Trust Badges/Logos**: Client logos or certification badges

### Image Treatment:
- High quality, vibrant but not oversaturated
- Soft, warm color grading matching "soft girl" aesthetic
- Rounded corners on all content images
- Consistent aspect ratios within sections

## Responsive Behavior
- **Desktop** (1024px+): Full multi-column layouts, spacious padding
- **Tablet** (768-1023px): 2-column grids, adjusted spacing
- **Mobile** (<768px): Single column, stacked sections, maintained visual hierarchy

## Aesthetic Notes
"Soft Girl" interpretation: Approachable luxury - not overly precious or childish, but feminine, warm, and inviting. Think millennial pink meets wanderlust dreams. Professional travel agency with a friendly, accessible personality.