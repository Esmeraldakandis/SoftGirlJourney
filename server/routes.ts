import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema, insertBlogPostSchema, insertClientSchema, insertClientTripSchema, insertTripDaySchema, insertTripActivitySchema, insertDestinationVideoSchema, insertAffiliateProgramSchema } from "@shared/schema";
import { z } from "zod";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { setupAuth } from "./auth";
import OpenAI from "openai";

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
      const { email } = req.body;
      if (!email || !email.includes("@")) {
        return res.status(400).json({ error: "Valid email required" });
      }
      console.log(`Newsletter signup: ${email}`);
      res.json({ success: true, message: "Successfully subscribed!" });
    } catch (error) {
      res.status(500).json({ error: "Failed to subscribe" });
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

  app.post("/api/admin/setup", async (req, res) => {
    const setupToken = process.env.ADMIN_SETUP_TOKEN;
    const providedToken = req.headers["x-setup-token"];
    
    if (setupToken && providedToken !== setupToken) {
      return res.status(403).json({ error: "Invalid setup token" });
    }
    
    try {
      const existingAdmin = await storage.getUserByUsername("admin");
      if (existingAdmin) {
        return res.status(400).json({ error: "Admin already exists" });
      }

      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword("admin123");
      
      const admin = await storage.createUser({
        username: "admin",
        password: hashedPassword,
      });
      
      await storage.setUserAdmin(admin.id, true);
      
      res.json({ message: "Admin created successfully", username: "admin" });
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

  // Create new survey session
  app.post("/api/survey/sessions", async (req, res) => {
    try {
      const session = await storage.createSurveySession({ status: "active" });
      
      // Add system message (not shown to user)
      await storage.addSurveyMessage({
        sessionId: session.id,
        role: "system",
        content: YUL_SYSTEM_PROMPT
      });
      
      // Generate initial greeting from Yul
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: YUL_SYSTEM_PROMPT },
          { role: "user", content: "Start the conversation with a warm greeting." }
        ],
        max_tokens: 150
      });
      
      const greeting = completion.choices[0]?.message?.content || "Hey there, girl! I'm Yul, your travel bestie here at Soft Girl Travels. I'd love to help you plan the most amazing getaway ever! Where in the world have you been dreaming of exploring?";
      
      // Save assistant greeting
      await storage.addSurveyMessage({
        sessionId: session.id,
        role: "assistant",
        content: greeting
      });
      
      res.json({ sessionId: session.id, message: greeting });
    } catch (error) {
      console.error("Failed to create survey session:", error);
      res.status(500).json({ error: "Failed to start conversation" });
    }
  });

  // Helper function to detect destination mentions and fetch live data
  async function fetchDestinationEnrichment(userMessage: string): Promise<string | null> {
    const destinations = [
      "maui", "hawaii", "aruba", "curacao", "bonaire", "rio", "brazil", "rio de janeiro",
      "arizona", "sedona", "grand canyon", "asheville", "north carolina", "blue ridge",
      "paris", "london", "tokyo", "bali", "maldives", "santorini", "greece", "italy",
      "rome", "cancun", "mexico", "caribbean", "bahamas", "jamaica", "costa rica",
      "thailand", "vietnam", "spain", "portugal", "iceland", "new zealand", "australia"
    ];
    
    const messageLower = userMessage.toLowerCase();
    const foundDestination = destinations.find(d => messageLower.includes(d));
    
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
  
  // Admin: Get all trips
  app.get("/api/admin/trips", requireAdmin, async (req, res) => {
    try {
      const trips = await storage.getAllTrips();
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

  // ============ WEATHER API ROUTES ============
  
  // Public: Get weather for a destination
  app.get("/api/weather/:destination", async (req, res) => {
    try {
      const destination = req.params.destination.toLowerCase();
      
      // Map destinations to coordinates (lat, lon)
      const destinationCoords: Record<string, { lat: number; lon: number; gridpoint?: string }> = {
        "arizona": { lat: 34.87, lon: -111.76 }, // Sedona
        "sedona": { lat: 34.87, lon: -111.76 },
        "north carolina": { lat: 35.60, lon: -82.55 }, // Asheville
        "asheville": { lat: 35.60, lon: -82.55 },
        "hawaii": { lat: 21.31, lon: -157.86 }, // Honolulu
        "oahu": { lat: 21.31, lon: -157.86 },
        "maui": { lat: 20.80, lon: -156.32 },
        "aruba": { lat: 12.52, lon: -69.97 },
        "curacao": { lat: 12.17, lon: -68.99 },
        "bonaire": { lat: 12.20, lon: -68.26 },
        "brazil": { lat: -22.91, lon: -43.17 }, // Rio
        "rio": { lat: -22.91, lon: -43.17 },
        "rio de janeiro": { lat: -22.91, lon: -43.17 },
      };

      const coords = destinationCoords[destination];
      if (!coords) {
        return res.status(404).json({ error: "Destination not found", available: Object.keys(destinationCoords) });
      }

      // For US locations, use weather.gov
      // For international, we'll return simulated data (NOAA only covers US)
      const isUS = ["arizona", "sedona", "north carolina", "asheville", "hawaii", "oahu", "maui"].includes(destination);

      if (isUS) {
        try {
          // First get the grid point for the location
          const pointsResponse = await fetch(
            `https://api.weather.gov/points/${coords.lat},${coords.lon}`,
            { headers: { "User-Agent": "(Soft Girl Travels, esmeralakandis@soft-girl-living.com)" } }
          );
          
          if (!pointsResponse.ok) {
            throw new Error("Failed to get weather grid point");
          }
          
          const pointsData = await pointsResponse.json();
          const forecastUrl = pointsData.properties?.forecast;
          
          if (!forecastUrl) {
            throw new Error("No forecast URL available");
          }

          // Get the forecast
          const forecastResponse = await fetch(forecastUrl, {
            headers: { "User-Agent": "(Soft Girl Travels, esmeralakandis@soft-girl-living.com)" }
          });
          
          if (!forecastResponse.ok) {
            throw new Error("Failed to get forecast");
          }
          
          const forecastData = await forecastResponse.json();
          const currentPeriod = forecastData.properties?.periods?.[0];
          
          res.json({
            destination: req.params.destination,
            current: {
              temperature: currentPeriod?.temperature || 75,
              conditions: currentPeriod?.shortForecast || "Pleasant",
              humidity: 65,
              windSpeed: parseInt(currentPeriod?.windSpeed?.split(" ")[0]) || 10,
              windDirection: currentPeriod?.windDirection,
              icon: currentPeriod?.icon,
            },
            forecast: [],
            source: "NOAA/NWS"
          });
        } catch (weatherError) {
          // Fallback to simulated data if API fails
          const temp = destination.includes("hawaii") || destination.includes("maui") ? 78 : destination.includes("arizona") ? 85 : 72;
          const cond = destination.includes("hawaii") ? "Partly Cloudy with Tropical Breezes" : 
                       destination.includes("arizona") ? "Sunny and Warm" : "Pleasant Mountain Weather";
          res.json({
            destination: req.params.destination,
            current: {
              temperature: temp,
              conditions: cond,
              humidity: 60,
              windSpeed: 8,
            },
            forecast: [],
            source: "simulated"
          });
        }
      } else {
        // International destinations - simulated weather (NOAA doesn't cover these)
        const weatherData: Record<string, { temp: number; conditions: string }> = {
          "aruba": { temp: 84, conditions: "Sunny with Gentle Trade Winds" },
          "curacao": { temp: 82, conditions: "Warm with Light Clouds" },
          "bonaire": { temp: 83, conditions: "Clear Skies, Perfect for Diving" },
          "brazil": { temp: 79, conditions: "Warm and Humid, Beach Weather" },
          "rio": { temp: 79, conditions: "Sunny with Coastal Breeze" },
          "rio de janeiro": { temp: 79, conditions: "Sunny with Coastal Breeze" },
        };
        
        const data = weatherData[destination] || { temp: 75, conditions: "Pleasant" };
        
        res.json({
          destination: req.params.destination,
          current: {
            temperature: data.temp,
            conditions: data.conditions,
            humidity: 70,
            windSpeed: 12,
          },
          forecast: [],
          source: "simulated"
        });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weather data" });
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

  return httpServer;
}
