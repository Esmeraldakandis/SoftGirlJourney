import { type User, type InsertUser, type Tour, type Service, type Deal, type Testimonial, type GalleryImage, type Booking, type InsertBooking, bookings, users, surveySessions, surveyMessages, blogPosts, clients, clientTrips, tripDays, tripActivities, destinationVideos, affiliatePrograms, tripReminders, reminderConfigs, b2bLeads, leadPool, vendorContracts, dealPublisher, affiliateEvents, agentProfiles, agentMissions, tierHistory, actionLogs, type SurveySession, type InsertSurveySession, type SurveyMessage, type InsertSurveyMessage, type BlogPost, type InsertBlogPost, type Client, type InsertClient, type ClientTrip, type InsertClientTrip, type TripDay, type InsertTripDay, type TripActivity, type InsertTripActivity, type DestinationVideo, type InsertDestinationVideo, type AffiliateProgram, type InsertAffiliateProgram, type TripReminder, type InsertTripReminder, type ReminderConfig, type InsertReminderConfig, type B2bLead, type InsertB2bLead, type LeadPool, type InsertLeadPool, type VendorContract, type InsertVendorContract, type DealPublisherItem, type InsertDealPublisher, type AffiliateEvent, type InsertAffiliateEvent, type AgentProfile, type InsertAgentProfile, type AgentMission, type InsertAgentMission, type TierHistoryEntry, type InsertTierHistory, type ActionLogEntry, type InsertActionLog, PROMOTION_RULES, TIER_NAMES } from "@shared/schema";
import { randomUUID } from "crypto";
import { db, pool } from "./db";
import { eq, desc, asc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllAdminUsers(): Promise<User[]>;
  updateUserUsername(id: string, username: string): Promise<User | undefined>;
  getTours(): Promise<Tour[]>;
  getTourById(id: string): Promise<Tour | undefined>;
  getServices(): Promise<Service[]>;
  getDeals(): Promise<Deal[]>;
  getTestimonials(): Promise<Testimonial[]>;
  getGalleryImages(): Promise<GalleryImage[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingById(id: string): Promise<Booking | undefined>;
  getBookings(): Promise<Booking[]>;
  updateBookingPaymentStatus(id: string, status: string, stripeSessionId?: string): Promise<Booking | undefined>;
  updateBookingPayment(id: string, data: { stripeSessionId?: string; paymentStatus?: string }): Promise<Booking | undefined>;
  setUserAdmin(id: string, isAdmin: boolean): Promise<User | undefined>;
  // Survey methods
  createSurveySession(session: InsertSurveySession): Promise<SurveySession>;
  getSurveySession(id: string): Promise<SurveySession | undefined>;
  updateSurveySession(id: string, data: Partial<SurveySession>): Promise<SurveySession | undefined>;
  addSurveyMessage(message: InsertSurveyMessage): Promise<SurveyMessage>;
  getSurveyMessages(sessionId: string): Promise<SurveyMessage[]>;
  // Blog methods
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  getBlogPosts(status?: string): Promise<BlogPost[]>;
  getBlogPostById(id: string): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  updateBlogPost(id: string, data: Partial<BlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: string): Promise<boolean>;
  // Client methods
  createClient(client: InsertClient): Promise<Client>;
  getClients(): Promise<Client[]>;
  getClientById(id: string): Promise<Client | undefined>;
  getClientByEmail(email: string): Promise<Client | undefined>;
  updateClient(id: string, data: Partial<Client>): Promise<Client | undefined>;
  deleteClient(id: string): Promise<boolean>;
  // Trip planning methods
  createClientTrip(trip: InsertClientTrip): Promise<ClientTrip>;
  getClientTrips(clientId: string): Promise<ClientTrip[]>;
  getAllTrips(): Promise<ClientTrip[]>;
  getTripById(id: string): Promise<ClientTrip | undefined>;
  updateTrip(id: string, data: Partial<ClientTrip>): Promise<ClientTrip | undefined>;
  deleteTrip(id: string): Promise<boolean>;
  // Trip day methods
  createTripDay(day: InsertTripDay): Promise<TripDay>;
  getTripDays(tripId: string): Promise<TripDay[]>;
  updateTripDay(id: string, data: Partial<TripDay>): Promise<TripDay | undefined>;
  deleteTripDay(id: string): Promise<boolean>;
  // Trip activity methods
  createTripActivity(activity: InsertTripActivity): Promise<TripActivity>;
  getTripActivities(dayId: string): Promise<TripActivity[]>;
  updateTripActivity(id: string, data: Partial<TripActivity>): Promise<TripActivity | undefined>;
  deleteTripActivity(id: string): Promise<boolean>;
  // Destination video methods
  getDestinationVideos(): Promise<DestinationVideo[]>;
  getDestinationVideo(destination: string): Promise<DestinationVideo | undefined>;
  upsertDestinationVideo(video: InsertDestinationVideo): Promise<DestinationVideo>;
  // Affiliate program methods
  getAffiliatePrograms(): Promise<AffiliateProgram[]>;
  getAffiliateProgramById(id: string): Promise<AffiliateProgram | undefined>;
  createAffiliateProgram(program: InsertAffiliateProgram): Promise<AffiliateProgram>;
  updateAffiliateProgram(id: string, data: Partial<AffiliateProgram>): Promise<AffiliateProgram | undefined>;
  deleteAffiliateProgram(id: string): Promise<boolean>;
  // Reminder methods
  getTripReminders(tripId?: string): Promise<TripReminder[]>;
  getTripReminderById(id: string): Promise<TripReminder | undefined>;
  createTripReminder(reminder: InsertTripReminder): Promise<TripReminder>;
  updateTripReminder(id: string, data: Partial<TripReminder>): Promise<TripReminder | undefined>;
  deleteTripReminder(id: string): Promise<boolean>;
  getPendingReminders(): Promise<TripReminder[]>;
  // Reminder config methods
  getReminderConfigs(): Promise<ReminderConfig[]>;
  getReminderConfigById(id: string): Promise<ReminderConfig | undefined>;
  createReminderConfig(config: InsertReminderConfig): Promise<ReminderConfig>;
  updateReminderConfig(id: string, data: Partial<ReminderConfig>): Promise<ReminderConfig | undefined>;
  deleteReminderConfig(id: string): Promise<boolean>;
  // B2B Lead methods
  getB2bLeads(filters?: { source?: string; status?: string; minScore?: number }): Promise<B2bLead[]>;
  getB2bLeadById(id: string): Promise<B2bLead | undefined>;
  createB2bLead(lead: InsertB2bLead): Promise<B2bLead>;
  createB2bLeads(leads: InsertB2bLead[]): Promise<B2bLead[]>;
  updateB2bLead(id: string, data: Partial<B2bLead>): Promise<B2bLead | undefined>;
  deleteB2bLead(id: string): Promise<boolean>;
  getB2bLeadStats(): Promise<{ total: number; bySource: Record<string, number>; byStatus: Record<string, number>; avgScore: number }>;
  // Lead Pool methods
  getLeadPool(filters?: { status?: string; source?: string; priority?: string }): Promise<LeadPool[]>;
  getLeadById(id: string): Promise<LeadPool | undefined>;
  createLead(lead: InsertLeadPool): Promise<LeadPool>;
  updateLead(id: string, data: Partial<LeadPool>): Promise<LeadPool | undefined>;
  deleteLead(id: string): Promise<boolean>;
  // Vendor Contract methods
  getVendorContracts(filters?: { status?: string; vendorType?: string }): Promise<VendorContract[]>;
  getVendorById(id: string): Promise<VendorContract | undefined>;
  createVendorContract(vendor: InsertVendorContract): Promise<VendorContract>;
  updateVendorContract(id: string, data: Partial<VendorContract>): Promise<VendorContract | undefined>;
  deleteVendorContract(id: string): Promise<boolean>;
  // Deal Publisher methods
  getDealPublisher(filters?: { status?: string; dealType?: string }): Promise<DealPublisherItem[]>;
  getDealById(id: string): Promise<DealPublisherItem | undefined>;
  createDeal(deal: InsertDealPublisher): Promise<DealPublisherItem>;
  updateDeal(id: string, data: Partial<DealPublisherItem>): Promise<DealPublisherItem | undefined>;
  deleteDeal(id: string): Promise<boolean>;
  // Affiliate Event methods
  createAffiliateEvent(event: InsertAffiliateEvent): Promise<AffiliateEvent>;
  getAffiliateEvents(affiliateProgramId?: string): Promise<AffiliateEvent[]>;
  // Agent Tier System — Crystal's Big Cat Promotion Engine
  getAgentProfile(userId: string): Promise<AgentProfile | undefined>;
  getAllAgentProfiles(): Promise<AgentProfile[]>;
  upsertAgentProfile(userId: string, data: Partial<InsertAgentProfile>): Promise<AgentProfile>;
  getAgentMissions(agentId: string): Promise<AgentMission[]>;
  createAgentMission(mission: InsertAgentMission): Promise<AgentMission>;
  updateAgentMission(id: string, data: Partial<AgentMission>): Promise<AgentMission | undefined>;
  deleteAgentMission(id: string): Promise<boolean>;
  getTierHistory(agentId: string): Promise<TierHistoryEntry[]>;
  createTierHistory(entry: InsertTierHistory): Promise<TierHistoryEntry>;
  getActionLogs(agentId: string): Promise<ActionLogEntry[]>;
  createActionLog(log: InsertActionLog): Promise<ActionLogEntry>;
  computeAgentStats(agentId: string): Promise<{ totalMissions: number; activeMissions: number; successRate30d: number; avgRating30d: number; successRate90d: number }>;
  evaluateAndUpdateTier(agentId: string): Promise<{ promoted: boolean; fromTier?: number; toTier?: number; toTierName?: string; reason?: string }>;
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tours: Tour[];
  private services: Service[];
  private deals: Deal[];
  private testimonials: Testimonial[];
  private galleryImages: GalleryImage[];
  sessionStore: session.Store;

  constructor() {
    this.users = new Map();
    this.sessionStore = new PostgresSessionStore({ pool, createTableIfMissing: true });
    this.tours = [
      {
        id: "1",
        name: "Arizona Desert Escape",
        location: "Arizona, USA",
        image: "/attached_assets/stock_images/stunning_arizona_sed_43832611.jpg",
        price: 1200,
        duration: "5 Days",
        maxPeople: 12,
        category: "desert",
        description: "Explore the stunning red rocks of Sedona, the majestic Grand Canyon, and experience the magic of Arizona's desert landscapes. Perfect for adventurous souls seeking natural beauty.",
        dates: "June 25-30, 2026",
        highlights: [
          "Witness the Grand Canyon at sunrise",
          "Explore Sedona's red rock formations",
          "Jeep tour through the desert",
          "Stargazing in the dark sky preserve",
          "Native American cultural experience"
        ],
        itinerary: [
          { day: 1, title: "Arrival in Phoenix", description: "Welcome to Arizona! Airport pickup and transfer to Sedona. Evening sunset viewing at Cathedral Rock." },
          { day: 2, title: "Sedona Adventure", description: "Morning hike through red rock trails. Afternoon jeep tour. Evening spa time at resort." },
          { day: 3, title: "Grand Canyon Day", description: "Full day at the Grand Canyon. South Rim exploration. Sunset picnic with champagne." },
          { day: 4, title: "Desert Exploration", description: "Visit Antelope Canyon. Horseshoe Bend photography. Evening stargazing tour." },
          { day: 5, title: "Farewell Phoenix", description: "Morning at leisure. Transfer to Phoenix. Farewell brunch." }
        ],
        inclusions: [
          "Boutique resort accommodation",
          "Daily breakfast and select meals",
          "All tours and activities",
          "Private transfers",
          "Professional guide"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Personal expenses",
          "Gratuities"
        ]
      },
      {
        id: "2",
        name: "North Carolina Mountains",
        location: "North Carolina, USA",
        image: "/attached_assets/stock_images/blue_ridge_mountains_48ccfeb2.jpg",
        price: 950,
        duration: "4 Days",
        maxPeople: 15,
        category: "mountain",
        description: "Discover the breathtaking Blue Ridge Mountains with scenic drives, charming mountain towns, and peaceful nature retreats. A perfect getaway for relaxation and adventure.",
        dates: "July 23-27, 2025",
        highlights: [
          "Drive the Blue Ridge Parkway",
          "Explore charming Asheville",
          "Visit the Biltmore Estate",
          "Waterfall hikes",
          "Local craft brewery tour"
        ],
        itinerary: [
          { day: 1, title: "Welcome to Asheville", description: "Arrive in Asheville. Check into mountain lodge. Evening downtown exploration and dinner." },
          { day: 2, title: "Biltmore & Breweries", description: "Morning tour of Biltmore Estate. Afternoon craft brewery hop. Farm-to-table dinner." },
          { day: 3, title: "Blue Ridge Adventure", description: "Scenic Blue Ridge Parkway drive. Waterfall hike. Picnic lunch with mountain views." },
          { day: 4, title: "Relaxation & Farewell", description: "Morning spa treatment. Brunch in downtown Asheville. Airport transfer." }
        ],
        inclusions: [
          "Mountain lodge accommodation",
          "Daily breakfast",
          "Biltmore Estate tickets",
          "Brewery tour",
          "All transfers"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Lunch and dinner (unless specified)",
          "Personal expenses"
        ]
      },
      {
        id: "3",
        name: "Hawaii Island Hopper",
        location: "Hawaii, USA",
        image: "/attached_assets/stock_images/hawaii_north_shore_o_42527f24.jpg",
        price: 2800,
        duration: "7 Days",
        maxPeople: 10,
        category: "beach",
        description: "Experience the best of Hawaii with this dual-island adventure! Start on O'ahu's legendary North Shore, then fly to Maui for tropical paradise. Surf, hike, and soak in aloha vibes.",
        dates: "September 1-8, 2026",
        highlights: [
          "Surf lessons on the North Shore",
          "Snorkel with sea turtles",
          "Drive the Road to Hana",
          "Watch sunrise at Haleakala",
          "Traditional luau experience"
        ],
        itinerary: [
          { day: 1, title: "Aloha O'ahu!", description: "Arrive in Honolulu. Transfer to North Shore. Welcome dinner at sunset." },
          { day: 2, title: "North Shore Surf", description: "Morning surf lessons. Afternoon exploring Haleiwa town. Shrimp truck lunch." },
          { day: 3, title: "O'ahu Adventures", description: "Snorkeling tour. Visit Pearl Harbor. Evening luau." },
          { day: 4, title: "Fly to Maui", description: "Inter-island flight to Maui. Afternoon beach time. Sunset dinner in Lahaina." },
          { day: 5, title: "Road to Hana", description: "Full day Road to Hana adventure. Waterfalls, black sand beach, and tropical gardens." },
          { day: 6, title: "Haleakala Sunrise", description: "Early morning sunrise at Haleakala. Afternoon spa and relaxation. Farewell dinner." },
          { day: 7, title: "Mahalo & Departure", description: "Morning at leisure. Transfer to airport. A hui hou (until we meet again)!" }
        ],
        inclusions: [
          "Beachfront resort accommodation (both islands)",
          "Daily breakfast",
          "Inter-island flight",
          "Surf lessons and snorkel tour",
          "Luau experience",
          "All transfers"
        ],
        exclusions: [
          "Flights to/from Hawaii",
          "Travel insurance",
          "Some meals",
          "Personal expenses"
        ]
      },
      {
        id: "4",
        name: "ABC Islands Caribbean",
        location: "Aruba, Curacao & Bonaire",
        image: "/attached_assets/stock_images/aruba_caribbean_crys_49ab3d87.jpg",
        price: 3200,
        duration: "10 Days",
        maxPeople: 12,
        category: "beach",
        description: "Island hop through the stunning ABC Islands! Explore Aruba's white beaches, Curacao's colorful architecture, and Bonaire's world-class diving. The ultimate Caribbean adventure.",
        dates: "November 4-14, 2026",
        highlights: [
          "Flamingo Beach in Aruba",
          "Colorful Willemstad in Curacao",
          "World-class diving in Bonaire",
          "Island hopping by ferry",
          "Caribbean cuisine experiences"
        ],
        itinerary: [
          { day: 1, title: "Welcome to Aruba", description: "Arrive in Aruba. Check into beachfront resort. Welcome cocktails at sunset." },
          { day: 2, title: "Aruba Beach Day", description: "Visit Flamingo Beach. Natural pool adventure. Romantic dinner on the beach." },
          { day: 3, title: "Aruba Exploration", description: "Arikok National Park jeep tour. Cave exploration. Evening casino outing." },
          { day: 4, title: "Ferry to Curacao", description: "Morning ferry to Curacao. Afternoon exploring Willemstad's colorful streets." },
          { day: 5, title: "Curacao Culture", description: "Blue Curacao liqueur tasting. Beach hopping. Dutch colonial architecture tour." },
          { day: 6, title: "Curacao Adventure", description: "Snorkeling at hidden beaches. Floating market visit. Seafood dinner." },
          { day: 7, title: "Ferry to Bonaire", description: "Morning ferry to Bonaire. Afternoon dive or snorkel session." },
          { day: 8, title: "Bonaire Diving", description: "Full day of diving or snorkeling at pristine reefs. Evening flamingo watching." },
          { day: 9, title: "Bonaire Relaxation", description: "Morning kayaking. Afternoon spa. Farewell dinner under the stars." },
          { day: 10, title: "Departure", description: "Transfer to airport. Farewell to the islands!" }
        ],
        inclusions: [
          "Beachfront accommodation on all islands",
          "Daily breakfast",
          "Inter-island ferry tickets",
          "Diving/snorkeling equipment",
          "All tours and activities",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Most meals",
          "Personal expenses"
        ]
      },
      {
        id: "5",
        name: "Brazil New Year's",
        location: "Rio de Janeiro, Brazil",
        image: "/attached_assets/stock_images/rio_de_janeiro_brazi_5fdcfab0.jpg",
        price: 2500,
        duration: "7 Days",
        maxPeople: 15,
        category: "beach",
        description: "Ring in the New Year Brazilian style! Experience Rio's famous Copacabana Beach NYE celebration, explore stunning beaches, and dance to samba rhythms. An unforgettable celebration!",
        dates: "December 30, 2025 - January 6, 2026",
        highlights: [
          "NYE on Copacabana Beach",
          "Christ the Redeemer at sunrise",
          "Sugarloaf Mountain cable car",
          "Samba dance lesson",
          "Ipanema Beach sunset"
        ],
        itinerary: [
          { day: 1, title: "Welcome to Rio!", description: "Arrive in Rio. Transfer to Copacabana hotel. Evening beach walk and welcome dinner." },
          { day: 2, title: "Christ & Culture", description: "Early morning visit to Christ the Redeemer. Afternoon samba lesson. Brazilian BBQ dinner." },
          { day: 3, title: "NYE Prep", description: "Sugarloaf Mountain. Shopping for white NYE outfit. Pre-NYE party." },
          { day: 4, title: "New Year's Eve!", description: "Beach day. NYE celebration on Copacabana with fireworks and champagne toast!" },
          { day: 5, title: "Recovery Day", description: "Late start. Brunch. Afternoon at Ipanema Beach. Relaxed evening." },
          { day: 6, title: "Rio Exploration", description: "Santa Teresa neighborhood. Street art tour. Farewell dinner with live music." },
          { day: 7, title: "Tchau Rio!", description: "Morning at leisure. Airport transfer. Until next time!" }
        ],
        inclusions: [
          "Beachfront hotel in Copacabana",
          "Daily breakfast",
          "NYE celebration package",
          "All tours and activities",
          "Samba lesson",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Most meals",
          "Personal expenses"
        ]
      },
      {
        id: "6",
        name: "Maui Paradise",
        location: "Maui, Hawaii",
        image: "/attached_assets/stock_images/maui_hawaii_gorgeous_8a1dc102.jpg",
        price: 1800,
        duration: "4 Days",
        maxPeople: 10,
        category: "beach",
        description: "Experience Maui's magical beaches, the Road to Hana, and stunning sunsets. Perfect for those seeking tropical relaxation and natural beauty in paradise.",
        dates: "September 4-8, 2026",
        highlights: [
          "Road to Hana adventure",
          "Haleakala sunrise",
          "Whale watching (seasonal)",
          "Snorkeling at Molokini",
          "Beach yoga sessions"
        ],
        itinerary: [
          { day: 1, title: "Aloha Maui!", description: "Arrive in Maui. Transfer to resort. Beach yoga. Welcome dinner." },
          { day: 2, title: "Road to Hana", description: "Full day Road to Hana. Waterfalls, bamboo forest, and fresh banana bread." },
          { day: 3, title: "Ocean & Mountain", description: "Morning snorkel at Molokini Crater. Afternoon relaxation. Sunset at Haleakala." },
          { day: 4, title: "Beach & Departure", description: "Morning beach time. Brunch. Transfer to airport." }
        ],
        inclusions: [
          "Beachfront resort",
          "Daily breakfast",
          "Road to Hana tour",
          "Snorkel excursion",
          "Beach yoga",
          "Airport transfers"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Some meals",
          "Personal expenses"
        ]
      },
      {
        id: "7",
        name: "Jamaica Reggae & Beaches",
        location: "Ocho Rios & Montego Bay, Jamaica",
        image: "/attached_assets/stock_images/tropical_island_ocea_6560af18.jpg",
        price: 1650,
        duration: "5 nights / 6 days",
        maxPeople: 20,
        category: "beach",
        description: "Feel the rhythm of the islands on this vibrant Jamaica escape. Explore Dunn's River Falls, relax on Doctor's Cave Beach, and vibe with the laid-back Jamaican culture. All-inclusive resort options available.",
        dates: "August 10-16, 2026",
        highlights: [
          "Climb Dunn's River Falls",
          "Doctor's Cave Beach, Montego Bay",
          "Jerk chicken at roadside spots",
          "Catamaran sunset cruise",
          "Blue Lagoon swim"
        ],
        itinerary: [
          { day: 1, title: "Welcome to Jamaica!", description: "Arrive in Montego Bay. Transfer to resort. Welcome rum punch and beach time." },
          { day: 2, title: "Ocho Rios Adventure", description: "Dunn's River Falls climb. Mystic Mountain bobsled. Seafood lunch." },
          { day: 3, title: "Blue Lagoon Day", description: "Visit the stunning Blue Lagoon. Swim, float, and soak in paradise." },
          { day: 4, title: "Catamaran & Snorkel", description: "Catamaran party cruise. Snorkeling at coral reefs. Sunset on the water." },
          { day: 5, title: "Local Culture Day", description: "Bob Marley Nine Mile tour. Jerk chicken lunch. Evening reggae concert." },
          { day: 6, title: "Farewell Jamaica", description: "Beach morning. Souvenir shopping. Airport transfer. One love!" }
        ],
        inclusions: [
          "Resort accommodation",
          "Daily breakfast",
          "Dunn's River Falls & Blue Lagoon tours",
          "Catamaran cruise",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Most meals",
          "Personal expenses"
        ]
      },
      {
        id: "8",
        name: "Punta Cana Paradise",
        location: "Bávaro Beach, Dominican Republic",
        image: "/attached_assets/stock_images/aruba_caribbean_crys_49ab3d87.jpg",
        price: 1950,
        duration: "6 nights / 7 days",
        maxPeople: 30,
        category: "beach",
        featured: true,
        description: "The all-inclusive dream. Palm-lined beaches, turquoise water, world-class resorts, and the best Dominican food. This is the Caribbean vacation everyone talks about — and it delivers every time.",
        dates: "October 5-12, 2026",
        highlights: [
          "Bávaro Beach (top-rated in the Caribbean)",
          "Saona Island boat trip",
          "All-inclusive 5-star resort",
          "Catamaran to natural pools",
          "Dominican merengue night"
        ],
        itinerary: [
          { day: 1, title: "¡Bienvenidos!", description: "Arrive and check into your all-inclusive resort. Poolside cocktails welcome." },
          { day: 2, title: "Beach & Pool Day", description: "Bávaro Beach morning. Pool time. Resort dining and nightlife." },
          { day: 3, title: "Saona Island", description: "Full-day catamaran trip to Saona Island. Natural pools and beach BBQ." },
          { day: 4, title: "Adventure Day", description: "ATV jungle tour or quad bikes. Zip-lining. Cenote swim." },
          { day: 5, title: "Relaxation Day", description: "Spa day at the resort. Yoga on the beach. Sunset cocktails." },
          { day: 6, title: "Culture Night", description: "Local market visit. Merengue dance lesson. Farewell dinner." },
          { day: 7, title: "Adiós Paradise", description: "Final beach morning. Airport transfer." }
        ],
        inclusions: [
          "All-inclusive 5-star resort",
          "All meals, drinks & entertainment",
          "Saona Island day trip",
          "Adventure activity of choice",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Personal expenses",
          "Gratuities"
        ]
      },
      {
        id: "9",
        name: "Paris — City of Love",
        location: "Paris, France",
        image: "/attached_assets/stock_images/cultural_tour_local__4f9a3b37.jpg",
        price: 3400,
        duration: "7 nights / 8 days",
        maxPeople: 16,
        category: "city",
        description: "Stroll along the Seine, visit the Eiffel Tower at sunset, sip café au lait in charming bistros, and discover why Paris is the world's most romantic — and iconic — destination.",
        dates: "May 1-9, 2027",
        highlights: [
          "Eiffel Tower sunrise visit",
          "Louvre Museum private morning",
          "Versailles day trip",
          "Seine River dinner cruise",
          "Champagne tasting in Montmartre"
        ],
        itinerary: [
          { day: 1, title: "Bonjour Paris!", description: "Arrive at CDG. Transfer to boutique hotel in Le Marais. Evening stroll and welcome dinner." },
          { day: 2, title: "Icons of Paris", description: "Eiffel Tower. Champs-Élysées. Arc de Triomphe. Seine dinner cruise." },
          { day: 3, title: "Art & Culture", description: "Louvre morning visit. Lunch in Tuileries Garden. Musée d'Orsay afternoon." },
          { day: 4, title: "Versailles Day Trip", description: "Full day at Palace of Versailles. Gardens, Hall of Mirrors, Grand Canal." },
          { day: 5, title: "Montmartre & Sacré-Cœur", description: "Wander Montmartre. Sacré-Cœur views. Artist quarter. Champagne tasting." },
          { day: 6, title: "Shopping Day", description: "Galeries Lafayette. Le Marais boutiques. Cooking class in the afternoon." },
          { day: 7, title: "Hidden Paris", description: "Canal Saint-Martin walk. Covered passages. Final Eiffel Tower night view." },
          { day: 8, title: "Au Revoir!", description: "Morning at leisure. CDG transfer. À bientôt!" }
        ],
        inclusions: [
          "Boutique hotel in Le Marais",
          "Daily breakfast",
          "Versailles entry",
          "Seine dinner cruise",
          "Cooking class",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Most meals",
          "Personal expenses"
        ]
      },
      {
        id: "10",
        name: "Bali Soul Retreat",
        location: "Ubud & Seminyak, Bali",
        image: "/attached_assets/stock_images/stunning_arizona_sed_43832611.jpg",
        price: 2100,
        duration: "8 nights / 9 days",
        maxPeople: 14,
        category: "wellness",
        featured: true,
        description: "Find your center in the Island of the Gods. Rice terraces, Balinese healing ceremonies, world-class spa treatments, and the most photogenic sunsets on earth. A trip for the soul.",
        dates: "March 7-16, 2027",
        highlights: [
          "Tegalalang Rice Terraces sunrise",
          "Balinese healing ceremony",
          "Mount Batur sunrise hike",
          "Water temple blessing",
          "World-class spa & yoga retreat"
        ],
        itinerary: [
          { day: 1, title: "Arrive in Ubud", description: "Arrive in Bali. Transfer to Ubud jungle villa. Welcome ceremony and dinner." },
          { day: 2, title: "Rice Terraces & Temples", description: "Sunrise at Tegalalang. Temple visits. Afternoon cooking class." },
          { day: 3, title: "Healing Day", description: "Balinese medicine woman ceremony. Spa half-day. Yoga sunset session." },
          { day: 4, title: "Mount Batur Sunrise", description: "Pre-dawn hike up Mount Batur. Sunrise breakfast at the summit." },
          { day: 5, title: "Sacred Water", description: "Tirta Empul water temple blessing. Scenic drive to Seminyak." },
          { day: 6, title: "Seminyak Beach", description: "Check into beachfront villa. Sunset at Ku De Ta. Seafood dinner." },
          { day: 7, title: "Beach & Spa Day", description: "Morning surf lesson. Afternoon at Potato Head Beach Club. Sunset Tanah Lot." },
          { day: 8, title: "Final Day", description: "Spa morning. Souvenir shopping. Farewell dinner." },
          { day: 9, title: "Sampai Jumpa!", description: "Transfer to Ngurah Rai Airport. Farewell beautiful Bali!" }
        ],
        inclusions: [
          "Jungle villa in Ubud + beachfront villa in Seminyak",
          "Daily breakfast",
          "Healing ceremony & water blessing",
          "Mount Batur sunrise hike",
          "Yoga & spa sessions",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Most meals",
          "Personal expenses"
        ]
      }
    ];
    this.services = [
      {
        id: "1",
        title: "Medical Support",
        description: "We manage planning and booking for your adventure. Our services ensure a smooth travel experience with comprehensive medical support.",
        image: "/attached_assets/stock_images/medical_travel_healt_8fddcdd5.jpg"
      },
      {
        id: "2",
        title: "Cultural Tours",
        description: "We handle the planning and booking for your adventure, ensuring every detail is covered for a seamless cultural travel experience.",
        image: "/attached_assets/stock_images/cultural_tour_local__4f9a3b37.jpg"
      },
      {
        id: "3",
        title: "Honeymoon Planning",
        description: "Let us take care of your romantic adventure planning and bookings, so you can enjoy a hassle-free honeymoon journey.",
        image: "/attached_assets/stock_images/luxury_honeymoon_cou_14a1a967.jpg"
      }
    ];
    this.deals = [
      {
        id: "1",
        title: "Get 30% Discounts for Previous Travelers",
        description: "Enjoy a 30% discount on exclusive travel packages for our valued travelers. Whether you want early bird specials or last-minute adventures, we have the perfect deal for you!",
        discount: 30,
        targetAudience: "Previous Travelers",
        icon: "repeat"
      },
      {
        id: "2",
        title: "Get 24% Discounts for Group Travelers",
        description: "Take advantage of a fantastic 24% discount on our exclusive group travel packages! Whether you're planning a fun getaway with friends or a family reunion, we have the ideal offers.",
        discount: 24,
        targetAudience: "Group Travelers",
        icon: "users"
      },
      {
        id: "3",
        title: "Get 25% Exclusive Discounts for Couples",
        description: "Enjoy an exclusive 25% discount on our specially curated travel packages for couples! Whether you're looking for a romantic escape or a cozy weekend getaway.",
        discount: 25,
        targetAudience: "Couples",
        icon: "heart"
      }
    ];
    this.testimonials = [
      {
        id: "1",
        name: "Jasmine R.",
        role: "Booked the Aruba ABC Islands Package",
        image: "/attached_assets/stock_images/woman_portrait_profe_5b5927c2.jpg",
        content: "Esmeralda planned the most perfect girls trip to Aruba for my birthday. Every hotel, every activity — it was EXACTLY what I pictured in my head. The personalized itinerary was insane. I've already referred 3 friends!"
      },
      {
        id: "2",
        name: "Monique T.",
        role: "Solo traveler — Hawaii Island Hopper",
        image: "/attached_assets/stock_images/woman_portrait_profe_4cbd040f.jpg",
        content: "I was terrified to travel solo but Soft Girl Travels made me feel so taken care of. Esmeralda checked in on me throughout the trip and her recommendations were flawless. Hawaii was a dream."
      },
      {
        id: "3",
        name: "Brittany & Kevin H.",
        role: "Honeymoon — Maui Paradise",
        image: "/attached_assets/stock_images/luxury_honeymoon_cou_14a1a967.jpg",
        content: "Our honeymoon in Maui was beyond anything we imagined. Every restaurant, every activity, the hotel upgrade — all arranged by Esmeralda. We keep saying it was the best week of our lives."
      },
      {
        id: "4",
        name: "Danielle M.",
        role: "Girls Trip — Punta Cana",
        image: "/attached_assets/stock_images/woman_portrait_profe_5f340182.jpg",
        content: "7 girls, 7 days in Punta Cana — not a single argument because everything was handled. I didn't have to think about anything. The Saona Island boat trip alone was worth every penny. 10/10 would book again."
      },
      {
        id: "5",
        name: "Aisha J.",
        role: "Booked the Arizona Desert Escape",
        image: "/attached_assets/stock_images/woman_portrait_profe_4cbd040f.jpg",
        content: "I had never done a desert trip before but Esmeralda sold me on Sedona and I'm SO glad she did. The jeep tour, the stargazing, the Grand Canyon at sunrise — I was in tears. Absolutely life-changing."
      },
      {
        id: "6",
        name: "Tasha W.",
        role: "Repeat client — 3 trips booked",
        image: "/attached_assets/stock_images/woman_portrait_profe_5b5927c2.jpg",
        content: "I've booked three trips through Soft Girl Travels and every single one has exceeded my expectations. Esmeralda just GETS what I want. She's not a travel agent, she's a vibe curator. My forever travel planner."
      }
    ];
    this.galleryImages = [
      { id: "1", src: "/attached_assets/stock_images/stunning_arizona_sed_43832611.jpg", alt: "Arizona Sedona Red Rocks", category: "desert" },
      { id: "2", src: "/attached_assets/stock_images/stunning_arizona_sed_f2d95951.jpg", alt: "Arizona Desert Sunset", category: "desert" },
      { id: "3", src: "/attached_assets/stock_images/blue_ridge_mountains_48ccfeb2.jpg", alt: "Blue Ridge Mountains", category: "mountain" },
      { id: "4", src: "/attached_assets/stock_images/blue_ridge_mountains_706bc2a3.jpg", alt: "Asheville Mountain Vista", category: "mountain" },
      { id: "5", src: "/attached_assets/stock_images/hawaii_north_shore_o_42527f24.jpg", alt: "O'ahu North Shore Paradise", category: "beach" },
      { id: "6", src: "/attached_assets/stock_images/hawaii_north_shore_o_6cb4d40e.jpg", alt: "Hawaii Tropical Ocean", category: "beach" },
      { id: "7", src: "/attached_assets/stock_images/maui_hawaii_gorgeous_8a1dc102.jpg", alt: "Maui Sunset Beach", category: "beach" },
      { id: "8", src: "/attached_assets/stock_images/maui_hawaii_gorgeous_69837b8f.jpg", alt: "Maui Paradise", category: "beach" },
      { id: "9", src: "/attached_assets/stock_images/aruba_caribbean_crys_49ab3d87.jpg", alt: "Aruba Crystal Waters", category: "beach" },
      { id: "10", src: "/attached_assets/stock_images/aruba_caribbean_crys_5d47f59a.jpg", alt: "Caribbean Paradise", category: "beach" },
      { id: "11", src: "/attached_assets/stock_images/rio_de_janeiro_brazi_5fdcfab0.jpg", alt: "Rio de Janeiro View", category: "beach" },
      { id: "12", src: "/attached_assets/stock_images/rio_de_janeiro_brazi_8999ab00.jpg", alt: "Copacabana Beach", category: "beach" },
      { id: "13", src: "/attached_assets/stock_images/bali_indonesia_tropi_38c1e002.jpg", alt: "Bali Tropical Paradise", category: "wellness" },
      { id: "14", src: "/attached_assets/stock_images/paris_france_eiffel__40bc7135.jpg", alt: "Paris Eiffel Tower", category: "city" },
      { id: "15", src: "/attached_assets/stock_images/tropical_beach_parad_d9e768f3.jpg", alt: "Punta Cana Beach", category: "beach" },
      { id: "16", src: "/attached_assets/stock_images/tropical_island_ocea_6560af18.jpg", alt: "Jamaica Island Waters", category: "beach" },
      { id: "17", src: "/attached_assets/stock_images/cultural_tour_local__2058fc6a.jpg", alt: "Cultural Discovery Tour", category: "cultural" },
      { id: "18", src: "/attached_assets/stock_images/cultural_tour_museum_15cb746b.jpg", alt: "Museum Cultural Experience", category: "cultural" }
    ];
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllAdminUsers(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isAdmin, true));
  }

  async updateUserUsername(id: string, username: string): Promise<User | undefined> {
    const [user] = await db.update(users).set({ username }).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async getTours(): Promise<Tour[]> {
    return this.tours;
  }

  async getTourById(id: string): Promise<Tour | undefined> {
    return this.tours.find(tour => tour.id === id);
  }

  async getServices(): Promise<Service[]> {
    return this.services;
  }

  async getDeals(): Promise<Deal[]> {
    return this.deals;
  }

  async getTestimonials(): Promise<Testimonial[]> {
    return this.testimonials;
  }

  async getGalleryImages(): Promise<GalleryImage[]> {
    return this.galleryImages;
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db.insert(bookings).values(insertBooking).returning();
    return booking;
  }

  async getBookingById(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings);
  }

  async updateBookingPaymentStatus(id: string, status: string, stripeSessionId?: string): Promise<Booking | undefined> {
    const updateData: Partial<Booking> = { paymentStatus: status };
    if (stripeSessionId) {
      updateData.stripeSessionId = stripeSessionId;
    }
    const [booking] = await db.update(bookings).set(updateData).where(eq(bookings.id, id)).returning();
    return booking || undefined;
  }

  async updateBookingPayment(id: string, data: { stripeSessionId?: string; paymentStatus?: string }): Promise<Booking | undefined> {
    const updateData: Partial<Booking> = {};
    if (data.paymentStatus) {
      updateData.paymentStatus = data.paymentStatus;
    }
    if (data.stripeSessionId) {
      updateData.stripeSessionId = data.stripeSessionId;
    }
    const [booking] = await db.update(bookings).set(updateData).where(eq(bookings.id, id)).returning();
    return booking || undefined;
  }

  async setUserAdmin(id: string, isAdmin: boolean): Promise<User | undefined> {
    const [user] = await db.update(users).set({ isAdmin }).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  // Survey methods
  async createSurveySession(sessionData: InsertSurveySession): Promise<SurveySession> {
    const [session] = await db.insert(surveySessions).values(sessionData).returning();
    return session;
  }

  async getSurveySession(id: string): Promise<SurveySession | undefined> {
    const [session] = await db.select().from(surveySessions).where(eq(surveySessions.id, id));
    return session || undefined;
  }

  async updateSurveySession(id: string, data: Partial<SurveySession>): Promise<SurveySession | undefined> {
    const [session] = await db.update(surveySessions).set(data).where(eq(surveySessions.id, id)).returning();
    return session || undefined;
  }

  async addSurveyMessage(message: InsertSurveyMessage): Promise<SurveyMessage> {
    const [msg] = await db.insert(surveyMessages).values(message).returning();
    return msg;
  }

  async getSurveyMessages(sessionId: string): Promise<SurveyMessage[]> {
    return await db.select().from(surveyMessages).where(eq(surveyMessages.sessionId, sessionId)).orderBy(surveyMessages.createdAt);
  }

  // Blog methods
  async createBlogPost(post: InsertBlogPost): Promise<BlogPost> {
    const [blogPost] = await db.insert(blogPosts).values(post).returning();
    return blogPost;
  }

  async getBlogPosts(status?: string): Promise<BlogPost[]> {
    if (status) {
      return await db.select().from(blogPosts).where(eq(blogPosts.status, status)).orderBy(desc(blogPosts.createdAt));
    }
    return await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPostById(id: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post || undefined;
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug));
    return post || undefined;
  }

  async updateBlogPost(id: string, data: Partial<BlogPost>): Promise<BlogPost | undefined> {
    const [post] = await db.update(blogPosts).set({ ...data, updatedAt: new Date() }).where(eq(blogPosts.id, id)).returning();
    return post || undefined;
  }

  async deleteBlogPost(id: string): Promise<boolean> {
    const result = await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return true;
  }

  // Client methods
  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async getClientById(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async getClientByEmail(email: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.email, email));
    return client || undefined;
  }

  async updateClient(id: string, data: Partial<Client>): Promise<Client | undefined> {
    const [client] = await db.update(clients).set({ ...data, updatedAt: new Date() }).where(eq(clients.id, id)).returning();
    return client || undefined;
  }

  async deleteClient(id: string): Promise<boolean> {
    await db.delete(clients).where(eq(clients.id, id));
    return true;
  }

  // Trip planning methods
  async createClientTrip(trip: InsertClientTrip): Promise<ClientTrip> {
    const [newTrip] = await db.insert(clientTrips).values(trip).returning();
    return newTrip;
  }

  async getClientTrips(clientId: string): Promise<ClientTrip[]> {
    return await db.select().from(clientTrips).where(eq(clientTrips.clientId, clientId)).orderBy(desc(clientTrips.createdAt));
  }

  async getAllTrips(): Promise<ClientTrip[]> {
    return await db.select().from(clientTrips).orderBy(desc(clientTrips.createdAt));
  }

  async getTripById(id: string): Promise<ClientTrip | undefined> {
    const [trip] = await db.select().from(clientTrips).where(eq(clientTrips.id, id));
    return trip || undefined;
  }

  async updateTrip(id: string, data: Partial<ClientTrip>): Promise<ClientTrip | undefined> {
    const [trip] = await db.update(clientTrips).set({ ...data, updatedAt: new Date() }).where(eq(clientTrips.id, id)).returning();
    return trip || undefined;
  }

  async deleteTrip(id: string): Promise<boolean> {
    await db.delete(clientTrips).where(eq(clientTrips.id, id));
    return true;
  }

  // Trip day methods
  async createTripDay(day: InsertTripDay): Promise<TripDay> {
    const [newDay] = await db.insert(tripDays).values(day).returning();
    return newDay;
  }

  async getTripDays(tripId: string): Promise<TripDay[]> {
    return await db.select().from(tripDays).where(eq(tripDays.tripId, tripId)).orderBy(asc(tripDays.dayNumber));
  }

  async updateTripDay(id: string, data: Partial<TripDay>): Promise<TripDay | undefined> {
    const [day] = await db.update(tripDays).set(data).where(eq(tripDays.id, id)).returning();
    return day || undefined;
  }

  async deleteTripDay(id: string): Promise<boolean> {
    await db.delete(tripDays).where(eq(tripDays.id, id));
    return true;
  }

  // Trip activity methods
  async createTripActivity(activity: InsertTripActivity): Promise<TripActivity> {
    const [newActivity] = await db.insert(tripActivities).values(activity).returning();
    return newActivity;
  }

  async getTripActivities(dayId: string): Promise<TripActivity[]> {
    return await db.select().from(tripActivities).where(eq(tripActivities.dayId, dayId)).orderBy(asc(tripActivities.time));
  }

  async updateTripActivity(id: string, data: Partial<TripActivity>): Promise<TripActivity | undefined> {
    const [activity] = await db.update(tripActivities).set(data).where(eq(tripActivities.id, id)).returning();
    return activity || undefined;
  }

  async deleteTripActivity(id: string): Promise<boolean> {
    await db.delete(tripActivities).where(eq(tripActivities.id, id));
    return true;
  }

  // Destination video methods
  async getDestinationVideos(): Promise<DestinationVideo[]> {
    return await db.select().from(destinationVideos);
  }

  async getDestinationVideo(destination: string): Promise<DestinationVideo | undefined> {
    const [video] = await db.select().from(destinationVideos).where(eq(destinationVideos.destination, destination.toLowerCase()));
    return video || undefined;
  }

  async upsertDestinationVideo(video: InsertDestinationVideo): Promise<DestinationVideo> {
    const existing = await this.getDestinationVideo(video.destination);
    if (existing) {
      const [updated] = await db.update(destinationVideos).set(video).where(eq(destinationVideos.id, existing.id)).returning();
      return updated;
    }
    const [newVideo] = await db.insert(destinationVideos).values({ ...video, destination: video.destination.toLowerCase() }).returning();
    return newVideo;
  }

  // Affiliate program methods
  async getAffiliatePrograms(): Promise<AffiliateProgram[]> {
    return await db.select().from(affiliatePrograms).orderBy(desc(affiliatePrograms.createdAt));
  }

  async getAffiliateProgramById(id: string): Promise<AffiliateProgram | undefined> {
    const [program] = await db.select().from(affiliatePrograms).where(eq(affiliatePrograms.id, id));
    return program || undefined;
  }

  async createAffiliateProgram(program: InsertAffiliateProgram): Promise<AffiliateProgram> {
    const [newProgram] = await db.insert(affiliatePrograms).values(program).returning();
    return newProgram;
  }

  async updateAffiliateProgram(id: string, data: Partial<AffiliateProgram>): Promise<AffiliateProgram | undefined> {
    const [program] = await db.update(affiliatePrograms).set({ ...data, updatedAt: new Date() }).where(eq(affiliatePrograms.id, id)).returning();
    return program || undefined;
  }

  async deleteAffiliateProgram(id: string): Promise<boolean> {
    await db.delete(affiliatePrograms).where(eq(affiliatePrograms.id, id));
    return true;
  }

  // Reminder methods
  async getTripReminders(tripId?: string): Promise<TripReminder[]> {
    if (tripId) {
      return await db.select().from(tripReminders).where(eq(tripReminders.tripId, tripId)).orderBy(desc(tripReminders.createdAt));
    }
    return await db.select().from(tripReminders).orderBy(desc(tripReminders.createdAt));
  }

  async getTripReminderById(id: string): Promise<TripReminder | undefined> {
    const [reminder] = await db.select().from(tripReminders).where(eq(tripReminders.id, id));
    return reminder || undefined;
  }

  async createTripReminder(reminder: InsertTripReminder): Promise<TripReminder> {
    const [newReminder] = await db.insert(tripReminders).values(reminder).returning();
    return newReminder;
  }

  async updateTripReminder(id: string, data: Partial<TripReminder>): Promise<TripReminder | undefined> {
    const [reminder] = await db.update(tripReminders).set({ ...data, updatedAt: new Date() }).where(eq(tripReminders.id, id)).returning();
    return reminder || undefined;
  }

  async deleteTripReminder(id: string): Promise<boolean> {
    await db.delete(tripReminders).where(eq(tripReminders.id, id));
    return true;
  }

  async getPendingReminders(): Promise<TripReminder[]> {
    return await db.select().from(tripReminders).where(eq(tripReminders.status, "pending")).orderBy(asc(tripReminders.scheduledAt));
  }

  // Reminder config methods
  async getReminderConfigs(): Promise<ReminderConfig[]> {
    return await db.select().from(reminderConfigs).orderBy(desc(reminderConfigs.createdAt));
  }

  async getReminderConfigById(id: string): Promise<ReminderConfig | undefined> {
    const [config] = await db.select().from(reminderConfigs).where(eq(reminderConfigs.id, id));
    return config || undefined;
  }

  async createReminderConfig(config: InsertReminderConfig): Promise<ReminderConfig> {
    const [newConfig] = await db.insert(reminderConfigs).values(config).returning();
    return newConfig;
  }

  async updateReminderConfig(id: string, data: Partial<ReminderConfig>): Promise<ReminderConfig | undefined> {
    const [config] = await db.update(reminderConfigs).set(data).where(eq(reminderConfigs.id, id)).returning();
    return config || undefined;
  }

  async deleteReminderConfig(id: string): Promise<boolean> {
    await db.delete(reminderConfigs).where(eq(reminderConfigs.id, id));
    return true;
  }

  // B2B Lead methods
  async getB2bLeads(filters?: { source?: string; status?: string; minScore?: number }): Promise<B2bLead[]> {
    let query = db.select().from(b2bLeads);
    
    if (filters?.source) {
      query = query.where(eq(b2bLeads.source, filters.source)) as typeof query;
    }
    if (filters?.status) {
      query = query.where(eq(b2bLeads.status, filters.status)) as typeof query;
    }
    
    const results = await query.orderBy(desc(b2bLeads.score));
    
    if (filters?.minScore) {
      return results.filter(l => (l.score || 0) >= filters.minScore!);
    }
    return results;
  }

  async getB2bLeadById(id: string): Promise<B2bLead | undefined> {
    const [lead] = await db.select().from(b2bLeads).where(eq(b2bLeads.id, id));
    return lead || undefined;
  }

  async createB2bLead(lead: InsertB2bLead): Promise<B2bLead> {
    const [newLead] = await db.insert(b2bLeads).values(lead).returning();
    return newLead;
  }

  async createB2bLeads(leads: InsertB2bLead[]): Promise<B2bLead[]> {
    if (leads.length === 0) return [];
    const newLeads = await db.insert(b2bLeads).values(leads).returning();
    return newLeads;
  }

  async updateB2bLead(id: string, data: Partial<B2bLead>): Promise<B2bLead | undefined> {
    const [lead] = await db.update(b2bLeads).set({ ...data, updatedAt: new Date() }).where(eq(b2bLeads.id, id)).returning();
    return lead || undefined;
  }

  async deleteB2bLead(id: string): Promise<boolean> {
    await db.delete(b2bLeads).where(eq(b2bLeads.id, id));
    return true;
  }

  async getB2bLeadStats(): Promise<{ total: number; bySource: Record<string, number>; byStatus: Record<string, number>; avgScore: number }> {
    const allLeads = await db.select().from(b2bLeads);
    const bySource: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    let totalScore = 0;
    
    for (const lead of allLeads) {
      bySource[lead.source] = (bySource[lead.source] || 0) + 1;
      byStatus[lead.status] = (byStatus[lead.status] || 0) + 1;
      totalScore += lead.score || 0;
    }
    
    return {
      total: allLeads.length,
      bySource,
      byStatus,
      avgScore: allLeads.length > 0 ? Math.round(totalScore / allLeads.length) : 0,
    };
  }

  // ─── Lead Pool ──────────────────────────────────────────────────────────────
  async getLeadPool(filters?: { status?: string; source?: string; priority?: string }): Promise<LeadPool[]> {
    let results = await db.select().from(leadPool).orderBy(desc(leadPool.createdAt));
    if (filters?.status) results = results.filter(l => l.status === filters.status);
    if (filters?.source) results = results.filter(l => l.source === filters.source);
    if (filters?.priority) results = results.filter(l => l.priority === filters.priority);
    return results;
  }

  async getLeadById(id: string): Promise<LeadPool | undefined> {
    const [lead] = await db.select().from(leadPool).where(eq(leadPool.id, id));
    return lead || undefined;
  }

  async createLead(lead: InsertLeadPool): Promise<LeadPool> {
    const [newLead] = await db.insert(leadPool).values(lead).returning();
    return newLead;
  }

  async updateLead(id: string, data: Partial<LeadPool>): Promise<LeadPool | undefined> {
    const [lead] = await db.update(leadPool).set({ ...data, updatedAt: new Date() }).where(eq(leadPool.id, id)).returning();
    return lead || undefined;
  }

  async deleteLead(id: string): Promise<boolean> {
    await db.delete(leadPool).where(eq(leadPool.id, id));
    return true;
  }

  // ─── Vendor Contracts ───────────────────────────────────────────────────────
  async getVendorContracts(filters?: { status?: string; vendorType?: string }): Promise<VendorContract[]> {
    let results = await db.select().from(vendorContracts).orderBy(desc(vendorContracts.createdAt));
    if (filters?.status) results = results.filter(v => v.status === filters.status);
    if (filters?.vendorType) results = results.filter(v => v.vendorType === filters.vendorType);
    return results;
  }

  async getVendorById(id: string): Promise<VendorContract | undefined> {
    const [vendor] = await db.select().from(vendorContracts).where(eq(vendorContracts.id, id));
    return vendor || undefined;
  }

  async createVendorContract(vendor: InsertVendorContract): Promise<VendorContract> {
    const [newVendor] = await db.insert(vendorContracts).values(vendor).returning();
    return newVendor;
  }

  async updateVendorContract(id: string, data: Partial<VendorContract>): Promise<VendorContract | undefined> {
    const [vendor] = await db.update(vendorContracts).set({ ...data, updatedAt: new Date() }).where(eq(vendorContracts.id, id)).returning();
    return vendor || undefined;
  }

  async deleteVendorContract(id: string): Promise<boolean> {
    await db.delete(vendorContracts).where(eq(vendorContracts.id, id));
    return true;
  }

  // ─── Deal Publisher ─────────────────────────────────────────────────────────
  async getDealPublisher(filters?: { status?: string; dealType?: string }): Promise<DealPublisherItem[]> {
    let results = await db.select().from(dealPublisher).orderBy(desc(dealPublisher.createdAt));
    if (filters?.status) results = results.filter(d => d.status === filters.status);
    if (filters?.dealType) results = results.filter(d => d.dealType === filters.dealType);
    return results;
  }

  async getDealById(id: string): Promise<DealPublisherItem | undefined> {
    const [deal] = await db.select().from(dealPublisher).where(eq(dealPublisher.id, id));
    return deal || undefined;
  }

  async createDeal(deal: InsertDealPublisher): Promise<DealPublisherItem> {
    const [newDeal] = await db.insert(dealPublisher).values(deal).returning();
    return newDeal;
  }

  async updateDeal(id: string, data: Partial<DealPublisherItem>): Promise<DealPublisherItem | undefined> {
    const [deal] = await db.update(dealPublisher).set({ ...data, updatedAt: new Date() }).where(eq(dealPublisher.id, id)).returning();
    return deal || undefined;
  }

  async deleteDeal(id: string): Promise<boolean> {
    await db.delete(dealPublisher).where(eq(dealPublisher.id, id));
    return true;
  }

  // ─── Affiliate Events ───────────────────────────────────────────────────────
  async createAffiliateEvent(event: InsertAffiliateEvent): Promise<AffiliateEvent> {
    const [newEvent] = await db.insert(affiliateEvents).values(event).returning();
    return newEvent;
  }

  async getAffiliateEvents(affiliateProgramId?: string): Promise<AffiliateEvent[]> {
    const results = await db.select().from(affiliateEvents).orderBy(desc(affiliateEvents.createdAt));
    if (affiliateProgramId) return results.filter(e => e.affiliateProgramId === affiliateProgramId);
    return results;
  }

  // ─── Agent Tier System ────────────────────────────────────────────────────

  async getAgentProfile(userId: string): Promise<AgentProfile | undefined> {
    const [profile] = await db.select().from(agentProfiles).where(eq(agentProfiles.userId, userId));
    return profile || undefined;
  }

  async getAllAgentProfiles(): Promise<AgentProfile[]> {
    return db.select().from(agentProfiles);
  }

  async upsertAgentProfile(userId: string, data: Partial<InsertAgentProfile>): Promise<AgentProfile> {
    const existing = await this.getAgentProfile(userId);
    if (existing) {
      const [updated] = await db.update(agentProfiles)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(agentProfiles.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(agentProfiles)
        .values({ userId, ...data })
        .returning();
      return created;
    }
  }

  async getAgentMissions(agentId: string): Promise<AgentMission[]> {
    return db.select().from(agentMissions).where(eq(agentMissions.agentId, agentId)).orderBy(desc(agentMissions.createdAt));
  }

  async createAgentMission(mission: InsertAgentMission): Promise<AgentMission> {
    const [created] = await db.insert(agentMissions).values(mission).returning();
    await this.createActionLog({
      agentId: mission.agentId,
      actionType: "MISSION_ASSIGNED",
      details: `Mission assigned: "${mission.title}" (${mission.clientClass?.toUpperCase()}, ${mission.complexity})${mission.clientName ? ` for client ${mission.clientName}` : ""}.`,
      metadata: { missionId: created.id } as any,
    });
    return created;
  }

  async updateAgentMission(id: string, data: Partial<AgentMission>): Promise<AgentMission | undefined> {
    const [mission] = await db.update(agentMissions).set(data).where(eq(agentMissions.id, id)).returning();
    if (mission && data.status === "completed" && data.outcome) {
      await this.createActionLog({
        agentId: mission.agentId,
        actionType: "MISSION_COMPLETED",
        details: `Mission completed: "${mission.title}" — Outcome: ${data.outcome}${data.rating ? `, Rating: ${data.rating}/5` : ""}${data.onTimeDelivery === false ? ", Late delivery" : ""}${data.isEscalated ? ", Escalated" : ""}.`,
        metadata: { missionId: id, outcome: data.outcome, rating: data.rating } as any,
      });
    }
    return mission || undefined;
  }

  async deleteAgentMission(id: string): Promise<boolean> {
    await db.delete(agentMissions).where(eq(agentMissions.id, id));
    return true;
  }

  async getTierHistory(agentId: string): Promise<TierHistoryEntry[]> {
    return db.select().from(tierHistory).where(eq(tierHistory.agentId, agentId)).orderBy(desc(tierHistory.createdAt));
  }

  async createTierHistory(entry: InsertTierHistory): Promise<TierHistoryEntry> {
    const [created] = await db.insert(tierHistory).values(entry).returning();
    return created;
  }

  async getActionLogs(agentId: string): Promise<ActionLogEntry[]> {
    return db.select().from(actionLogs).where(eq(actionLogs.agentId, agentId)).orderBy(desc(actionLogs.createdAt));
  }

  async createActionLog(log: InsertActionLog): Promise<ActionLogEntry> {
    const [created] = await db.insert(actionLogs).values(log).returning();
    return created;
  }

  async computeAgentStats(agentId: string): Promise<{ totalMissions: number; activeMissions: number; successRate30d: number; avgRating30d: number; successRate90d: number }> {
    const missions = await db.select().from(agentMissions).where(eq(agentMissions.agentId, agentId));
    const now = new Date();
    const cutoff30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const cutoff90d = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const completed = missions.filter(m => m.status !== "active");
    const active = missions.filter(m => m.status === "active").length;
    const recent30 = missions.filter(m => m.completedAt && m.completedAt >= cutoff30d);
    const recent90 = missions.filter(m => m.completedAt && m.completedAt >= cutoff90d);
    const successRate30d = recent30.length === 0 ? 0 : recent30.filter(m => m.outcome === "success").length / recent30.length;
    const successRate90d = recent90.length === 0 ? 0 : recent90.filter(m => m.outcome === "success").length / recent90.length;
    const rated30 = recent30.filter(m => m.rating != null);
    const avgRating30d = rated30.length === 0 ? 0 : rated30.reduce((s, m) => s + m.rating!, 0) / rated30.length;
    return { totalMissions: completed.length, activeMissions: active, successRate30d, avgRating30d, successRate90d };
  }

  async evaluateAndUpdateTier(agentId: string): Promise<{ promoted: boolean; fromTier?: number; toTier?: number; toTierName?: string; reason?: string }> {
    const profile = await this.getAgentProfile(agentId);
    if (!profile) return { promoted: false };
    const stats = await this.computeAgentStats(agentId);
    const currentTier = profile.tier;
    const rule = PROMOTION_RULES.find(r => r.fromTier === currentTier);
    if (!rule) return { promoted: false };
    const qualified = stats.totalMissions >= rule.minMissions && stats.successRate30d >= rule.minSuccess && stats.avgRating30d >= rule.minRating;
    if (!qualified) return { promoted: false };
    const newTier = currentTier + 1;
    const toTierName = TIER_NAMES[newTier] || "Unknown";
    const reason = `Promoted from ${TIER_NAMES[currentTier]} (Tier ${currentTier}) to ${toTierName} (Tier ${newTier}) — ${stats.totalMissions} missions, ${(stats.successRate30d * 100).toFixed(0)}% success (30d), ${stats.avgRating30d.toFixed(2)} avg rating (30d).`;
    await db.update(agentProfiles).set({ tier: newTier, updatedAt: new Date() }).where(eq(agentProfiles.userId, agentId));
    await db.insert(tierHistory).values({ agentId, fromTier: currentTier, toTier: newTier, changeType: "promotion", reason, metricsSnapshot: stats as any });
    await db.insert(actionLogs).values({ agentId, actionType: "PROMOTION", details: reason, metadata: { stats } as any });
    return { promoted: true, fromTier: currentTier, toTier: newTier, toTierName, reason };
  }
}

export const storage = new MemStorage();
