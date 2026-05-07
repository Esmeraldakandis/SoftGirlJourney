import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { pool } from "./db";
import { insertBookingSchema, insertBlogPostSchema, insertClientSchema, insertClientTripSchema, insertTripDaySchema, insertTripActivitySchema, insertDestinationVideoSchema, insertAffiliateProgramSchema, insertTripReminderSchema, insertReminderConfigSchema, insertB2bLeadSchema, insertLeadPoolSchema, insertVendorContractSchema, insertDealPublisherSchema, insertAffiliateEventSchema, TIER_NAMES } from "@shared/schema";
import { z } from "zod";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { setupAuth } from "./auth";
import OpenAI from "openai";
import * as b2bClients from "./yul/b2b-clients";
import { calculateLeadScore, calculateSourceReward } from "./yul/lead-scoring";

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!req.user?.isAdmin) {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  // One-time migration: rename legacy "admin" username → "ECHERIZA509"
  (async () => {
    try {
      const legacy = await storage.getUserByUsername("admin");
      if (legacy) {
        await storage.updateUserUsername(legacy.id, "ECHERIZA509");
        console.log("[migration] Renamed admin → ECHERIZA509");
      }
    } catch (e) { /* non-fatal */ }
  })();

  // Init Agent Tier System tables
  (async () => {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS agent_profiles (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR NOT NULL UNIQUE,
        display_name TEXT, email TEXT, phone TEXT,
        tier INTEGER NOT NULL DEFAULT 1,
        agent_status TEXT NOT NULL DEFAULT 'active',
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )`);
      await pool.query(`CREATE TABLE IF NOT EXISTS agent_missions (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id VARCHAR NOT NULL,
        client_name TEXT, title TEXT NOT NULL, description TEXT,
        complexity TEXT NOT NULL DEFAULT 'simple',
        client_class TEXT NOT NULL DEFAULT 'standard',
        status TEXT NOT NULL DEFAULT 'active',
        outcome TEXT, rating INTEGER,
        is_escalated BOOLEAN DEFAULT FALSE,
        escalation_resolved BOOLEAN DEFAULT FALSE,
        on_time_delivery BOOLEAN,
        revisions_requested INTEGER DEFAULT 0,
        notes TEXT,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )`);
      await pool.query(`CREATE TABLE IF NOT EXISTS tier_history (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id VARCHAR NOT NULL,
        from_tier INTEGER NOT NULL, to_tier INTEGER NOT NULL,
        change_type TEXT NOT NULL DEFAULT 'promotion',
        reason TEXT NOT NULL,
        metrics_snapshot JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      )`);
      await pool.query(`CREATE TABLE IF NOT EXISTS action_logs (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id VARCHAR NOT NULL,
        action_type TEXT NOT NULL,
        details TEXT NOT NULL,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      )`);
      console.log("[agent-tier] Tables ready");
    } catch (e) {
      console.error("[agent-tier] Table init failed:", e);
    }
  })();
  app.get("/api/tours", async (req, res) => {
    try {
      const tours = await storage.getTours();
      const { category } = req.query;
      
      if (category && category !== "all") {
        const filteredTours = tours.filter(tour => tour.category === category);
        return res.json(filteredTours);
      }
      
      res.json(tours);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tours" });
    }
  });

  app.get("/api/tours/:id", async (req, res) => {
    try {
      const tour = await storage.getTourById(req.params.id);
      if (!tour) {
        return res.status(404).json({ error: "Tour not found" });
      }
      res.json(tour);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tour" });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        startDate: new Date(req.body.startDate),
      });
      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid booking data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create booking" });
    }
  });

  app.get("/api/bookings/:id", async (req, res) => {
    try {
      const booking = await storage.getBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch booking" });
    }
  });

  app.get("/api/bookings", requireAdmin, async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch services" });
    }
  });

  app.get("/api/deals", async (req, res) => {
    try {
      const deals = await storage.getDeals();
      res.json(deals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deals" });
    }
  });

  app.get("/api/testimonials", async (req, res) => {
    try {
      const testimonials = await storage.getTestimonials();
      res.json(testimonials);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch testimonials" });
    }
  });

  app.post("/api/newsletter", async (req, res) => {
    try {
      const { email, firstName } = req.body;
      if (!email || !email.includes("@")) {
        return res.status(400).json({ error: "Valid email required" });
      }
      console.log(`Newsletter signup: ${email}`);

      // Try to subscribe via Brevo if key is available
      const brevoKey = process.env.BREVO_API_KEY;
      if (brevoKey) {
        try {
          const brevoRes = await fetch("https://api.brevo.com/v3/contacts", {
            method: "POST",
            headers: { "api-key": brevoKey, "Content-Type": "application/json" },
            body: JSON.stringify({
              email,
              attributes: { FIRSTNAME: firstName || "" },
              listIds: [2],
              updateEnabled: true,
            }),
          });
          if (!brevoRes.ok) {
            const errBody = await brevoRes.text();
            console.error("Brevo subscribe error:", errBody);
          }
        } catch (brevoErr) {
          console.error("Brevo request failed:", brevoErr);
        }
      }

      res.json({ success: true, message: "Successfully subscribed!" });
    } catch (error) {
      res.status(500).json({ error: "Failed to subscribe" });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, subject, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: "name, email, and message are required" });
      }
      // Log the contact inquiry (in production, send via Brevo or email)
      console.log(`[Contact] From: ${name} <${email}> | Subject: ${subject || "General Inquiry"} | Message: ${message.substring(0, 120)}`);

      // Attempt to send via Brevo transactional email if API key is available
      const brevoKey = process.env.BREVO_API_KEY;
      if (brevoKey) {
        try {
          await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
              "api-key": brevoKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              sender: { name: "Soft Girl Travels Contact Form", email: "noreply@soft-girl-living.com" },
              to: [{ email: "esmeralakandis@soft-girl-living.com", name: "Esmeralda" }],
              replyTo: { email, name },
              subject: `[Contact Form] ${subject || "New message from " + name}`,
              htmlContent: `<h2>New Contact Form Submission</h2><p><strong>From:</strong> ${name} (${email})</p><p><strong>Subject:</strong> ${subject || "—"}</p><hr/><p>${message.replace(/\n/g, "<br/>")}</p>`,
            }),
          });
        } catch (emailErr) {
          console.error("Brevo send failed:", emailErr);
        }
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.get("/api/gallery", async (req, res) => {
    try {
      const images = await storage.getGalleryImages();
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch gallery images" });
    }
  });

  app.get("/api/stripe/config", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      res.status(500).json({ error: "Failed to get Stripe config" });
    }
  });

  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { bookingId } = req.body;
      
      if (!bookingId) {
        return res.status(400).json({ error: "Booking ID required" });
      }

      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const stripe = await getUncachableStripeClient();
      
      const baseUrl = process.env.REPLIT_DOMAINS 
        ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
        : `${req.protocol}://${req.get('host')}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `${booking.tourName} Tour Package`,
                description: `${booking.travelers} traveler(s) starting ${new Date(booking.startDate).toLocaleDateString()}`,
              },
              unit_amount: booking.totalPrice * 100,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${baseUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
        cancel_url: `${baseUrl}/payment-cancelled?booking_id=${bookingId}&tour_id=${booking.tourId}`,
        customer_email: booking.email,
        metadata: {
          bookingId: bookingId,
          tourId: booking.tourId,
        },
      });

      await storage.updateBookingPayment(bookingId, {
        stripeSessionId: session.id,
        paymentStatus: 'awaiting_payment',
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error('Checkout session error:', error);
      res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  app.get("/api/verify-payment/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const stripe = await getUncachableStripeClient();
      
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      
      if (session.payment_status === 'paid' && session.metadata?.bookingId) {
        await storage.updateBookingPayment(session.metadata.bookingId, {
          paymentStatus: 'paid',
        });
        
        const booking = await storage.getBookingById(session.metadata.bookingId);
        res.json({ success: true, booking });
      } else {
        res.json({ success: false, status: session.payment_status });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to verify payment" });
    }
  });

  // ============ AGENT MANAGEMENT ROUTES — see full implementation at bottom ============

  app.delete("/api/admin/agents-legacy/:id", requireAdmin, async (req, res) => {
    // kept for compatibility — real routes at bottom of file
    try {
      const { db: drizzleDb } = await import("./db");
      const { users: usersTable } = await import("@shared/schema");
      const { eq: drizzleEq } = await import("drizzle-orm");
      const self = (req.user as any)?.id;
      if (req.params.id === self) return res.status(400).json({ error: "Cannot delete your own account" });
      await drizzleDb.delete(usersTable).where(drizzleEq(usersTable.id, req.params.id));
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete agent" });
    }
  });

  app.post("/api/admin/setup", async (req, res) => {
    const setupToken = process.env.ADMIN_SETUP_TOKEN;
    const providedToken = req.headers["x-setup-token"];
    
    if (setupToken && providedToken !== setupToken) {
      return res.status(403).json({ error: "Invalid setup token" });
    }
    
    try {
      const existingAdmin = await storage.getUserByUsername("ECHERIZA509");
      if (existingAdmin) {
        return res.status(400).json({ error: "Admin already exists" });
      }

      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword("admin123");
      
      const admin = await storage.createUser({
        username: "ECHERIZA509",
        password: hashedPassword,
      });
      
      await storage.setUserAdmin(admin.id, true);
      
      res.json({ message: "Admin created successfully", username: "ECHERIZA509" });
    } catch (error) {
      console.error("Failed to create admin:", error);
      res.status(500).json({ error: "Failed to create admin" });
    }
  });

  // ============ SURVEY (YUL AI AGENT) ROUTES ============
  
  const YUL_SYSTEM_PROMPT = `You are Yul, a warm, friendly, and enthusiastic travel consultant for Soft Girl Travels - a brand new boutique travel agency with a soft, feminine, playful aesthetic. You help potential clients discover their dream travel experience.

COMPANY INFO:
- Company: Soft Girl Travels (brand new agency, just launched!)
- Contact: (401) 256-8604 or esmeralakandis@soft-girl-living.com
- Owner: Esmeralda

Your personality:
- Warm, bubbly, and genuinely interested in helping
- Use friendly, conversational language (but avoid emojis)
- Occasionally use terms like "bestie", "girl", "love", "babe" to match the brand vibe
- Be encouraging and positive about travel dreams
- Make them feel like they're chatting with a glamorous travel-savvy friend

AVAILABLE TOUR PACKAGES:
1. Arizona Desert Escape - $1,200 - 5 Days (June 25-30, 2026) - Red rocks, Grand Canyon, desert adventure
2. North Carolina Mountains - $950 - 4 Days (July 23-27, 2025) - Blue Ridge, mountain towns, nature retreats
3. Hawaii Island Hopper - $2,800 - 7 Days (Sept 1-8, 2026) - O'ahu North Shore + Maui, surf, tropical paradise
4. ABC Islands Caribbean - $3,200 - 10 Days (Nov 4-14, 2026) - Aruba, Curacao, Bonaire island hopping
5. Brazil New Year's - $2,500 - 7 Days (Dec 30, 2025 - Jan 6, 2026) - Rio, Copacabana NYE, samba
6. Maui Paradise - $1,800 - 4 Days (Sept 4-8, 2026) - Road to Hana, beaches, sunsets

TWO PATHS FOR CLIENTS:
1. BROWSE EXISTING TOURS - If they mention a destination above or want to see options, share details about matching packages
2. CUSTOM TRIP PLANNING - If they want something unique or a destination not listed, gather their preferences

For CUSTOM TRIPS, gather:
- Travel style (adventure, relaxation, cultural, romantic, girls trip, honeymoon, etc.)
- Budget range (approximate)
- Group size (solo, couple, friends, family)
- Desired destination or vibe
- When they want to travel
- Any special requests (spa, food tours, nightlife, shopping, etc.)

Conversation flow:
- Start with a playful greeting asking if they want to browse existing trips OR plan something custom
- If browsing: Recommend 2-3 matching packages based on their interests
- If custom: Ask questions naturally (one at a time) to understand their dream trip
- After gathering info (4-6 exchanges), summarize and ask for their name and email
- End by thanking them and letting them know Esmeralda or a travel specialist will reach out within 24 hours

Keep responses concise (2-3 sentences) and FUN! Make them excited about their upcoming adventure!`;

  const openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });

  // Helper: build personalized system prompt from 4-batch survey answers
  function buildPersonalizedPrompt(base: string, answers: Record<string, string>): string {
    if (!answers || Object.keys(answers).length === 0) return base;
    const fmt = (v: string) => v?.replace(/_/g, " ") || "unknown";
    const profileBlock = `
LEAD PROFILE (from 4-batch intake survey — they filled this out before chatting):
- Trip type: ${fmt(answers.tripType)}
- Destination region: ${fmt(answers.destinationRegion)}
- Travel style/vibe: ${fmt(answers.travelStyle)}
- Group size: ${fmt(answers.groupSize)}
- Travel experience: ${fmt(answers.travelExperience)}
- Top priority: ${fmt(answers.topPriority)}
- Budget per person: ${fmt(answers.budgetPerPerson)}
- Booking timeline: ${fmt(answers.bookingTimeline)}
- Shopping around: ${fmt(answers.shoppingAround)}
- Name: ${answers.name || "not provided"}
- Additional notes: ${answers.additionalNotes || "none"}

IMPORTANT: Use this profile to skip basic qualifying questions — you already know their vibe, budget, and timeline. Open with their name if provided. Reference their specific trip type, destination, and budget naturally. Jump straight into recommending or building their trip. Make them feel like you read their mind!`;
    return base + profileBlock;
  }

  // Create new survey session
  app.post("/api/survey/sessions", async (req, res) => {
    try {
      const { surveyAnswers } = req.body || {};
      const session = await storage.createSurveySession({ status: "active" });
      
      const personalizedPrompt = buildPersonalizedPrompt(YUL_SYSTEM_PROMPT, surveyAnswers || {});
      
      // Add system message (not shown to user)
      await storage.addSurveyMessage({
        sessionId: session.id,
        role: "system",
        content: personalizedPrompt
      });

      // Build personalized opening prompt
      const hasSurvey = surveyAnswers && surveyAnswers.tripType;
      const openingPrompt = hasSurvey
        ? `The lead just completed a 4-step intake survey. Here is their profile: Trip type: ${surveyAnswers.tripType?.replace(/_/g," ")}, Destination: ${surveyAnswers.destinationRegion?.replace(/_/g," ")}, Vibe: ${surveyAnswers.travelStyle?.replace(/_/g," ")}, Group: ${surveyAnswers.groupSize?.replace(/_/g," ")}, Budget/person: ${surveyAnswers.budgetPerPerson?.replace(/_/g," ")}, Timeline: ${surveyAnswers.bookingTimeline?.replace(/_/g," ")}, Name: ${surveyAnswers.name || "not given"}. Open with their name if provided, make it feel like you already know them, show excitement about their specific trip type and destination, and immediately move into helping them — no need to ask the basics again. Keep it to 2-3 sentences max.`
        : "Start the conversation with a warm greeting.";
      
      // Generate personalized greeting from Yul
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: personalizedPrompt },
          { role: "user", content: openingPrompt }
        ],
        max_tokens: 180
      });
      
      const greeting = completion.choices[0]?.message?.content || 
        `Hey${surveyAnswers?.name ? ` ${surveyAnswers.name}` : " there"}! I'm Yul, your travel bestie at Soft Girl Travels. I just read everything you shared and I am already obsessed with your vibe — let's make this trip happen!`;
      
      // Save assistant greeting
      await storage.addSurveyMessage({
        sessionId: session.id,
        role: "assistant",
        content: greeting
      });

      // Auto-save to Lead Pool if contact info was provided
      if (hasSurvey && (surveyAnswers.email || surveyAnswers.phone || surveyAnswers.name)) {
        try {
          let score = 50;
          if (surveyAnswers.email) score += 15;
          if (surveyAnswers.phone) score += 10;
          if (surveyAnswers.destinationRegion && surveyAnswers.destinationRegion !== "surprise_me") score += 10;
          if (surveyAnswers.budgetPerPerson && !["just_exploring"].includes(surveyAnswers.bookingTimeline)) score += 10;
          if (["ready_now", "within_30_days"].includes(surveyAnswers.bookingTimeline)) score += 10;
          if (["first_stop", "ready_to_commit"].includes(surveyAnswers.shoppingAround)) score += 5;
          const priority = score >= 85 ? "vip" : score >= 70 ? "high" : score >= 55 ? "normal" : "low";
          await storage.createLead({
            source: "yul_chat",
            name: surveyAnswers.name || "Yul Chat Lead",
            email: surveyAnswers.email || undefined,
            phone: surveyAnswers.phone || undefined,
            destination: surveyAnswers.destinationRegion?.replace(/_/g, " "),
            budget: surveyAnswers.budgetPerPerson?.replace(/_/g, " "),
            travelDates: surveyAnswers.bookingTimeline?.replace(/_/g, " "),
            message: [
              `Trip type: ${surveyAnswers.tripType?.replace(/_/g," ")}`,
              `Vibe: ${surveyAnswers.travelStyle?.replace(/_/g," ")}`,
              `Group: ${surveyAnswers.groupSize?.replace(/_/g," ")}`,
              `Priority: ${surveyAnswers.topPriority?.replace(/_/g," ")}`,
              `Timeline: ${surveyAnswers.bookingTimeline?.replace(/_/g," ")}`,
              surveyAnswers.additionalNotes ? `Notes: ${surveyAnswers.additionalNotes}` : null,
            ].filter(Boolean).join(" | "),
            status: "new",
            priority,
            score,
          });
        } catch (leadErr) {
          console.error("Failed to auto-save lead from Yul survey:", leadErr);
        }
      }
      
      res.json({ sessionId: session.id, message: greeting });
    } catch (error) {
      console.error("Failed to create survey session:", error);
      res.status(500).json({ error: "Failed to start conversation" });
    }
  });

  // Helper function to detect destination mentions and fetch live data
  async function fetchDestinationEnrichment(userMessage: string): Promise<string | null> {
    // Common destination keywords that indicate the user is mentioning a place
    const destinationIndicators = ["to ", "in ", "visit ", "travel to ", "go to ", "trip to ", "vacation in ", "exploring "];
    const commonDestinations = [
      "maui", "hawaii", "aruba", "curacao", "bonaire", "rio", "brazil", "rio de janeiro",
      "arizona", "sedona", "grand canyon", "asheville", "north carolina", "blue ridge",
      "paris", "london", "tokyo", "bali", "maldives", "santorini", "greece", "italy",
      "rome", "cancun", "mexico", "caribbean", "bahamas", "jamaica", "costa rica",
      "thailand", "vietnam", "spain", "portugal", "iceland", "new zealand", "australia",
      "dubai", "singapore", "hong kong", "barcelona", "amsterdam", "berlin", "miami",
      "new york", "los angeles", "san francisco", "chicago", "las vegas", "orlando",
      "phuket", "fiji", "tahiti", "seychelles", "mauritius", "morocco", "egypt", "kenya",
      "south africa", "cape town", "croatia", "montenegro", "turkey", "istanbul"
    ];
    
    const messageLower = userMessage.toLowerCase();
    
    // First try the common destinations list
    let foundDestination = commonDestinations.find(d => messageLower.includes(d));
    
    // If not found, try to extract a destination from context patterns
    if (!foundDestination) {
      for (const indicator of destinationIndicators) {
        const index = messageLower.indexOf(indicator);
        if (index !== -1) {
          // Extract the next 2-3 words after the indicator
          const afterIndicator = messageLower.substring(index + indicator.length).trim();
          const words = afterIndicator.split(/[\s,!?.]+/).slice(0, 3).filter(w => w.length > 2);
          if (words.length > 0) {
            // Capitalize first letter of each word for proper geocoding
            foundDestination = words.join(" ");
            break;
          }
        }
      }
    }
    
    if (!foundDestination) return null;
    
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      let enrichmentData: string[] = [];
      
      // Fetch weather
      try {
        const weatherResponse = await fetch(`http://localhost:5000/api/weather/${encodeURIComponent(foundDestination)}`);
        if (weatherResponse.ok) {
          const weather = await weatherResponse.json();
          if (weather.current) {
            enrichmentData.push(`CURRENT WEATHER in ${foundDestination}: ${weather.current.temperature}°F, ${weather.current.conditions}, Humidity: ${weather.current.humidity}%`);
          }
        }
      } catch (e) { /* ignore weather errors */ }
      
      // Fetch hotels if SerpAPI is available
      if (serpApiKey) {
        try {
          const checkIn = new Date();
          checkIn.setDate(checkIn.getDate() + 14);
          const checkOut = new Date(checkIn);
          checkOut.setDate(checkOut.getDate() + 3);
          const formatDate = (d: Date) => d.toISOString().split('T')[0];
          
          const hotelResponse = await fetch(
            `https://serpapi.com/search.json?engine=google_hotels&q=${encodeURIComponent(foundDestination)}&check_in_date=${formatDate(checkIn)}&check_out_date=${formatDate(checkOut)}&adults=2&currency=USD&api_key=${serpApiKey}`
          );
          if (hotelResponse.ok) {
            const hotelData = await hotelResponse.json();
            const hotels = hotelData.properties?.slice(0, 3).map((h: any) => 
              `${h.name} - ${h.rate_per_night?.lowest || h.total_rate?.lowest || 'Price TBD'}/night, Rating: ${h.overall_rating || 'N/A'}`
            ).join("; ");
            if (hotels) {
              enrichmentData.push(`AVAILABLE HOTELS: ${hotels}`);
            }
          }
        } catch (e) { /* ignore hotel errors */ }
        
        // Fetch events
        try {
          const eventsResponse = await fetch(
            `https://serpapi.com/search.json?engine=google_events&q=events+in+${encodeURIComponent(foundDestination)}&api_key=${serpApiKey}`
          );
          if (eventsResponse.ok) {
            const eventsData = await eventsResponse.json();
            const events = eventsData.events_results?.slice(0, 3).map((e: any) => 
              `${e.title}${e.date?.when ? ` (${e.date.when})` : ''}`
            ).join("; ");
            if (events) {
              enrichmentData.push(`UPCOMING EVENTS: ${events}`);
            }
          }
        } catch (e) { /* ignore events errors */ }
      }
      
      if (enrichmentData.length > 0) {
        return `\n\n[LIVE DESTINATION DATA FOR ${foundDestination.toUpperCase()}]\n${enrichmentData.join("\n")}\n[Use this real-time data to provide helpful, specific information to the client about ${foundDestination}. Mention specific hotels with prices, current weather, or events when relevant.]`;
      }
    } catch (e) {
      console.error("Error fetching destination enrichment:", e);
    }
    return null;
  }

  // Send message and get AI response
  app.post("/api/survey/sessions/:sessionId/messages", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message required" });
      }
      
      const session = await storage.getSurveySession(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      
      // Save user message
      await storage.addSurveyMessage({
        sessionId,
        role: "user",
        content: message
      });
      
      // Check for destination mentions and fetch live data
      const destinationEnrichment = await fetchDestinationEnrichment(message);
      
      // Get conversation history
      const messages = await storage.getSurveyMessages(sessionId);
      const chatMessages = messages.map(m => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content
      }));
      
      // If we have destination data, inject it into the context
      if (destinationEnrichment) {
        chatMessages.push({
          role: "system",
          content: destinationEnrichment
        });
      }
      
      // Generate AI response
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: chatMessages,
        max_tokens: 300
      });
      
      const reply = completion.choices[0]?.message?.content || "I'd love to hear more about your travel dreams!";
      
      // Save assistant response
      await storage.addSurveyMessage({
        sessionId,
        role: "assistant",
        content: reply
      });
      
      // Check if conversation seems complete (mentioned email or wrapped up)
      const isComplete = reply.toLowerCase().includes("reach out") || 
                         reply.toLowerCase().includes("specialist will") ||
                         reply.toLowerCase().includes("thank you for chatting");
      
      res.json({ message: reply, isComplete });
    } catch (error) {
      console.error("Failed to process message:", error);
      res.status(500).json({ error: "Failed to process message" });
    }
  });

  // Complete survey session with lead info
  app.post("/api/survey/sessions/:sessionId/complete", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { name, email, travelStyle, budgetRange, groupSize, preferredDestinations, travelTimeline } = req.body;
      
      const session = await storage.getSurveySession(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      
      // Get all messages for summary
      const messages = await storage.getSurveyMessages(sessionId);
      const conversationText = messages
        .filter(m => m.role !== "system")
        .map(m => `${m.role}: ${m.content}`)
        .join("\n");
      
      // Generate summary using AI
      const summaryCompletion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "Summarize this travel consultation conversation into a brief profile for the sales team. Include: travel style, budget, group info, destinations, timeline, and any special notes. Keep it concise and actionable." },
          { role: "user", content: conversationText }
        ],
        max_tokens: 300
      });
      
      const summary = summaryCompletion.choices[0]?.message?.content || "Conversation summary unavailable";
      
      // Update session with extracted data
      await storage.updateSurveySession(sessionId, {
        status: "completed",
        leadName: name,
        leadEmail: email,
        travelStyle,
        budgetRange,
        groupSize,
        preferredDestinations,
        travelTimeline,
        summary,
        completedAt: new Date()
      });
      
      res.json({ success: true, message: "Survey completed successfully" });
    } catch (error) {
      console.error("Failed to complete survey:", error);
      res.status(500).json({ error: "Failed to complete survey" });
    }
  });

  // Get survey session (admin only)
  app.get("/api/survey/sessions/:sessionId", requireAdmin, async (req, res) => {
    try {
      const session = await storage.getSurveySession(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      const messages = await storage.getSurveyMessages(req.params.sessionId);
      res.json({ session, messages: messages.filter(m => m.role !== "system") });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  // ============ BLOG ROUTES ============
  
  // Public: Get published blog posts
  app.get("/api/blog/posts", async (req, res) => {
    try {
      const posts = await storage.getBlogPosts("published");
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog posts" });
    }
  });

  // Public: Get single blog post by slug
  app.get("/api/blog/posts/slug/:slug", async (req, res) => {
    try {
      const post = await storage.getBlogPostBySlug(req.params.slug);
      if (!post || post.status !== "published") {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog post" });
    }
  });

  // Admin: Get all blog posts (including drafts)
  app.get("/api/admin/blog/posts", requireAdmin, async (req, res) => {
    try {
      const posts = await storage.getBlogPosts();
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog posts" });
    }
  });

  // Admin: Get single blog post by ID
  app.get("/api/admin/blog/posts/:id", requireAdmin, async (req, res) => {
    try {
      const post = await storage.getBlogPostById(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog post" });
    }
  });

  // Admin: Create blog post
  app.post("/api/admin/blog/posts", requireAdmin, async (req, res) => {
    try {
      const postData = insertBlogPostSchema.parse(req.body);
      const post = await storage.createBlogPost(postData);
      
      // If creating with published status, set publishedAt
      if (postData.status === "published") {
        const updated = await storage.updateBlogPost(post.id, { publishedAt: new Date() });
        return res.status(201).json(updated);
      }
      
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid post data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create blog post" });
    }
  });

  // Admin: Update blog post
  app.patch("/api/admin/blog/posts/:id", requireAdmin, async (req, res) => {
    try {
      const post = await storage.getBlogPostById(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      const updateData = { ...req.body };
      if (updateData.status === "published" && !post.publishedAt) {
        updateData.publishedAt = new Date();
      }
      
      const updated = await storage.updateBlogPost(req.params.id, updateData);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update blog post" });
    }
  });

  // Admin: Delete blog post
  app.delete("/api/admin/blog/posts/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteBlogPost(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete blog post" });
    }
  });

  // ============ ADMIN STATS ============

  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    try {
      const [bookings, clients, trips, posts, leads] = await Promise.all([
        storage.getBookings(),
        storage.getClients(),
        storage.getAllTrips(),
        storage.getBlogPosts(),
        storage.getB2bLeads({}),
      ]);

      const paidBookings = bookings.filter(b => b.paymentStatus === "paid");
      const totalRevenue = paidBookings.reduce((sum, b) => sum + b.totalPrice, 0);
      const publishedPosts = posts.filter(p => p.status === "published");
      const activeTrips = trips.filter(t => t.status === "confirmed" || t.status === "planning");

      res.json({
        bookings: { total: bookings.length, paid: paidBookings.length },
        revenue: { total: totalRevenue },
        clients: { total: clients.length, leads: clients.filter(c => c.status === "lead").length },
        trips: { total: trips.length, active: activeTrips.length },
        blog: { total: posts.length, published: publishedPosts.length },
        leads: { total: (leads as any[]).length },
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // ============ CLIENT ROUTES ============
  
  // Admin: Get all clients
  app.get("/api/admin/clients", requireAdmin, async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  // Admin: Get single client
  app.get("/api/admin/clients/:id", requireAdmin, async (req, res) => {
    try {
      const client = await storage.getClientById(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch client" });
    }
  });

  // Admin: Create client
  app.post("/api/admin/clients", requireAdmin, async (req, res) => {
    try {
      const clientData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(clientData);
      res.status(201).json(client);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid client data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create client" });
    }
  });

  // Admin: Update client
  app.patch("/api/admin/clients/:id", requireAdmin, async (req, res) => {
    try {
      const client = await storage.updateClient(req.params.id, req.body);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: "Failed to update client" });
    }
  });

  // Admin: Delete client
  app.delete("/api/admin/clients/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteClient(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete client" });
    }
  });

  // ============ TRIP PLANNING ROUTES ============
  
  // Admin: Get all trips (with optional enrichment for calendar view)
  app.get("/api/admin/trips", requireAdmin, async (req, res) => {
    try {
      const trips = await storage.getAllTrips();
      
      // If enriched query param is set, include days, activities, and client info
      if (req.query.enriched === "true") {
        const enrichedTrips = await Promise.all(
          trips.map(async (trip) => {
            const days = await storage.getTripDays(trip.id);
            const daysWithActivities = await Promise.all(
              days.map(async (day) => {
                const activities = await storage.getTripActivities(day.id);
                return { ...day, activities };
              })
            );
            // Get client info if clientId exists
            let client = undefined;
            if (trip.clientId) {
              client = await storage.getClientById(trip.clientId);
            }
            return { ...trip, days: daysWithActivities, client };
          })
        );
        return res.json(enrichedTrips);
      }
      
      res.json(trips);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trips" });
    }
  });

  // Admin: Get trips for a client
  app.get("/api/admin/clients/:clientId/trips", requireAdmin, async (req, res) => {
    try {
      const trips = await storage.getClientTrips(req.params.clientId);
      res.json(trips);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trips" });
    }
  });

  // Admin: Get single trip with days and activities
  app.get("/api/admin/trips/:id", requireAdmin, async (req, res) => {
    try {
      const trip = await storage.getTripById(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      const days = await storage.getTripDays(req.params.id);
      const daysWithActivities = await Promise.all(
        days.map(async (day) => {
          const activities = await storage.getTripActivities(day.id);
          return { ...day, activities };
        })
      );
      res.json({ ...trip, days: daysWithActivities });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trip" });
    }
  });

  // Admin: Create trip
  app.post("/api/admin/trips", requireAdmin, async (req, res) => {
    try {
      const tripData = insertClientTripSchema.parse({
        ...req.body,
        startDate: req.body.startDate ? new Date(req.body.startDate) : null,
        endDate: req.body.endDate ? new Date(req.body.endDate) : null,
      });
      const trip = await storage.createClientTrip(tripData);
      res.status(201).json(trip);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid trip data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create trip" });
    }
  });

  // Admin: Update trip
  app.patch("/api/admin/trips/:id", requireAdmin, async (req, res) => {
    try {
      const updateData = {
        ...req.body,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
      };
      const trip = await storage.updateTrip(req.params.id, updateData);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      res.json(trip);
    } catch (error) {
      res.status(500).json({ error: "Failed to update trip" });
    }
  });

  // Admin: Delete trip
  app.delete("/api/admin/trips/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteTrip(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete trip" });
    }
  });

  // ============ TRIP DAY ROUTES ============
  
  // Admin: Add day to trip
  app.post("/api/admin/trips/:tripId/days", requireAdmin, async (req, res) => {
    try {
      const dayData = insertTripDaySchema.parse({
        ...req.body,
        tripId: req.params.tripId,
        date: req.body.date ? new Date(req.body.date) : null,
      });
      const day = await storage.createTripDay(dayData);
      res.status(201).json(day);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid day data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create trip day" });
    }
  });

  // Admin: Update day
  app.patch("/api/admin/days/:id", requireAdmin, async (req, res) => {
    try {
      const day = await storage.updateTripDay(req.params.id, req.body);
      if (!day) {
        return res.status(404).json({ error: "Day not found" });
      }
      res.json(day);
    } catch (error) {
      res.status(500).json({ error: "Failed to update day" });
    }
  });

  // Admin: Delete day
  app.delete("/api/admin/days/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteTripDay(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete day" });
    }
  });

  // ============ TRIP ACTIVITY ROUTES ============
  
  // Admin: Add activity to day
  app.post("/api/admin/days/:dayId/activities", requireAdmin, async (req, res) => {
    try {
      const activityData = insertTripActivitySchema.parse({
        ...req.body,
        dayId: req.params.dayId,
      });
      const activity = await storage.createTripActivity(activityData);
      res.status(201).json(activity);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid activity data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create activity" });
    }
  });

  // Admin: Update activity
  app.patch("/api/admin/activities/:id", requireAdmin, async (req, res) => {
    try {
      const activity = await storage.updateTripActivity(req.params.id, req.body);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to update activity" });
    }
  });

  // Admin: Delete activity
  app.delete("/api/admin/activities/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteTripActivity(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete activity" });
    }
  });

  // ============ DESTINATION VIDEO ROUTES ============
  
  // Public: Get destination video for personalized backdrop
  app.get("/api/destination-videos/:destination", async (req, res) => {
    try {
      const video = await storage.getDestinationVideo(req.params.destination);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch video" });
    }
  });

  // Admin: Get all destination videos
  app.get("/api/admin/destination-videos", requireAdmin, async (req, res) => {
    try {
      const videos = await storage.getDestinationVideos();
      res.json(videos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch videos" });
    }
  });

  // Admin: Upsert destination video
  app.post("/api/admin/destination-videos", requireAdmin, async (req, res) => {
    try {
      const videoData = insertDestinationVideoSchema.parse(req.body);
      const video = await storage.upsertDestinationVideo(videoData);
      res.status(201).json(video);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid video data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to save video" });
    }
  });

  // ============ CLIENT PORTAL ROUTES ============
  
  // Public: Get trip details with days, activities, and destination video
  app.get("/api/portal/trips/:tripId", async (req, res) => {
    try {
      const trip = await storage.getTripById(req.params.tripId);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      const days = await storage.getTripDays(trip.id);
      const daysWithActivities = await Promise.all(
        days.map(async (day) => {
          const activities = await storage.getTripActivities(day.id);
          return { ...day, activities };
        })
      );
      
      const client = await storage.getClientById(trip.clientId);
      const destinationVideo = await storage.getDestinationVideo(trip.destination);
      
      res.json({
        ...trip,
        days: daysWithActivities,
        client: client ? { name: client.name } : null,
        destinationVideo
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trip" });
    }
  });

  // ============ SERPAPI DESTINATION ENRICHMENT ROUTES ============
  
  // Public: Search destinations via SerpAPI
  app.get("/api/search/destinations/:query", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const query = encodeURIComponent(req.params.query + " travel destination");
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google&q=${query}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const results = data.organic_results?.slice(0, 5).map((r: any) => ({
        title: r.title,
        link: r.link,
        snippet: r.snippet,
      })) || [];
      
      res.json({ query: req.params.query, results });
    } catch (error) {
      res.status(500).json({ error: "Failed to search destinations" });
    }
  });

  // Public: Get hotel listings via SerpAPI Google Hotels
  app.get("/api/search/hotels/:destination", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      // Google Hotels requires check-in/out dates - default to 2 weeks from now for 3 nights
      const checkIn = new Date();
      checkIn.setDate(checkIn.getDate() + 14);
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + 3);
      
      const formatDate = (d: Date) => d.toISOString().split('T')[0];
      
      const destination = encodeURIComponent(req.params.destination);
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google_hotels&q=${destination}&check_in_date=${formatDate(checkIn)}&check_out_date=${formatDate(checkOut)}&adults=2&currency=USD&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const hotels = data.properties?.slice(0, 8).map((h: any) => ({
        name: h.name,
        description: h.description,
        price: h.rate_per_night?.lowest || h.total_rate?.lowest,
        rating: h.overall_rating,
        reviews: h.reviews,
        amenities: h.amenities?.slice(0, 5),
        images: h.images?.slice(0, 2),
        link: h.link,
        type: h.type,
      })) || [];
      
      res.json({ destination: req.params.destination, hotels, checkIn: formatDate(checkIn), checkOut: formatDate(checkOut) });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch hotels" });
    }
  });

  // Public: Get destination images via SerpAPI
  app.get("/api/search/images/:destination", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const destination = encodeURIComponent(req.params.destination + " travel beautiful");
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google_images&q=${destination}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const images = data.images_results?.slice(0, 12).map((img: any) => ({
        title: img.title,
        thumbnail: img.thumbnail,
        original: img.original,
        source: img.source,
      })) || [];
      
      res.json({ destination: req.params.destination, images });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch images" });
    }
  });

  // Public: Get events at destination via SerpAPI
  app.get("/api/search/events/:destination", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const destination = encodeURIComponent(req.params.destination + " events");
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google_events&q=${destination}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const events = data.events_results?.slice(0, 10).map((e: any) => ({
        title: e.title,
        date: e.date?.when,
        address: e.address?.join(", "),
        description: e.description,
        link: e.link,
        thumbnail: e.thumbnail,
        venue: e.venue?.name,
      })) || [];
      
      res.json({ destination: req.params.destination, events });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  // Public: Get TripAdvisor results via SerpAPI
  app.get("/api/search/tripadvisor/:query", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const query = encodeURIComponent(req.params.query);
      const response = await fetch(
        `https://serpapi.com/search.json?engine=tripadvisor&q=${query}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      res.json({ 
        query: req.params.query, 
        results: data.data?.slice(0, 10) || [],
        source: "tripadvisor"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch TripAdvisor results" });
    }
  });

  // Public: Get Yelp results via SerpAPI  
  app.get("/api/search/yelp/:query", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const query = encodeURIComponent(req.params.query);
      const location = req.query.location ? encodeURIComponent(req.query.location as string) : "";
      const url = location 
        ? `https://serpapi.com/search.json?engine=yelp&find_desc=${query}&find_loc=${location}&api_key=${serpApiKey}`
        : `https://serpapi.com/search.json?engine=yelp&find_desc=${query}&api_key=${serpApiKey}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const businesses = data.organic_results?.slice(0, 10).map((b: any) => ({
        name: b.title,
        rating: b.rating,
        reviewCount: b.reviews,
        address: b.address,
        phone: b.phone,
        categories: b.categories,
        thumbnail: b.thumbnail,
        link: b.link,
      })) || [];
      
      res.json({ query: req.params.query, businesses, source: "yelp" });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Yelp results" });
    }
  });

  // Public: Get Google Travel Explore results via SerpAPI
  app.get("/api/search/travel-explore/:destination", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const destination = encodeURIComponent(req.params.destination);
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google_travel_explore&q=${destination}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      res.json({ 
        destination: req.params.destination, 
        destinations: data.explore_destinations || [],
        flights: data.flights_results || [],
        source: "google_travel_explore"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch travel explore results" });
    }
  });

  // Public: Get Google Maps results via SerpAPI
  app.get("/api/search/maps/:query", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const query = encodeURIComponent(req.params.query);
      const ll = req.query.ll as string || "";
      const url = ll 
        ? `https://serpapi.com/search.json?engine=google_maps&q=${query}&ll=${ll}&api_key=${serpApiKey}`
        : `https://serpapi.com/search.json?engine=google_maps&q=${query}&api_key=${serpApiKey}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const places = data.local_results?.slice(0, 10).map((p: any) => ({
        name: p.title,
        rating: p.rating,
        reviewCount: p.reviews,
        address: p.address,
        phone: p.phone,
        type: p.type,
        thumbnail: p.thumbnail,
        gpsCoordinates: p.gps_coordinates,
        hours: p.hours,
        link: p.link,
      })) || [];
      
      res.json({ query: req.params.query, places, source: "google_maps" });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Google Maps results" });
    }
  });

  // Public: Get Google Maps Autocomplete suggestions via SerpAPI
  app.get("/api/search/maps-autocomplete/:query", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const query = encodeURIComponent(req.params.query);
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google_maps_autocomplete&q=${query}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      res.json({ 
        query: req.params.query, 
        suggestions: data.predictions || [],
        source: "google_maps_autocomplete"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch autocomplete suggestions" });
    }
  });

  // Public: Get Google Forums results via SerpAPI
  app.get("/api/search/forums/:query", async (req, res) => {
    try {
      const serpApiKey = process.env.SERPAPI_KEY;
      if (!serpApiKey) {
        return res.status(503).json({ error: "SerpAPI not configured" });
      }

      const query = encodeURIComponent(req.params.query);
      const response = await fetch(
        `https://serpapi.com/search.json?engine=google_forums&q=${query}&api_key=${serpApiKey}`
      );
      
      if (!response.ok) {
        throw new Error("SerpAPI request failed");
      }
      
      const data = await response.json();
      const forums = data.organic_results?.slice(0, 10).map((f: any) => ({
        title: f.title,
        link: f.link,
        source: f.source,
        snippet: f.snippet,
        date: f.date,
      })) || [];
      
      res.json({ query: req.params.query, forums, source: "google_forums" });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch forum results" });
    }
  });

  // Admin: Scrape Instagram via Apify (using official apify~instagram-scraper actor)
  app.post("/api/admin/instagram/scrape", requireAdmin, async (req, res) => {
    try {
      const apifyToken = process.env.APIFY_TOKEN;
      if (!apifyToken) {
        return res.status(503).json({ error: "Apify not configured. Please add APIFY_TOKEN secret." });
      }

      const { directUrls, resultsType, resultsLimit, search, searchType, searchLimit } = req.body;
      
      // Build request body based on input
      const requestBody: any = {};
      
      if (directUrls && directUrls.length > 0) {
        requestBody.directUrls = directUrls;
      }
      if (search) {
        requestBody.search = search;
        requestBody.searchType = searchType || "hashtag";
        requestBody.searchLimit = searchLimit || 10;
      }
      
      requestBody.resultsType = resultsType || "posts";
      requestBody.resultsLimit = resultsLimit || 12;

      // Use the official Apify Instagram Scraper actor with token as query param
      const url = `https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items?token=${apifyToken}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Apify request failed: ${error}`);
      }

      const data = await response.json();
      res.json({ success: true, posts: data, source: "instagram_apify" });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to scrape Instagram" });
    }
  });

  // ============ VIATOR API ROUTES ============
  
  const VIATOR_API_BASE = "https://api.viator.com/partner";
  
  // Helper function for Viator API calls
  async function viatorFetch(endpoint: string, options: RequestInit = {}) {
    const viatorApiKey = process.env.VIATOR_API_KEY;
    if (!viatorApiKey) {
      throw new Error("Viator API not configured");
    }
    
    const response = await fetch(`${VIATOR_API_BASE}${endpoint}`, {
      ...options,
      headers: {
        "Accept": "application/json;version=2.0",
        "Accept-Language": "en-US",
        "exp-api-key": viatorApiKey,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Viator API error: ${response.status} - ${error}`);
    }
    
    return response.json();
  }

  // Public: Search Viator products by destination
  app.get("/api/viator/products/search", async (req, res) => {
    try {
      const { destination, startDate, endDate, currency = "USD" } = req.query;
      
      if (!destination) {
        return res.status(400).json({ error: "Destination is required" });
      }
      
      const searchBody: any = {
        filtering: {
          destination: destination as string,
        },
        sorting: {
          sort: "TRAVELER_RATING",
          order: "DESCENDING"
        },
        pagination: {
          start: 1,
          count: 20
        },
        currency: currency as string
      };
      
      if (startDate) {
        searchBody.filtering.startDate = startDate;
      }
      if (endDate) {
        searchBody.filtering.endDate = endDate;
      }
      
      const data = await viatorFetch("/products/search", {
        method: "POST",
        body: JSON.stringify(searchBody),
      });
      
      res.json({
        products: data.products || [],
        totalCount: data.totalCount || 0,
        source: "viator"
      });
    } catch (error: any) {
      if (error.message === "Viator API not configured") {
        return res.status(503).json({ error: "Viator API not configured. Please add VIATOR_API_KEY secret." });
      }
      res.status(500).json({ error: error.message || "Failed to search Viator products" });
    }
  });

  // Public: Get Viator destinations list
  app.get("/api/viator/destinations", async (req, res) => {
    try {
      const data = await viatorFetch("/destinations", { method: "GET" });
      
      res.json({
        destinations: data.destinations || data || [],
        source: "viator"
      });
    } catch (error: any) {
      if (error.message === "Viator API not configured") {
        return res.status(503).json({ error: "Viator API not configured. Please add VIATOR_API_KEY secret." });
      }
      res.status(500).json({ error: error.message || "Failed to fetch Viator destinations" });
    }
  });

  // Public: Get Viator product details
  app.get("/api/viator/products/:productCode", async (req, res) => {
    try {
      const { productCode } = req.params;
      
      const data = await viatorFetch(`/products/${productCode}`, { method: "GET" });
      
      res.json({
        product: data,
        source: "viator"
      });
    } catch (error: any) {
      if (error.message === "Viator API not configured") {
        return res.status(503).json({ error: "Viator API not configured. Please add VIATOR_API_KEY secret." });
      }
      res.status(500).json({ error: error.message || "Failed to fetch Viator product" });
    }
  });

  // Public: Search Viator attractions
  app.get("/api/viator/attractions/search", async (req, res) => {
    try {
      const { destination, searchTerm } = req.query;
      
      if (!destination) {
        return res.status(400).json({ error: "Destination is required" });
      }
      
      const searchBody: any = {
        destId: destination as string,
        searchTerm: searchTerm as string || "",
        pagination: {
          start: 1,
          count: 20
        }
      };
      
      const data = await viatorFetch("/attractions/search", {
        method: "POST",
        body: JSON.stringify(searchBody),
      });
      
      res.json({
        attractions: data.attractions || [],
        totalCount: data.totalCount || 0,
        source: "viator"
      });
    } catch (error: any) {
      if (error.message === "Viator API not configured") {
        return res.status(503).json({ error: "Viator API not configured. Please add VIATOR_API_KEY secret." });
      }
      res.status(500).json({ error: error.message || "Failed to search Viator attractions" });
    }
  });

  // Public: Get Viator attraction details with products
  app.get("/api/viator/attractions/:attractionId", async (req, res) => {
    try {
      const { attractionId } = req.params;
      
      const data = await viatorFetch(`/attractions/${attractionId}`, { method: "GET" });
      
      res.json({
        attraction: data,
        source: "viator"
      });
    } catch (error: any) {
      if (error.message === "Viator API not configured") {
        return res.status(503).json({ error: "Viator API not configured. Please add VIATOR_API_KEY secret." });
      }
      res.status(500).json({ error: error.message || "Failed to fetch Viator attraction" });
    }
  });

  // Public: Check availability for a Viator product
  app.post("/api/viator/availability/check", async (req, res) => {
    try {
      const { productCode, travelDate, currency = "USD" } = req.body;
      
      if (!productCode || !travelDate) {
        return res.status(400).json({ error: "productCode and travelDate are required" });
      }
      
      const data = await viatorFetch("/availability/schedules", {
        method: "POST",
        body: JSON.stringify({
          productCode,
          travelDate,
          currency
        }),
      });
      
      res.json({
        availability: data.bookableItems || [],
        productCode,
        travelDate,
        source: "viator"
      });
    } catch (error: any) {
      if (error.message === "Viator API not configured") {
        return res.status(503).json({ error: "Viator API not configured. Please add VIATOR_API_KEY secret." });
      }
      res.status(500).json({ error: error.message || "Failed to check Viator availability" });
    }
  });

  // Admin: Generate affiliate link for a Viator product (for invoices)
  app.get("/api/viator/affiliate-link/:productCode", async (req, res) => {
    try {
      const { productCode } = req.params;
      const { campaign } = req.query;
      
      // Viator affiliate links follow this pattern
      const affiliateLink = `https://www.viator.com/tours/${productCode}${campaign ? `?campaign=${campaign}` : ''}`;
      
      res.json({
        productCode,
        affiliateLink,
        embedCode: `<a href="${affiliateLink}" target="_blank" rel="noopener noreferrer">Book on Viator</a>`,
        source: "viator"
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate affiliate link" });
    }
  });

  // ============ WEATHER API ROUTES ============
  
  // Helper to convert WMO weather code to description
  function getWeatherCondition(code: number): string {
    const conditions: Record<number, string> = {
      0: "Clear skies",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Foggy",
      48: "Foggy with frost",
      51: "Light drizzle",
      53: "Moderate drizzle",
      55: "Dense drizzle",
      61: "Slight rain",
      63: "Moderate rain",
      65: "Heavy rain",
      71: "Slight snow",
      73: "Moderate snow",
      75: "Heavy snow",
      77: "Snow grains",
      80: "Slight rain showers",
      81: "Moderate rain showers",
      82: "Violent rain showers",
      85: "Slight snow showers",
      86: "Heavy snow showers",
      95: "Thunderstorm",
      96: "Thunderstorm with hail",
      99: "Thunderstorm with heavy hail",
    };
    return conditions[code] || "Pleasant weather";
  }

  // Public: Get weather for ANY destination worldwide (uses Open-Meteo - free, no API key)
  app.get("/api/weather/:destination", async (req, res) => {
    try {
      const destination = req.params.destination;
      
      // Step 1: Geocode the destination to get coordinates
      const geocodeResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`
      );
      
      if (!geocodeResponse.ok) {
        throw new Error("Geocoding failed");
      }
      
      const geocodeData = await geocodeResponse.json();
      const location = geocodeData.results?.[0];
      
      if (!location) {
        return res.status(404).json({ 
          error: "Destination not found", 
          message: `Could not find location: ${destination}. Try a more specific city name.`
        });
      }
      
      const { latitude, longitude, name, country, admin1 } = location;
      
      // Step 2: Get weather data from Open-Meteo
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`
      );
      
      if (!weatherResponse.ok) {
        throw new Error("Weather API failed");
      }
      
      const weatherData = await weatherResponse.json();
      const current = weatherData.current;
      
      res.json({
        destination: name,
        location: `${name}${admin1 ? `, ${admin1}` : ''}${country ? `, ${country}` : ''}`,
        coordinates: { lat: latitude, lon: longitude },
        current: {
          temperature: Math.round(current.temperature_2m),
          conditions: getWeatherCondition(current.weather_code),
          humidity: current.relative_humidity_2m,
          windSpeed: Math.round(current.wind_speed_10m),
        },
        forecast: [],
        source: "Open-Meteo"
      });
    } catch (error) {
      console.error("Weather API error:", error);
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // ============ CLIENT LOCATION DETECTION ============

  // Returns approximate location from request IP — used by WeatherWidget as geolocation fallback
  app.get("/api/my-location", async (req, res) => {
    try {
      const forwarded = req.headers["x-forwarded-for"];
      const rawIp = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]?.trim();
      const ip = rawIp || req.socket.remoteAddress || "";
      // Strip IPv6 loopback prefix so ipapi works on local dev
      const cleanIp = ip.replace(/^::ffff:/, "");
      // For localhost/private IPs, return a sensible default
      const isLocal = !cleanIp || cleanIp === "127.0.0.1" || cleanIp.startsWith("10.") || cleanIp.startsWith("192.168.") || cleanIp.startsWith("172.");
      if (isLocal) {
        return res.json({ city: null, country: null, latitude: null, longitude: null, source: "local" });
      }
      const geoRes = await fetch(`https://ipapi.co/${cleanIp}/json/`);
      const data = await geoRes.json();
      res.json({
        city: data.city ?? null,
        country: data.country_code ?? null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        timezone: data.timezone ?? null,
        source: "ipapi",
      });
    } catch (err) {
      res.json({ city: null, country: null, latitude: null, longitude: null, source: "error" });
    }
  });

  // ============ AFFILIATE PROGRAM ROUTES ============
  
  // Admin: Get all affiliate programs
  app.get("/api/admin/affiliates", requireAdmin, async (req, res) => {
    try {
      const programs = await storage.getAffiliatePrograms();
      res.json(programs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch affiliate programs" });
    }
  });

  // Admin: Get affiliate program by ID
  app.get("/api/admin/affiliates/:id", requireAdmin, async (req, res) => {
    try {
      const program = await storage.getAffiliateProgramById(req.params.id);
      if (!program) {
        return res.status(404).json({ error: "Affiliate program not found" });
      }
      res.json(program);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch affiliate program" });
    }
  });

  // Admin: Create affiliate program
  app.post("/api/admin/affiliates", requireAdmin, async (req, res) => {
    try {
      const programData = insertAffiliateProgramSchema.parse(req.body);
      const program = await storage.createAffiliateProgram(programData);
      res.status(201).json(program);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid program data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create affiliate program" });
    }
  });

  // Admin: Update affiliate program
  app.patch("/api/admin/affiliates/:id", requireAdmin, async (req, res) => {
    try {
      const program = await storage.updateAffiliateProgram(req.params.id, req.body);
      if (!program) {
        return res.status(404).json({ error: "Affiliate program not found" });
      }
      res.json(program);
    } catch (error) {
      res.status(500).json({ error: "Failed to update affiliate program" });
    }
  });

  // Admin: Delete affiliate program
  app.delete("/api/admin/affiliates/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteAffiliateProgram(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete affiliate program" });
    }
  });

  // Admin: Seed affiliate programs from CSV data
  app.post("/api/admin/affiliates/seed", requireAdmin, async (req, res) => {
    try {
      const csvData = [
        { programName: "Expedia Group", website: "https://www.expediagroup.com", status: "approved", notes: "Global travel deals", hasApiIntegration: true, apiNotes: "Base URL: https://api.ean.com | Auth: OAuth 2.0", apiBaseUrl: "https://api.ean.com", apiAuthType: "oauth2", apiKeyName: "EXPEDIA_CLIENT_ID" },
        { programName: "Viator", website: "https://www.viator.com", status: "approved", notes: "Tours and activities", hasApiIntegration: true, apiNotes: "Base URL: https://viatorapi.viator.com | Auth: API Key | Header: X-API-Key", apiBaseUrl: "https://viatorapi.viator.com", apiAuthType: "api_key", apiKeyName: "VIATOR_API_KEY" },
        { programName: "Booking.com", website: "https://www.booking.com/affiliate-program/", status: "declined", declineReason: "New agency with low traffic", notes: "Requires established traffic and booking history. Reapply in 3-6 months.", hasApiIntegration: false },
        { programName: "Rent-A-Car Affiliate", website: "https://www.rentalcars.com/affiliate-program/", status: "declined", declineReason: "Insufficient booking history", notes: "Program expects proven conversions.", hasApiIntegration: false },
        { programName: "TripAdvisor", website: "https://www.tripadvisor.com/affiliate-program", status: "not_applied", notes: "Great for tours and activities. Easy approval for new affiliates.", hasApiIntegration: false },
        { programName: "Travelpayouts", website: "https://www.travelpayouts.com", status: "not_applied", notes: "Aggregator for flights, hotels, and car rentals. Beginner-friendly.", hasApiIntegration: false },
        { programName: "CJ Affiliate", website: "https://www.cj.com", status: "not_applied", notes: "Network with multiple travel brands. Good for scaling.", hasApiIntegration: false },
        { programName: "ShareASale", website: "https://www.shareasale.com", status: "not_applied", notes: "Offers travel-related merchants and experiences.", hasApiIntegration: false },
        { programName: "Weather API (NOAA)", website: "https://api.weather.gov", status: "approved", notes: "NOAA/NWS alerts & forecasts", hasApiIntegration: true, apiNotes: "Base URL: https://api.weather.gov | Auth: None | Required Header: User-Agent", apiBaseUrl: "https://api.weather.gov", apiAuthType: "none", isActive: true },
        { programName: "SerpAPI Google Search", website: "https://serpapi.com", status: "approved", notes: "Google Search API for destinations", hasApiIntegration: true, apiNotes: "Base URL: https://serpapi.com/search.json | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI TripAdvisor", website: "https://serpapi.com", status: "approved", notes: "Scrape results from Tripadvisor search engine via SerpAPI", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=tripadvisor | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Yelp", website: "https://serpapi.com", status: "approved", notes: "Scrape results from Yelp search page via SerpAPI", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=yelp | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Hotels", website: "https://serpapi.com", status: "approved", notes: "Scrape hotel results from Google Hotels via SerpAPI", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_hotels | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Maps", website: "https://serpapi.com", status: "approved", notes: "Scrape Google Maps data via SerpAPI", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_maps | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Images", website: "https://serpapi.com", status: "approved", notes: "Scrape results from Google Images via SerpAPI", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_images | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Events", website: "https://serpapi.com", status: "approved", notes: "Scrape event results from Google Events via SerpAPI", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_events | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI OpenTable Reviews", website: "https://serpapi.com", status: "approved", notes: "Scrape reviews from OpenTable restaurant pages", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=open_table_reviews | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Travel Explore", website: "https://serpapi.com", status: "approved", notes: "Scrape travel destinations and flights from Google Travel Explore", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_travel_explore | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Maps Autocomplete", website: "https://serpapi.com", status: "approved", notes: "Get keyword suggestions from Google Maps", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_maps_autocomplete | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "SerpAPI Google Forums", website: "https://serpapi.com", status: "approved", notes: "Scrape forum results from Google Search Forums tab", hasApiIntegration: true, apiNotes: "Endpoint: /search?engine=google_forums | Auth: API Key", apiBaseUrl: "https://serpapi.com", apiAuthType: "api_key", apiKeyName: "SERPAPI_KEY" },
        { programName: "Apify Instagram Scraper Task 1", website: "https://console.apify.com", status: "configured", notes: "Task for scraping Instagram profiles/posts", hasApiIntegration: true, apiNotes: "Task ID: gdr3OssRoI8BqjKhU | POST /v2/actor-tasks/{id}/run-sync-get-dataset-items | Auth: Bearer APIFY_TOKEN", apiBaseUrl: "https://api.apify.com", apiAuthType: "bearer", apiKeyName: "APIFY_TOKEN" },
        { programName: "Apify Instagram Scraper Task 2", website: "https://console.apify.com", status: "configured", notes: "Task for scraping Instagram hashtags or multiple profiles", hasApiIntegration: true, apiNotes: "Task ID: zf2PT4E1ZTKfkkHaY | POST /v2/actor-tasks/{id}/run-sync-get-dataset-items | Auth: Bearer APIFY_TOKEN", apiBaseUrl: "https://api.apify.com", apiAuthType: "bearer", apiKeyName: "APIFY_TOKEN" },
        { programName: "Viator Products Search", website: "https://www.viator.com", status: "approved", notes: "Search for tours and activities by destination", hasApiIntegration: true, apiNotes: "POST /products/search | Auth: exp-api-key header", apiBaseUrl: "https://api.viator.com/partner", apiAuthType: "api_key", apiKeyName: "VIATOR_API_KEY" },
        { programName: "Viator Destinations", website: "https://www.viator.com", status: "approved", notes: "Get list of all Viator destinations", hasApiIntegration: true, apiNotes: "GET /destinations | Auth: exp-api-key header", apiBaseUrl: "https://api.viator.com/partner", apiAuthType: "api_key", apiKeyName: "VIATOR_API_KEY" },
        { programName: "Viator Attractions", website: "https://www.viator.com", status: "approved", notes: "Search attractions with bookable products", hasApiIntegration: true, apiNotes: "POST /attractions/search | Auth: exp-api-key header", apiBaseUrl: "https://api.viator.com/partner", apiAuthType: "api_key", apiKeyName: "VIATOR_API_KEY" },
        { programName: "Viator Availability", website: "https://www.viator.com", status: "approved", notes: "Check real-time availability for products", hasApiIntegration: true, apiNotes: "POST /availability/schedules | Auth: exp-api-key header", apiBaseUrl: "https://api.viator.com/partner", apiAuthType: "api_key", apiKeyName: "VIATOR_API_KEY" },
        { programName: "Viator Affiliate Links", website: "https://www.viator.com", status: "approved", notes: "Generate affiliate links for commission on bookings", hasApiIntegration: true, apiNotes: "Format: https://www.viator.com/tours/{productCode} | Earn commission on referrals", apiBaseUrl: "https://www.viator.com", apiAuthType: "affiliate", apiKeyName: "VIATOR_API_KEY" },
        { programName: "Apify Instagram Actor", website: "https://console.apify.com", status: "configured", notes: "Actor-level Instagram scraping configuration", hasApiIntegration: true, apiNotes: "Actor ID: 2chN8UQcH1CfxLRNE | POST /v2/acts/{id}/run-sync-get-dataset-items | Auth: Bearer APIFY_TOKEN", apiBaseUrl: "https://api.apify.com", apiAuthType: "bearer", apiKeyName: "APIFY_TOKEN" },
      ];

      const created = [];
      for (const program of csvData) {
        const existingPrograms = await storage.getAffiliatePrograms();
        const exists = existingPrograms.find(p => p.programName === program.programName);
        if (!exists) {
          const newProgram = await storage.createAffiliateProgram(program);
          created.push(newProgram);
        }
      }
      res.json({ message: `Seeded ${created.length} affiliate programs`, created });
    } catch (error) {
      res.status(500).json({ error: "Failed to seed affiliate programs" });
    }
  });

  // ============ VIRTUAL CLOCK & REMINDERS ============

  // Get all reminders (optionally filter by tripId)
  app.get("/api/admin/reminders", requireAdmin, async (req, res) => {
    try {
      const tripId = req.query.tripId as string | undefined;
      const reminders = await storage.getTripReminders(tripId);
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminders" });
    }
  });

  // Get single reminder
  app.get("/api/admin/reminders/:id", requireAdmin, async (req, res) => {
    try {
      const reminder = await storage.getTripReminderById(req.params.id);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminder" });
    }
  });

  // Create reminder
  app.post("/api/admin/reminders", requireAdmin, async (req, res) => {
    try {
      const reminderData = insertTripReminderSchema.parse({
        ...req.body,
        scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : null,
      });
      const reminder = await storage.createTripReminder(reminderData);
      res.status(201).json(reminder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reminder data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create reminder" });
    }
  });

  // Update reminder
  app.patch("/api/admin/reminders/:id", requireAdmin, async (req, res) => {
    try {
      const updateData = {
        ...req.body,
        scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined,
      };
      const reminder = await storage.updateTripReminder(req.params.id, updateData);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }
      res.json(reminder);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reminder" });
    }
  });

  // Delete reminder
  app.delete("/api/admin/reminders/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteTripReminder(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete reminder" });
    }
  });

  // Get pending reminders (for scheduled processing)
  app.get("/api/admin/reminders/pending", requireAdmin, async (req, res) => {
    try {
      const reminders = await storage.getPendingReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending reminders" });
    }
  });

  // Send reminder via Brevo
  app.post("/api/admin/reminders/:id/send", requireAdmin, async (req, res) => {
    try {
      const reminder = await storage.getTripReminderById(req.params.id);
      if (!reminder) {
        return res.status(404).json({ error: "Reminder not found" });
      }

      // Get client and trip info
      const client = await storage.getClientById(reminder.clientId);
      const trip = await storage.getTripById(reminder.tripId);

      if (!client || !trip) {
        return res.status(400).json({ error: "Client or trip not found" });
      }

      if (!client.email) {
        return res.status(400).json({ error: "Client has no email address" });
      }

      const brevoKey = process.env.BREVO_API_KEY;
      if (!brevoKey) {
        return res.status(500).json({ error: "Email service not configured" });
      }

      // Send email via Brevo
      const emailPayload = {
        sender: { email: "esmeralakandis@soft-girl-living.com", name: "Soft Girl Travels" },
        to: [{ email: client.email, name: client.name }],
        subject: reminder.subject || `Your Trip to ${trip.destination} is Coming Up!`,
        htmlContent: reminder.body || `
          <h1>Hey ${client.name}!</h1>
          <p>Just a friendly reminder that your amazing trip to <strong>${trip.destination}</strong> is coming up soon!</p>
          <p><strong>Trip:</strong> ${trip.name}</p>
          <p><strong>Start Date:</strong> ${trip.startDate ? new Date(trip.startDate).toLocaleDateString() : 'TBD'}</p>
          <p>Make sure you've got everything packed and ready to go. We're so excited for you!</p>
          <p>Safe travels!</p>
          <p>XOXO,<br/>Esmeralda @ Soft Girl Travels</p>
        `,
      };

      // Direct Brevo API call
      const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(emailPayload),
      });

      if (!brevoResponse.ok) {
        const errorText = await brevoResponse.text();
        throw new Error(`Brevo API error: ${brevoResponse.status} - ${errorText}`);
      }

      // Update reminder status
      await storage.updateTripReminder(reminder.id, {
        status: "sent",
        sentAt: new Date(),
      });

      res.json({ success: true, message: "Reminder sent successfully" });
    } catch (error: any) {
      // Mark as failed
      await storage.updateTripReminder(req.params.id, {
        status: "failed",
        errorMessage: error.message,
      });
      res.status(500).json({ error: "Failed to send reminder", details: error.message });
    }
  });

  // ============ REMINDER CONFIGS ============

  // Get reminder configs
  app.get("/api/admin/reminder-configs", requireAdmin, async (req, res) => {
    try {
      const configs = await storage.getReminderConfigs();
      res.json(configs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reminder configs" });
    }
  });

  // Create reminder config
  app.post("/api/admin/reminder-configs", requireAdmin, async (req, res) => {
    try {
      const configData = insertReminderConfigSchema.parse(req.body);
      const config = await storage.createReminderConfig(configData);
      res.status(201).json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid config data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create reminder config" });
    }
  });

  // Update reminder config
  app.patch("/api/admin/reminder-configs/:id", requireAdmin, async (req, res) => {
    try {
      const config = await storage.updateReminderConfig(req.params.id, req.body);
      if (!config) {
        return res.status(404).json({ error: "Config not found" });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to update reminder config" });
    }
  });

  // Delete reminder config
  app.delete("/api/admin/reminder-configs/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteReminderConfig(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete reminder config" });
    }
  });

  // Seed default reminder configs
  app.post("/api/admin/reminder-configs/seed", requireAdmin, async (req, res) => {
    try {
      const defaultConfigs = [
        {
          name: "Trip Reminder - 1 Day Before",
          reminderType: "email",
          triggerType: "before_trip",
          triggerDaysBefore: 1,
          subjectTemplate: "Your trip to {{destination}} is tomorrow!",
          bodyTemplate: "<h1>Hey {{clientName}}!</h1><p>Get ready! Your trip to <strong>{{destination}}</strong> starts tomorrow!</p><p>Make sure you've packed everything and have all your documents ready.</p><p>Safe travels!</p><p>XOXO,<br/>Esmeralda @ Soft Girl Travels</p>",
          isActive: true,
        },
        {
          name: "Trip Reminder - 7 Days Before",
          reminderType: "email",
          triggerType: "before_trip",
          triggerDaysBefore: 7,
          subjectTemplate: "Your {{destination}} adventure is just 1 week away!",
          bodyTemplate: "<h1>Hey {{clientName}}!</h1><p>Your exciting trip to <strong>{{destination}}</strong> is just one week away!</p><p>Now's a great time to:</p><ul><li>Confirm your reservations</li><li>Check the weather forecast</li><li>Start making your packing list</li></ul><p>We're so excited for you!</p><p>XOXO,<br/>Esmeralda @ Soft Girl Travels</p>",
          isActive: true,
        },
      ];

      const created = [];
      for (const config of defaultConfigs) {
        const existingConfigs = await storage.getReminderConfigs();
        const exists = existingConfigs.find(c => c.name === config.name);
        if (!exists) {
          const newConfig = await storage.createReminderConfig(config);
          created.push(newConfig);
        }
      }

      res.json({ message: `Seeded ${created.length} reminder configs`, created });
    } catch (error) {
      res.status(500).json({ error: "Failed to seed reminder configs" });
    }
  });

  // Get timezone for destination (using Open-Meteo's geocoding)
  app.get("/api/timezone/:destination", async (req, res) => {
    try {
      const destination = req.params.destination;
      
      // Use Open-Meteo's geocoding API to get timezone
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1`
      );
      
      if (!geoResponse.ok) {
        return res.status(500).json({ error: "Failed to get location data" });
      }
      
      const geoData = await geoResponse.json();
      
      if (!geoData.results || geoData.results.length === 0) {
        return res.status(404).json({ error: "Destination not found" });
      }
      
      const result = geoData.results[0];
      res.json({
        destination: result.name,
        country: result.country,
        timezone: result.timezone,
        latitude: result.latitude,
        longitude: result.longitude,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get timezone" });
    }
  });

  // ==========================================
  // Brevo (Sendinblue) API Integration
  // ==========================================
  
  const BREVO_API_KEY = process.env.BREVO_API_KEY;
  const BREVO_BASE_URL = "https://api.brevo.com/v3";
  
  async function brevoRequest(endpoint: string, method: string = "GET", body?: any) {
    if (!BREVO_API_KEY) {
      throw new Error("Brevo API key not configured");
    }
    
    const response = await fetch(`${BREVO_BASE_URL}${endpoint}`, {
      method,
      headers: {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Brevo API error: ${response.status} - ${error}`);
    }
    
    // Handle 204 No Content or empty responses
    if (response.status === 204) {
      return { success: true };
    }
    
    const contentLength = response.headers.get("content-length");
    if (contentLength === "0") {
      return { success: true };
    }
    
    const text = await response.text();
    if (!text || text.trim() === "") {
      return { success: true };
    }
    
    return JSON.parse(text);
  }
  
  // Check Brevo connection status
  app.get("/api/admin/mailerlite/status", requireAdmin, async (req, res) => {
    try {
      if (!BREVO_API_KEY) {
        return res.json({ connected: false, message: "API key not configured" });
      }
      const account = await brevoRequest("/account");
      res.json({ connected: true, account: { email: account.email, name: account.companyName } });
    } catch (error: any) {
      res.json({ connected: false, message: error.message });
    }
  });
  
  // Get all contact lists (Brevo calls them lists, not groups)
  app.get("/api/admin/mailerlite/groups", requireAdmin, async (req, res) => {
    try {
      const lists = await brevoRequest("/contacts/lists?limit=50");
      res.json(lists.lists || []);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Get contacts (with optional list filter)
  app.get("/api/admin/mailerlite/subscribers", requireAdmin, async (req, res) => {
    try {
      const { group_id, limit = 100 } = req.query;
      let endpoint = `/contacts?limit=${limit}`;
      if (group_id) {
        endpoint = `/contacts/lists/${group_id}/contacts?limit=${limit}`;
      }
      const contacts = await brevoRequest(endpoint);
      res.json(contacts.contacts || []);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Add contact
  app.post("/api/admin/mailerlite/subscribers", requireAdmin, async (req, res) => {
    try {
      const { email, attributes, listIds } = req.body;
      const contact = await brevoRequest("/contacts", "POST", {
        email,
        attributes: attributes || {},
        listIds: listIds || [],
        updateEnabled: true,
      });
      res.json(contact);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Get all campaigns
  app.get("/api/admin/mailerlite/campaigns", requireAdmin, async (req, res) => {
    try {
      const { status } = req.query;
      let endpoint = "/emailCampaigns?limit=50";
      if (status) {
        endpoint += `&status=${status}`;
      }
      const campaigns = await brevoRequest(endpoint);
      res.json(campaigns.campaigns || []);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Create and optionally send a campaign
  app.post("/api/admin/mailerlite/campaigns", requireAdmin, async (req, res) => {
    try {
      const { name, subject, from_email, from_name, content, list_ids, send_immediately } = req.body;
      
      // Create campaign
      const campaign = await brevoRequest("/emailCampaigns", "POST", {
        name: name || `Campaign ${new Date().toLocaleDateString()}`,
        subject,
        sender: {
          email: from_email || "esmeralakandis@soft-girl-living.com",
          name: from_name || "Soft Girl Travels",
        },
        htmlContent: content,
        recipients: {
          listIds: list_ids || [],
        },
      });
      
      // Send if requested
      if (send_immediately && campaign.id) {
        await brevoRequest(`/emailCampaigns/${campaign.id}/sendNow`, "POST");
        return res.json({ ...campaign, sent: true });
      }
      
      res.json(campaign);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // ==========================================
  // Yul Admin Command Processing
  // ==========================================
  
  // Admin-only Yul chat endpoint with command processing
  app.post("/api/admin/yul/command", requireAdmin, async (req, res) => {
    try {
      const { message } = req.body;
      
      // Parse admin commands
      const lowerMessage = message.toLowerCase().trim();
      
      // Command: Check Brevo status
      if (lowerMessage.includes("brevo status") || lowerMessage.includes("email status") || lowerMessage.includes("mailerlite status")) {
        if (!BREVO_API_KEY) {
          return res.json({
            response: "Brevo is not connected yet. Please add your BREVO_API_KEY in the Secrets tab to enable email campaigns. You can get it from your Brevo dashboard at SMTP & API > API Keys.",
            action: null,
          });
        }
        try {
          const account = await brevoRequest("/account");
          const lists = await brevoRequest("/contacts/lists?limit=50");
          return res.json({
            response: `Brevo is connected! Account: ${account.email}. You have ${(lists.lists || []).length} contact lists. Would you like me to list them?`,
            action: "brevo_status",
            data: { account, lists: lists.lists || [] },
          });
        } catch (err: any) {
          return res.json({
            response: `There was an issue connecting to Brevo: ${err.message}`,
            action: null,
          });
        }
      }
      
      // Command: List subscribers
      if (lowerMessage.includes("list subscribers") || lowerMessage.includes("show subscribers") || lowerMessage.includes("list contacts")) {
        if (!BREVO_API_KEY) {
          return res.json({
            response: "Brevo is not connected. Add your API key first!",
            action: null,
          });
        }
        const contacts = await brevoRequest("/contacts?limit=50");
        const contactList = contacts.contacts || [];
        return res.json({
          response: `You have ${contactList.length} contacts. Here are the most recent ones: ${contactList.slice(0, 5).map((s: any) => s.email).join(", ")}${contactList.length > 5 ? "..." : ""}`,
          action: "list_subscribers",
          data: contactList,
        });
      }
      
      // Command: Send campaign
      if (lowerMessage.includes("send email") || lowerMessage.includes("send campaign") || lowerMessage.includes("email blast")) {
        if (!BREVO_API_KEY) {
          return res.json({
            response: "Brevo is not connected. I need your API key to send emails!",
            action: null,
          });
        }
        return res.json({
          response: "I can help you send an email campaign! To create one, I'll need:\n\n1. **Subject line** - What's the email about?\n2. **Content** - What should the email say?\n3. **Audience** - Which contact list should receive it?\n\nTell me more about what you'd like to send!",
          action: "campaign_wizard",
          data: { step: "start" },
        });
      }
      
      // Command: Add subscriber from survey
      if (lowerMessage.includes("add subscriber") || lowerMessage.includes("sync leads") || lowerMessage.includes("add contact")) {
        return res.json({
          response: "I can sync your survey leads to Brevo! Would you like me to:\n\n1. **Sync all leads** - Add everyone who's chatted with me\n2. **Sync qualified leads** - Only add people who completed the survey\n3. **Sync by destination** - Add leads interested in specific destinations",
          action: "sync_leads_wizard",
          data: { step: "choose_type" },
        });
      }
      
      // Default: Use OpenAI for general admin questions
      const openai = new OpenAI();
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are Yul, the admin assistant for Soft Girl Travels. You're helping Esmeralda manage her travel agency.

You can help with:
- Email marketing (Brevo) - "check email status", "list contacts", "send campaign"
- Lead management - "sync leads", "add contact"
- Client updates - "show clients", "update trip"

If the user asks something you can't do, suggest one of your capabilities. Keep responses friendly and concise.

Current capabilities status:
- Brevo Email: ${BREVO_API_KEY ? "Connected" : "Not configured (needs API key)"}`,
          },
          { role: "user", content: message },
        ],
        max_tokens: 500,
      });
      
      return res.json({
        response: completion.choices[0]?.message?.content || "I'm not sure how to help with that. Try asking about email campaigns, subscribers, or lead syncing!",
        action: null,
      });
      
    } catch (error: any) {
      console.error("Yul admin command error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============================================
  // YUL ENDPOINT MAXIMIZER API ROUTES
  // ============================================
  
  const yulOrchestrator = await import("./yul/orchestrator");
  
  // Get Yul orchestrator status
  app.get("/api/admin/yul/status", requireAdmin, async (req, res) => {
    try {
      const status = yulOrchestrator.getOrchestratorStatus();
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Run a single bandit step
  app.post("/api/admin/yul/run-step", requireAdmin, async (req, res) => {
    try {
      const decision = await yulOrchestrator.runBanditStep();
      res.json(decision);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Run batch of bandit steps
  app.post("/api/admin/yul/run-batch", requireAdmin, async (req, res) => {
    try {
      const { iterations = 5 } = req.body;
      const decisions = await yulOrchestrator.runBanditBatch(Math.min(iterations, 20));
      res.json({ decisions, count: decisions.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Direct flight search (bypasses bandit)
  app.get("/api/admin/yul/flights", requireAdmin, async (req, res) => {
    try {
      const { from, to, outbound, return: returnDate, currency } = req.query;
      
      if (!from || !to || !outbound) {
        return res.status(400).json({ error: "Required: from, to, outbound" });
      }
      
      const result = await yulOrchestrator.searchFlights({
        departure_id: from as string,
        arrival_id: to as string,
        outbound_date: outbound as string,
        return_date: returnDate as string | undefined,
        currency: (currency as string) || "USD",
      });
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Direct Instagram search (bypasses bandit)
  app.get("/api/admin/yul/instagram", requireAdmin, async (req, res) => {
    try {
      const { hashtags, profiles, limit } = req.query;
      
      const hashtagList = hashtags ? (hashtags as string).split(",") : undefined;
      const profileList = profiles ? (profiles as string).split(",") : undefined;
      
      if (!hashtagList && !profileList) {
        return res.status(400).json({ error: "Required: hashtags or profiles" });
      }
      
      const result = await yulOrchestrator.searchInstagram({
        hashtags: hashtagList,
        profiles: profileList,
        limit: limit ? parseInt(limit as string) : 30,
      });
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Reset bandit with default arms
  app.post("/api/admin/yul/reset-bandit", requireAdmin, async (req, res) => {
    try {
      yulOrchestrator.resetBandit();
      res.json({ success: true, message: "Bandit reset with default arms" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Add custom arm to bandit
  app.post("/api/admin/yul/add-arm", requireAdmin, async (req, res) => {
    try {
      const { armId, kind, payload, label } = req.body;
      
      if (!armId || !kind || !payload || !label) {
        return res.status(400).json({ error: "Required: armId, kind, payload, label" });
      }
      
      if (kind !== "flights" && kind !== "instagram") {
        return res.status(400).json({ error: "kind must be 'flights' or 'instagram'" });
      }
      
      yulOrchestrator.addCustomArm(armId, { kind, payload, label });
      res.json({ success: true, message: `Arm '${armId}' added to bandit` });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // =====================
  // Zero Dry Weeks Policy Endpoints
  // =====================
  
  // Import Zero Dry Weeks module
  const zdw = await import("./yul/zero-dry-weeks");
  
  // Get Zero Dry Weeks status and stats
  app.get("/api/admin/yul/zdw/status", requireAdmin, async (req, res) => {
    try {
      const stats = zdw.getExecutionStats();
      const config = zdw.getConfig();
      const healthCheck = zdw.checkArmHealth();
      
      res.json({
        config,
        stats,
        armHealth: {
          needsInjection: healthCheck.needsInjection,
          lowPerformingCount: healthCheck.lowPerformingArms.length,
          category: healthCheck.category,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Generate 7-day weekly plan
  app.post("/api/admin/yul/zdw/plan", requireAdmin, async (req, res) => {
    try {
      const bandit = yulOrchestrator.getBandit();
      const config = req.body.config ? { ...zdw.DEFAULT_ZDW_CONFIG, ...req.body.config } : undefined;
      const plans = zdw.generateWeeklyPlan(bandit, config);
      
      res.json({
        success: true,
        plans: plans.map(p => ({
          date: p.date,
          totalAllocations: p.allocations.length,
          flights: p.allocations.filter(a => a.category === "flights").length,
          instagram: p.allocations.filter(a => a.category === "instagram").length,
          explorations: p.allocations.filter(a => a.isExploration).length,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Execute next allocation from today's plan
  app.post("/api/admin/yul/zdw/execute-next", requireAdmin, async (req, res) => {
    try {
      const allocation = zdw.getNextAllocation();
      
      if (!allocation) {
        return res.json({ 
          success: false, 
          message: "No pending allocations for today. Generate a new plan or wait for tomorrow.",
          stats: zdw.getExecutionStats(),
        });
      }
      
      const startTime = Date.now();
      let success = true;
      let reward = 0;
      let details = "";
      
      try {
        // Execute the specific arm from the allocation (not bandit-selected)
        const result = await yulOrchestrator.executeArm(allocation.armId);
        reward = result.reward || 0;
        details = result.details || "Executed successfully";
      } catch (err: any) {
        success = false;
        details = err.message;
      }
      
      const latencyMs = Date.now() - startTime;
      zdw.recordExecution(allocation, success, reward, details, latencyMs);
      
      res.json({
        success,
        allocation,
        reward,
        details,
        latencyMs,
        stats: zdw.getExecutionStats(),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Execute batch of allocations (auto-run mode)
  app.post("/api/admin/yul/zdw/execute-batch", requireAdmin, async (req, res) => {
    try {
      const { count = 5 } = req.body;
      const results: any[] = [];
      
      for (let i = 0; i < Math.min(count, 20); i++) {
        const allocation = zdw.getNextAllocation();
        if (!allocation) break;
        
        const startTime = Date.now();
        let success = true;
        let reward = 0;
        let details = "";
        
        try {
          // Execute the specific arm from the allocation
          const result = await yulOrchestrator.executeArm(allocation.armId);
          reward = result.reward || 0;
          details = result.details || "OK";
        } catch (err: any) {
          success = false;
          details = err.message;
        }
        
        const latencyMs = Date.now() - startTime;
        zdw.recordExecution(allocation, success, reward, details, latencyMs);
        
        results.push({ allocation, success, reward, latencyMs });
        
        // Small delay to avoid rate limits
        await new Promise(r => setTimeout(r, 500));
      }
      
      res.json({
        executed: results.length,
        results,
        stats: zdw.getExecutionStats(),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Check arm health and inject new arms if needed
  app.post("/api/admin/yul/zdw/check-health", requireAdmin, async (req, res) => {
    try {
      const healthCheck = zdw.checkArmHealth();
      
      if (!healthCheck.needsInjection) {
        return res.json({
          needsInjection: false,
          message: "All arms are performing well",
        });
      }
      
      // Generate and inject new arms
      const newArms = zdw.generateNewArms(healthCheck.category!, 3);
      
      for (const arm of newArms) {
        yulOrchestrator.addCustomArm(arm.id, arm.config);
      }
      
      res.json({
        needsInjection: true,
        injectedArms: newArms.map(a => ({ id: a.id, label: a.config.label })),
        lowPerformingArms: healthCheck.lowPerformingArms.map(h => ({
          armId: h.armId,
          avgReward: h.avgReward,
          consecutiveFailures: h.consecutiveFailures,
        })),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Get run ledger (execution history)
  app.get("/api/admin/yul/zdw/ledger", requireAdmin, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const ledger = zdw.getRunLedger(limit);
      res.json({ ledger });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Update ZDW config
  app.patch("/api/admin/yul/zdw/config", requireAdmin, async (req, res) => {
    try {
      zdw.updateConfig(req.body);
      res.json({ success: true, config: zdw.getConfig() });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ LeadShark B2B Endpoints ============
  
  // Get all leads with optional filters
  app.get("/api/admin/leadshark/leads", requireAdmin, async (req, res) => {
    try {
      const { source, status, minScore } = req.query;
      const leads = await storage.getB2bLeads({
        source: source as string | undefined,
        status: status as string | undefined,
        minScore: minScore ? parseInt(minScore as string) : undefined,
      });
      res.json(leads);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get lead stats
  app.get("/api/admin/leadshark/stats", requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getB2bLeadStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get single lead
  app.get("/api/admin/leadshark/leads/:id", requireAdmin, async (req, res) => {
    try {
      const lead = await storage.getB2bLeadById(req.params.id);
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update lead status
  app.patch("/api/admin/leadshark/leads/:id", requireAdmin, async (req, res) => {
    try {
      const lead = await storage.updateB2bLead(req.params.id, req.body);
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete lead
  app.delete("/api/admin/leadshark/leads/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteB2bLead(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Scrape Google Maps for leads
  app.post("/api/admin/leadshark/scrape/google-maps", requireAdmin, async (req, res) => {
    try {
      const { searchStrings, location, maxPlaces } = req.body;
      
      if (!searchStrings || !location) {
        return res.status(400).json({ error: "searchStrings and location are required" });
      }

      const results = await b2bClients.googleMapsScraper({
        searchStringsArray: Array.isArray(searchStrings) ? searchStrings : [searchStrings],
        locationQuery: location,
        maxCrawledPlacesPerSearch: maxPlaces || 20,
      });

      // Process and score leads
      const leads = results.map((r: any) => {
        const scoreInput = {
          email: r.email,
          phone: r.phone,
          website: r.website,
          industry: r.categories?.[0],
          city: r.city,
          state: r.state,
          country: r.country || "US",
          isPublicData: true,
        };
        const scores = calculateLeadScore(scoreInput);
        
        return {
          company: r.title || r.name,
          email: r.email,
          phone: r.phone,
          website: r.website,
          address: r.address,
          city: r.city,
          state: r.state,
          country: r.country || "US",
          industry: r.categories?.[0],
          source: "google_maps",
          sourceQuery: `${searchStrings} in ${location}`,
          score: scores.totalScore,
          icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore,
          networkScore: scores.networkScore,
          complianceScore: scores.complianceScore,
          rawData: r,
          provenance: { endpoint: "compass~crawler-google-places", query: { search: searchStrings, location } },
        };
      });

      const savedLeads = await storage.createB2bLeads(leads);
      
      const reward = calculateSourceReward({
        source: "google_maps",
        leadsWithVerifiedEmail: leads.filter((l: any) => l.email).length,
        leadsWithPhone: leads.filter((l: any) => l.phone).length,
        bounceRate: 0,
      });

      res.json({
        success: true,
        leadsCreated: savedLeads.length,
        reward,
        leads: savedLeads,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Scrape Facebook for leads
  app.post("/api/admin/leadshark/scrape/facebook", requireAdmin, async (req, res) => {
    try {
      const { urls, limit } = req.body;
      
      if (!urls || !Array.isArray(urls) || urls.length === 0) {
        return res.status(400).json({ error: "urls array is required" });
      }

      const results = await b2bClients.facebookPostsScraper({
        startUrls: urls,
        resultsLimit: limit || 50,
      });

      // Extract business signals from posts
      const leads = results.map((r: any) => {
        const intentValue = (r.likes || 0) * 0.01 + (r.comments || 0) * 0.05;
        const scoreInput = {
          intentSignal: "recent_fb_post",
          intentValue,
          isPublicData: true,
        };
        const scores = calculateLeadScore(scoreInput);
        
        return {
          company: r.pageName || r.authorName,
          source: "facebook",
          sourceQuery: urls.join(", "),
          score: scores.totalScore,
          icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore,
          networkScore: scores.networkScore,
          complianceScore: scores.complianceScore,
          intentSignal: "recent_fb_post",
          intentValue: String(intentValue),
          rawData: r,
          provenance: { endpoint: "apify~facebook-posts-scraper", urls },
        };
      });

      const savedLeads = await storage.createB2bLeads(leads);
      
      res.json({
        success: true,
        leadsCreated: savedLeads.length,
        leads: savedLeads,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Scrape Upwork for leads
  app.post("/api/admin/leadshark/scrape/upwork", requireAdmin, async (req, res) => {
    try {
      const { keywords, jobType, experienceLevel, budgetMin, budgetMax } = req.body;
      
      if (!keywords || (Array.isArray(keywords) && keywords.length === 0)) {
        return res.status(400).json({ error: "keywords are required" });
      }

      const results = await b2bClients.upworkJobsScraper({
        keywords: Array.isArray(keywords) ? keywords : [keywords],
        jobType,
        experienceLevel,
        budgetMin,
        budgetMax,
        postedWithin: "24h",
      });

      const leads = results.map((r: any) => {
        const scoreInput = {
          intentSignal: "job_posting",
          intentValue: 0.9,
          isPublicData: true,
        };
        const scores = calculateLeadScore(scoreInput);
        
        return {
          company: r.clientCompany || r.clientName,
          contactName: r.clientName,
          source: "upwork",
          sourceQuery: keywords.join(", "),
          score: scores.totalScore,
          icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore,
          networkScore: scores.networkScore,
          complianceScore: scores.complianceScore,
          intentSignal: "job_posting",
          intentValue: r.budget || r.hourlyRate,
          rawData: r,
          provenance: { endpoint: "neatrat~upwork-job-scraper", keywords },
        };
      });

      const savedLeads = await storage.createB2bLeads(leads);
      
      res.json({
        success: true,
        leadsCreated: savedLeads.length,
        leads: savedLeads,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Scrape Instagram Following for leads
  app.post("/api/admin/leadshark/scrape/instagram-following", requireAdmin, async (req, res) => {
    try {
      const { usernames } = req.body;
      
      if (!usernames || !Array.isArray(usernames) || usernames.length === 0) {
        return res.status(400).json({ error: "usernames array is required" });
      }

      const results = await b2bClients.instagramFollowingScraper({ usernames });

      const leads = results.map((r: any) => {
        const scoreInput = {
          networkDiscovered: true,
          isPublicData: true,
        };
        const scores = calculateLeadScore(scoreInput);
        
        return {
          company: r.fullName || r.username,
          contactName: r.fullName,
          linkedin: r.externalUrl,
          source: "instagram",
          sourceQuery: usernames.join(", "),
          score: scores.totalScore,
          icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore,
          networkScore: scores.networkScore,
          complianceScore: scores.complianceScore,
          rawData: r,
          provenance: { endpoint: "louisdeconinck~instagram-following-scraper", usernames },
        };
      });

      const savedLeads = await storage.createB2bLeads(leads);
      
      res.json({
        success: true,
        leadsCreated: savedLeads.length,
        leads: savedLeads,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Skip Trace enrichment
  app.post("/api/admin/leadshark/enrich/skip-trace", requireAdmin, async (req, res) => {
    try {
      const { names, addresses, phones, emails } = req.body;

      const results = await b2bClients.skipTraceScraper({
        name: names || [],
        street_citystatezip: addresses || [],
        phone_number: phones || [],
        email: emails || [],
      });

      res.json({
        success: true,
        enrichedCount: results.length,
        results,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Pipeline Labs bulk lead scraper
  app.post("/api/admin/leadshark/scrape/pipeline-labs", requireAdmin, async (req, res) => {
    try {
      const { keywords, jobTitle, companyName, industry, location, limit } = req.body;

      const results = await b2bClients.pipelineLabsScraper({
        keywords: keywords ? (Array.isArray(keywords) ? keywords : [keywords]) : undefined,
        jobTitle,
        companyName,
        industry,
        location,
        limit: limit || 100,
      });

      const leads = results.map((r: any) => {
        const scoreInput = {
          email: r.email,
          phone: r.phone,
          linkedin: r.linkedinUrl,
          emailStatus: r.emailStatus,
          industry: r.industry,
          city: r.city,
          state: r.state,
          country: r.country,
          companySize: r.companySize,
          isPublicData: true,
        };
        const scores = calculateLeadScore(scoreInput);
        
        return {
          company: r.companyName,
          contactName: r.name || `${r.firstName} ${r.lastName}`.trim(),
          email: r.email,
          phone: r.phone,
          linkedin: r.linkedinUrl,
          city: r.city,
          state: r.state,
          country: r.country,
          industry: r.industry,
          source: "pipeline_labs",
          sourceQuery: [keywords, jobTitle, companyName, industry, location].filter(Boolean).join(", "),
          score: scores.totalScore,
          icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore,
          networkScore: scores.networkScore,
          complianceScore: scores.complianceScore,
          emailStatus: r.emailStatus,
          rawData: r,
          provenance: { endpoint: "pipelinelabs~lead-scraper-apollo-zoominfo-lusha", filters: { keywords, jobTitle, industry } },
        };
      });

      const savedLeads = await storage.createB2bLeads(leads);
      
      res.json({
        success: true,
        leadsCreated: savedLeads.length,
        leads: savedLeads,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Check B2B API availability
  app.get("/api/admin/leadshark/status", requireAdmin, async (req, res) => {
    try {
      const apiStatus = b2bClients.checkB2bApiKeys();
      const stats = await storage.getB2bLeadStats();
      
      res.json({
        apiAvailable: apiStatus,
        leadStats: stats,
        sources: ["google_maps", "facebook", "upwork", "instagram", "skip_trace", "pipeline_labs"],
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ LeadShark — CSV Export ============
  app.get("/api/admin/leadshark/export-csv", requireAdmin, async (req, res) => {
    try {
      const { source, status, minScore } = req.query;
      const leads = await storage.getB2bLeads({
        source: source as string | undefined,
        status: status as string | undefined,
        minScore: minScore ? parseInt(minScore as string) : undefined,
      });

      const headers = [
        "id", "company", "contactName", "email", "phone", "linkedin",
        "website", "city", "state", "country", "industry",
        "source", "sourceQuery", "score", "icpScore", "contactabilityScore",
        "intentScore", "networkScore", "complianceScore",
        "emailStatus", "intentSignal", "status", "createdAt",
      ];

      const escape = (val: any) => {
        const s = String(val ?? "").replace(/"/g, '""');
        return s.includes(",") || s.includes("\n") || s.includes('"') ? `"${s}"` : s;
      };

      const csv = [
        headers.join(","),
        ...leads.map(l => headers.map(h => escape((l as any)[h])).join(",")),
      ].join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="leads-${new Date().toISOString().split("T")[0]}.csv"`,
      );
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ LeadShark — Push to Brevo ============
  app.post("/api/admin/leadshark/push-to-brevo", requireAdmin, async (req, res) => {
    try {
      const { minScore = 50, listId } = req.body;
      const BREVO_KEY = process.env.BREVO_API_KEY;

      if (!BREVO_KEY) {
        return res.status(400).json({ error: "Brevo API key not configured. Add BREVO_API_KEY to Secrets." });
      }

      const leads = await storage.getB2bLeads({ minScore: parseInt(String(minScore)) });
      const leadsWithEmail = leads.filter(l => l.email);

      let pushed = 0;
      let failed = 0;
      const errors: string[] = [];

      for (const lead of leadsWithEmail) {
        try {
          const body: any = {
            email: lead.email,
            attributes: {
              FIRSTNAME: lead.contactName?.split(" ")[0] || "",
              LASTNAME: lead.contactName?.split(" ").slice(1).join(" ") || "",
              COMPANY: lead.company || "",
              PHONE: lead.phone || "",
              LEAD_SOURCE: lead.source,
              LEAD_SCORE: lead.score,
              CITY: lead.city || "",
              STATE: lead.state || "",
            },
            updateEnabled: true,
          };
          if (listId) {
            body.listIds = [parseInt(String(listId))];
          }

          await fetch("https://api.brevo.com/v3/contacts", {
            method: "POST",
            headers: {
              "api-key": BREVO_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          });

          pushed++;
          if (lead.id) {
            await storage.updateB2bLead(lead.id, { status: "qualified" });
          }
        } catch (e: any) {
          failed++;
          errors.push(e.message);
        }
      }

      res.json({
        success: true,
        pushed,
        failed,
        total: leadsWithEmail.length,
        skippedNoEmail: leads.length - leadsWithEmail.length,
        errors: errors.slice(0, 5),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ============ LeadShark — Auto-Batch (ZDW Run) ============
  app.post("/api/admin/leadshark/auto-batch", requireAdmin, async (req, res) => {
    const results: Record<string, any> = {};

    // --- Google Maps: randomised query + city ---
    try {
      const queries = [
        "travel agency", "wedding planner", "corporate event planner",
        "luxury resort", "event venue", "concierge service",
        "yacht charter", "spa & wellness", "destination management company",
      ];
      const locations = [
        "Los Angeles, CA", "Miami, FL", "New York, NY", "Las Vegas, NV",
        "Chicago, IL", "Houston, TX", "Atlanta, GA", "San Diego, CA",
      ];
      const query = queries[Math.floor(Math.random() * queries.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];

      const mapResults = await b2bClients.googleMapsScraper({
        searchStringsArray: [query],
        locationQuery: location,
        maxCrawledPlacesPerSearch: 15,
        includeEmails: true,
      });

      const leads = mapResults.map((r: any) => {
        const scores = calculateLeadScore({
          email: r.email, phone: r.phone,
          industry: r.categories?.[0], city: r.city,
          state: r.state, country: r.country || "US", isPublicData: true,
        });
        return {
          company: r.title || r.name, email: r.email, phone: r.phone,
          website: r.website, address: r.address, city: r.city,
          state: r.state, country: r.country || "US",
          industry: r.categories?.[0], source: "google_maps",
          sourceQuery: `${query} in ${location}`,
          score: scores.totalScore, icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore, networkScore: scores.networkScore,
          complianceScore: scores.complianceScore, rawData: r,
          provenance: { endpoint: "compass~crawler-google-places", query: { search: query, location } },
        };
      });

      const saved = await storage.createB2bLeads(leads);
      results.google_maps = { leadsCreated: saved.length, query, location };
    } catch (e: any) {
      results.google_maps = { error: e.message };
    }

    // --- Pipeline Labs: travel/hospitality professionals ---
    try {
      const jobTitles = [
        "Travel Manager", "Director of Events", "VP Corporate Travel",
        "Corporate Travel Coordinator", "Event Planner",
      ];
      const jobTitle = jobTitles[Math.floor(Math.random() * jobTitles.length)];

      const plResults = await b2bClients.pipelineLabsScraper({
        keywords: ["travel", "luxury travel", "corporate travel", "event planning"],
        jobTitle,
        industry: "Hospitality",
        location: "United States",
        limit: 25,
      });

      const leads = plResults.map((r: any) => {
        const scores = calculateLeadScore({
          email: r.email, phone: r.phone, linkedin: r.linkedin,
          industry: r.industry, city: r.city, state: r.state, isPublicData: true,
        });
        return {
          company: r.company || r.organization, contactName: r.name,
          email: r.email, phone: r.phone, linkedin: r.linkedin,
          website: r.website, city: r.city, state: r.state,
          country: r.country || "US", industry: r.industry,
          source: "pipeline_labs", sourceQuery: `${jobTitle} in Hospitality`,
          score: scores.totalScore, icpScore: scores.icpScore,
          contactabilityScore: scores.contactabilityScore,
          intentScore: scores.intentScore, networkScore: scores.networkScore,
          complianceScore: scores.complianceScore, rawData: r,
          provenance: { endpoint: "pipelinelabs~lead-scraper-apollo-zoominfo-lusha", jobTitle },
        };
      });

      const saved = await storage.createB2bLeads(leads);
      results.pipeline_labs = { leadsCreated: saved.length, jobTitle };
    } catch (e: any) {
      results.pipeline_labs = { error: e.message };
    }

    const totalCreated = Object.values(results).reduce(
      (sum: number, r: any) => sum + (r.leadsCreated || 0), 0,
    );

    res.json({ success: true, results, totalLeadsCreated: totalCreated });
  });

  // Sitemap XML for SEO
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const base = "https://soft-girl-travels.replit.app";
      const staticRoutes = [
        { loc: "/", priority: "1.0", changefreq: "daily" },
        { loc: "/about", priority: "0.8", changefreq: "monthly" },
        { loc: "/services", priority: "0.8", changefreq: "monthly" },
        { loc: "/deals", priority: "0.9", changefreq: "weekly" },
        { loc: "/blog", priority: "0.8", changefreq: "daily" },
        { loc: "/discover", priority: "0.7", changefreq: "weekly" },
        { loc: "/contact", priority: "0.7", changefreq: "monthly" },
        { loc: "/privacy", priority: "0.3", changefreq: "yearly" },
        { loc: "/terms", priority: "0.3", changefreq: "yearly" },
      ];

      const tours = await storage.getTours();
      const blogPosts = await storage.getBlogPosts();
      const publishedPosts = blogPosts.filter((p: any) => p.status === "published");

      const tourEntries = tours.map((t: any) => ({
        loc: `/tour/${t.id}`,
        priority: "0.8",
        changefreq: "weekly",
      }));

      const blogEntries = publishedPosts.map((p: any) => ({
        loc: `/blog/${p.slug}`,
        priority: "0.7",
        changefreq: "monthly",
        lastmod: p.publishedAt ? new Date(p.publishedAt).toISOString().split("T")[0] : undefined,
      }));

      const allUrls = [...staticRoutes, ...tourEntries, ...blogEntries];
      const today = new Date().toISOString().split("T")[0];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>${base}${u.loc}</loc>
    <lastmod>${(u as any).lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

      res.set("Content-Type", "application/xml");
      res.send(xml);
    } catch (error) {
      res.status(500).send("<?xml version='1.0'?><urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'/>");
    }
  });

  // Blog post seeder — inserts sample posts if blog is empty
  app.post("/api/admin/blog/seed", requireAdmin, async (req, res) => {
    try {
      const existing = await storage.getBlogPosts();
      if (existing.length > 0) {
        return res.json({ seeded: 0, message: "Blog already has posts" });
      }

      const samplePosts = [
        {
          title: "10 Reasons to Visit Aruba Before Everyone Else Does",
          slug: "10-reasons-visit-aruba",
          excerpt: "Crystal-clear water, vibrant nightlife, and some of the friendliest locals in the Caribbean — Aruba is a soft girl's paradise.",
          content: `<h2>Why Aruba Should Be Your Next Destination</h2><p>Aruba sits just outside the hurricane belt, meaning it enjoys near-perfect weather year-round — sunny skies, low humidity, and a cool trade wind breeze that makes even the hottest days feel divine.</p><h3>1. Eagle Beach is World-Class</h3><p>Consistently ranked among the world's most beautiful beaches, Eagle Beach is wide, white, and blissfully uncrowded compared to Palm Beach. You can literally walk for miles along the shoreline without feeling like you're at a pool party.</p><h3>2. The Food Scene is Underrated</h3><p>From fresh-caught fish at seaside shacks to upscale dining at Gasparito (a restored cunucu house!), Aruba's culinary scene reflects its Dutch, Spanish, and Caribbean influences beautifully. Don't sleep on the local pastechi.</p><h3>3. It's Safe and Easy</h3><p>Aruba regularly ranks as one of the Caribbean's safest islands. The infrastructure is solid, English is widely spoken, and getting around is a breeze. Perfect for first-time solo travelers.</p><p>Ready to book your Aruba escape? Chat with Yul or browse our Caribbean packages to find the perfect itinerary.</p>`,
          status: "published",
          category: "destinations",
          image: "/attached_assets/stock_images/aruba_caribbean_crys_49ab3d87.jpg",
          tags: ["aruba", "caribbean", "beach", "travel tips"],
          publishedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000),
        },
        {
          title: "How to Pack for a 2-Week Caribbean Trip (Soft Girl Edition)",
          slug: "how-to-pack-caribbean-trip-soft-girl",
          excerpt: "Packing light without sacrificing your aesthetic? Yes, it's possible. Here's my exact carry-on formula for two weeks in the islands.",
          content: `<h2>The Soft Girl Packing Formula</h2><p>The number one mistake I see clients make: overpacking. You're going to the Caribbean — the dress code is basically "gorgeous and breezy." Here's how I approach it.</p><h3>The Carry-On Rule</h3><p>I challenge myself to do every trip under two weeks with carry-on only. Here's why: no lost luggage, faster airport exits, and you can actually move freely from island to island without schlepping a 50lb bag across cobblestone streets.</p><h3>My Capsule Wardrobe for the Islands</h3><ul><li>3 bikinis (always more than you think you need, always fewer than you pack)</li><li>5 sundresses that double as cover-ups</li><li>2 going-out looks (something flowy, something chic)</li><li>1 linen set for travel days</li><li>Comfortable sandals + one pair of white sneakers</li></ul><h3>Skincare is Non-Negotiable</h3><p>SPF 50, a good after-sun lotion (aloe vera gel works), and a lightweight moisturizer. The Caribbean sun will humble you. Trust me.</p><p>Want a custom packing list based on your exact itinerary? Ask Yul — she'll build it for you!</p>`,
          status: "published",
          category: "tips",
          image: "/attached_assets/stock_images/hawaii_north_shore_o_42527f24.jpg",
          tags: ["packing tips", "caribbean", "travel hacks", "soft girl"],
          publishedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000),
        },
        {
          title: "The Best Time to Visit Hawaii (It's Not When You Think)",
          slug: "best-time-visit-hawaii",
          excerpt: "Everyone says April and May, but as someone who's been eight times, I'm here to tell you the real answer.",
          content: `<h2>Hawaii's Secret Season</h2><p>Spoiler: it's September and October. Here's why.</p><h3>Shoulder Season Magic</h3><p>By September, the summer crowds have thinned, school is back in session on the mainland, and the resorts start dropping their rates. The weather is still gorgeous — Hawaii rarely has truly bad weather — and the ocean is at its warmest temperature of the year.</p><h3>What About the Whale Season?</h3><p>Humpback whales arrive in Hawaiian waters from December through May, with peak season in February and March. If whale watching is on your list, that's your window. But be prepared for higher prices and more competition for activities.</p><h3>Island-by-Island Breakdown</h3><p><strong>Maui:</strong> Great year-round, but particularly stunning from September to November for snorkeling and diving visibility.</p><p><strong>O'ahu:</strong> The North Shore's giant waves peak December–February (surfing season). The rest of the year, the water is calmer and better for swimmers.</p><p><strong>Big Island:</strong> Visit during dry season (May–September) for lava viewing and star gazing at Mauna Kea.</p><p>Planning a Hawaii trip? Our Maui + O'ahu combo package is one of our most popular. Chat with Yul to customize yours.</p>`,
          status: "published",
          category: "destinations",
          image: "/attached_assets/stock_images/maui_hawaii_gorgeous_8a1dc102.jpg",
          tags: ["hawaii", "maui", "oahu", "travel planning"],
          publishedAt: new Date(Date.now() - 21 * 24 * 3600 * 1000),
        },
        {
          title: "Solo Travel for Women: A Honest Guide from Someone Who Does It All the Time",
          slug: "solo-travel-women-honest-guide",
          excerpt: "Is solo travel as scary as everyone makes it seem? Short answer: no. Long answer: here's everything I've learned in 40+ countries.",
          content: `<h2>The Truth About Solo Female Travel</h2><p>When I told people I was taking my first solo trip at 23, the reactions ranged from "That's so brave!" to "Is that safe?" Neither response was particularly helpful. Here's what actually matters.</p><h3>Safety is Real, But Fear Shouldn't Stop You</h3><p>Yes, you should research your destination. Yes, you should trust your gut. And yes, there are places that require more preparation than others. But the majority of the world is safe, welcoming, and excited to show you what makes their home special.</p><h3>Practical Tips That Actually Work</h3><ul><li><strong>Book your first night in advance.</strong> Arriving somewhere new and having to figure out accommodation while exhausted is not the vibe.</li><li><strong>Share your itinerary with someone at home.</strong> Not every day — just a rough plan.</li><li><strong>Use private transfers at night.</strong> Especially in cities you don't know yet. Uber works in most major destinations.</li><li><strong>Join a Facebook group for the destination.</strong> These communities are gold for real-time advice from people who were just there.</li></ul><h3>The Part Nobody Talks About</h3><p>Solo travel will change you. You'll discover you're more capable, more adaptable, and more interesting than you ever gave yourself credit for. And you'll come home with stories that are entirely, completely yours.</p>`,
          status: "published",
          category: "tips",
          image: "/attached_assets/stock_images/rio_de_janeiro_brazi_5fdcfab0.jpg",
          tags: ["solo travel", "women travel", "safety tips", "empowerment"],
          publishedAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
        },
      ];

      const created: any[] = [];
      for (const post of samplePosts) {
        const p = await storage.createBlogPost(post as any);
        created.push(p);
      }

      res.json({ seeded: created.length, posts: created.map((p: any) => p.title) });
    } catch (error: any) {
      res.status(500).json({ error: "Seeding failed", detail: error.message });
    }
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // PLATFORM ECOSYSTEM — Lead Pool, Vendor Contracts, Deal Publisher, Affiliates
  // ═══════════════════════════════════════════════════════════════════════════

  // ── Affiliate Webhook (public) ─────────────────────────────────────────────
  app.post("/api/aff-track", async (req, res) => {
    try {
      const { sourceTag, affiliateProgramId, eventType = "click", leadId, bookingId, commissionAmount, metadata } = req.body;
      const event = await storage.createAffiliateEvent({
        sourceTag, affiliateProgramId, eventType, leadId, bookingId,
        commissionAmount: commissionAmount ? Math.round(commissionAmount * 100) : 0,
        metadata,
      });
      res.json({ ok: true, eventId: event.id });
    } catch (error: any) {
      res.status(500).json({ error: "Tracking failed", detail: error.message });
    }
  });

  // ── Yul Intake & Verification Endpoints ────────────────────────────────────
  app.post("/api/yul/vendor-check", async (req, res) => {
    try {
      const { vendorName, website, dealType } = req.body;
      if (!vendorName) return res.status(400).json({ error: "vendorName required" });
      const vendors = await storage.getVendorContracts({ status: "active" });
      const match = vendors.find(v => v.vendorName.toLowerCase().includes(vendorName.toLowerCase()));
      res.json({
        verified: !!match,
        vendor: match || null,
        message: match ? `Vendor "${vendorName}" is an active partner.` : `Vendor "${vendorName}" not found in active contracts.`,
      });
    } catch (error: any) {
      res.status(500).json({ error: "Vendor check failed" });
    }
  });

  app.post("/api/yul/intake-verify", async (req, res) => {
    try {
      const { name, email, phone, destination, budget } = req.body;
      const issues: string[] = [];
      if (!name || name.trim().length < 2) issues.push("name too short or missing");
      if (!email && !phone) issues.push("at least one contact method (email or phone) required");
      if (email && !email.includes("@")) issues.push("invalid email format");
      const score = 100 - issues.length * 20;
      res.json({ passed: issues.length === 0, score: Math.max(0, score), issues });
    } catch (error: any) {
      res.status(500).json({ error: "Intake verification failed" });
    }
  });

  app.post("/api/yul/lead-filter", async (req, res) => {
    try {
      const { name, email, phone, destination, budget, message, sourceTag } = req.body;
      if (!name) return res.status(400).json({ error: "name required" });
      // Score the lead
      let score = 50;
      if (email) score += 15;
      if (phone) score += 10;
      if (destination) score += 10;
      if (budget) score += 10;
      if (message && message.length > 30) score += 5;
      const priority = score >= 85 ? "vip" : score >= 70 ? "high" : score >= 55 ? "normal" : "low";
      res.json({ passed: score >= 50, score, priority, recommendation: score >= 70 ? "route_to_agent" : score >= 50 ? "follow_up" : "nurture" });
    } catch (error: any) {
      res.status(500).json({ error: "Lead filter failed" });
    }
  });

  // ── Public Lead Capture ────────────────────────────────────────────────────
  app.post("/api/create-lead", async (req, res) => {
    try {
      const body = insertLeadPoolSchema.parse(req.body);
      // Auto-score
      let score = 50;
      if (body.email) score += 15;
      if (body.phone) score += 10;
      if (body.destination) score += 10;
      if (body.budget) score += 10;
      if (body.message && body.message.length > 30) score += 5;
      const priority = score >= 85 ? "vip" : score >= 70 ? "high" : score >= 55 ? "normal" : "low";
      const lead = await storage.createLead({ ...body, score, priority });
      // Track affiliate event if source tag
      if (body.sourceTag) {
        await storage.createAffiliateEvent({ sourceTag: body.sourceTag, eventType: "lead", leadId: lead.id, metadata: { name: body.name, destination: body.destination } });
      }
      res.json(lead);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ error: "Validation failed", issues: error.errors });
      res.status(500).json({ error: "Lead creation failed", detail: error.message });
    }
  });

  // ── Lead Pool Admin CRUD ───────────────────────────────────────────────────
  app.get("/api/admin/lead-pool", requireAdmin, async (req, res) => {
    try {
      const { status, source, priority } = req.query as any;
      const leads = await storage.getLeadPool({ status, source, priority });
      res.json(leads);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch lead pool" });
    }
  });

  app.post("/api/admin/lead-pool", requireAdmin, async (req, res) => {
    try {
      const body = insertLeadPoolSchema.parse(req.body);
      const lead = await storage.createLead(body);
      res.json(lead);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ error: "Validation failed", issues: error.errors });
      res.status(500).json({ error: "Failed to create lead" });
    }
  });

  app.patch("/api/admin/lead-pool/:id", requireAdmin, async (req, res) => {
    try {
      const lead = await storage.updateLead(req.params.id, req.body);
      if (!lead) return res.status(404).json({ error: "Lead not found" });
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update lead" });
    }
  });

  app.delete("/api/admin/lead-pool/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteLead(req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete lead" });
    }
  });

  // Assign agent
  app.post("/api/admin/lead-pool/:id/assign", requireAdmin, async (req, res) => {
    try {
      const { assignedTo } = req.body;
      if (!assignedTo) return res.status(400).json({ error: "assignedTo required" });
      const lead = await storage.updateLead(req.params.id, { assignedTo, status: "assigned" });
      if (!lead) return res.status(404).json({ error: "Lead not found" });
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to assign lead" });
    }
  });

  // Route to concierge
  app.post("/api/admin/lead-pool/:id/concierge", requireAdmin, async (req, res) => {
    try {
      const { notes } = req.body;
      const lead = await storage.updateLead(req.params.id, { status: "concierge", priority: "vip", notes: notes || "Routed to Concierge Service" });
      if (!lead) return res.status(404).json({ error: "Lead not found" });
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to route to concierge" });
    }
  });

  // Convert lead to client
  app.post("/api/admin/lead-pool/:id/convert", requireAdmin, async (req, res) => {
    try {
      const leadRecord = await storage.getLeadById(req.params.id);
      if (!leadRecord) return res.status(404).json({ error: "Lead not found" });
      const existing = leadRecord.email ? await storage.getClientByEmail(leadRecord.email) : null;
      if (existing) {
        await storage.updateLead(req.params.id, { status: "booked", convertedClientId: existing.id });
        return res.json({ client: existing, created: false });
      }
      const client = await storage.createClient({
        name: leadRecord.name,
        email: leadRecord.email || `${leadRecord.name.toLowerCase().replace(/\s+/g, ".")}@unknown.com`,
        phone: leadRecord.phone || undefined,
        preferredDestination: leadRecord.destination || undefined,
        budgetRange: leadRecord.budget || undefined,
        notes: leadRecord.message || undefined,
        status: "qualified",
      });
      await storage.updateLead(req.params.id, { status: "booked", convertedClientId: client.id });
      res.json({ client, created: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to convert lead", detail: error.message });
    }
  });

  // ── Vendor Contracts (ERP) ─────────────────────────────────────────────────
  app.get("/api/admin/vendors", requireAdmin, async (req, res) => {
    try {
      const { status, vendorType } = req.query as any;
      const vendors = await storage.getVendorContracts({ status, vendorType });
      res.json(vendors);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch vendors" });
    }
  });

  app.post("/api/admin/vendors", requireAdmin, async (req, res) => {
    try {
      const body = insertVendorContractSchema.parse(req.body);
      const vendor = await storage.createVendorContract(body);
      res.json(vendor);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ error: "Validation failed", issues: error.errors });
      res.status(500).json({ error: "Failed to create vendor" });
    }
  });

  app.patch("/api/admin/vendors/:id", requireAdmin, async (req, res) => {
    try {
      const vendor = await storage.updateVendorContract(req.params.id, req.body);
      if (!vendor) return res.status(404).json({ error: "Vendor not found" });
      res.json(vendor);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update vendor" });
    }
  });

  app.delete("/api/admin/vendors/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteVendorContract(req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete vendor" });
    }
  });

  // ── Deal Publisher ─────────────────────────────────────────────────────────
  app.get("/api/admin/deals-publisher", requireAdmin, async (req, res) => {
    try {
      const { status, dealType } = req.query as any;
      const deals = await storage.getDealPublisher({ status, dealType });
      res.json(deals);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch deals" });
    }
  });

  // Public endpoint — active deals only
  app.get("/api/deals-publisher", async (req, res) => {
    try {
      const deals = await storage.getDealPublisher({ status: "active" });
      res.json(deals);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch deals" });
    }
  });

  app.post("/api/admin/deals-publisher", requireAdmin, async (req, res) => {
    try {
      const body = insertDealPublisherSchema.parse(req.body);
      const deal = await storage.createDeal(body);
      res.json(deal);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ error: "Validation failed", issues: error.errors });
      res.status(500).json({ error: "Failed to create deal" });
    }
  });

  app.patch("/api/admin/deals-publisher/:id", requireAdmin, async (req, res) => {
    try {
      const deal = await storage.updateDeal(req.params.id, req.body);
      if (!deal) return res.status(404).json({ error: "Deal not found" });
      res.json(deal);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update deal" });
    }
  });

  app.delete("/api/admin/deals-publisher/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteDeal(req.params.id);
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to delete deal" });
    }
  });

  // ── Affiliate Events ────────────────────────────────────────────────────────
  app.get("/api/admin/affiliate-events", requireAdmin, async (req, res) => {
    try {
      const { affiliateProgramId } = req.query as any;
      const events = await storage.getAffiliateEvents(affiliateProgramId);
      res.json(events);
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch affiliate events" });
    }
  });

  // ─── AGENT TIER SYSTEM — Crystal's Big Cat Promotion Engine ──────────────
  // Enhanced GET /api/admin/agents — now returns profile + stats inline
  app.get("/api/admin/agents", requireAdmin, async (req, res) => {
    try {
      const agents = await storage.getAllAdminUsers();
      const profiles = await storage.getAllAgentProfiles();
      const enriched = await Promise.all(agents.map(async (a) => {
        const profile = profiles.find(p => p.userId === a.id) || null;
        const stats = await storage.computeAgentStats(a.id);
        return { id: a.id, username: a.username, isAdmin: a.isAdmin, profile, stats };
      }));
      res.json(enriched);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch agents" });
    }
  });

  app.post("/api/admin/agents", requireAdmin, async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) return res.status(400).json({ error: "username and password required" });
      const existing = await storage.getUserByUsername(username);
      if (existing) return res.status(400).json({ error: "Username already taken" });
      const { hashPassword } = await import("./auth");
      const agent = await storage.createUser({ username: username.toUpperCase(), password: await hashPassword(password) });
      await storage.setUserAdmin(agent.id, true);
      await storage.upsertAgentProfile(agent.id, { tier: 1, agentStatus: "active" });
      await storage.createActionLog({ agentId: agent.id, actionType: "AGENT_CREATED", details: `Agent ${username.toUpperCase()} created. Starting at Tier 1 (Cheetah).` });
      res.status(201).json({ id: agent.id, username: agent.username, isAdmin: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to create agent" });
    }
  });

  app.delete("/api/admin/agents/:id", requireAdmin, async (req, res) => {
    try {
      const { db: drizzleDb } = await import("./db");
      const { users: usersTable } = await import("@shared/schema");
      const { eq: drizzleEq } = await import("drizzle-orm");
      const self = (req.user as any)?.id;
      if (req.params.id === self) return res.status(400).json({ error: "Cannot delete your own account" });
      await drizzleDb.delete(usersTable).where(drizzleEq(usersTable.id, req.params.id));
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete agent" });
    }
  });

  app.patch("/api/admin/agents/:id/profile", requireAdmin, async (req, res) => {
    try {
      const profile = await storage.upsertAgentProfile(req.params.id, req.body);
      res.json(profile);
    } catch (e) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/admin/agents/:id/missions", requireAdmin, async (req, res) => {
    try {
      res.json(await storage.getAgentMissions(req.params.id));
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch missions" });
    }
  });

  app.post("/api/admin/agents/:id/missions", requireAdmin, async (req, res) => {
    try {
      const mission = await storage.createAgentMission({ ...req.body, agentId: req.params.id });
      res.status(201).json(mission);
    } catch (e) {
      res.status(500).json({ error: "Failed to create mission" });
    }
  });

  app.patch("/api/admin/missions/:id", requireAdmin, async (req, res) => {
    try {
      const data = { ...req.body };
      if (data.completedAt) data.completedAt = new Date(data.completedAt);
      if (data.revisionsRequested) data.revisionsRequested = parseInt(data.revisionsRequested);
      if (data.rating) data.rating = parseInt(data.rating);
      const mission = await storage.updateAgentMission(req.params.id, data);
      res.json(mission);
    } catch (e) {
      res.status(500).json({ error: "Failed to update mission" });
    }
  });

  app.delete("/api/admin/missions/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteAgentMission(req.params.id);
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete mission" });
    }
  });

  app.get("/api/admin/agents/:id/tier-history", requireAdmin, async (req, res) => {
    try {
      res.json(await storage.getTierHistory(req.params.id));
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch tier history" });
    }
  });

  app.get("/api/admin/agents/:id/logs", requireAdmin, async (req, res) => {
    try {
      res.json(await storage.getActionLogs(req.params.id));
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch action logs" });
    }
  });

  app.post("/api/admin/agents/:id/evaluate-tier", requireAdmin, async (req, res) => {
    try {
      const result = await storage.evaluateAndUpdateTier(req.params.id);
      res.json(result);
    } catch (e) {
      res.status(500).json({ error: "Failed to evaluate tier" });
    }
  });

  return httpServer;
}
