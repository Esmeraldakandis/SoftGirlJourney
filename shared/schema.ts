import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isAdmin: boolean("is_admin").default(false),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type TourCategory = "all" | "beach" | "mountain" | "city" | "forest" | "desert" | "cultural" | "medical" | "wellness";

export interface TourItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface Tour {
  id: string;
  name: string;
  location: string;
  image: string;
  price: number;
  duration: string;
  maxPeople: number;
  category: TourCategory;
  description: string;
  featured?: boolean;
  rating?: string;
  destination?: string;
  dates?: string;
  itinerary?: TourItineraryDay[];
  inclusions?: string[];
  exclusions?: string[];
  highlights?: string[];
}

export interface Service {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  discount: number;
  targetAudience: string;
  icon: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  image: string;
  content: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  category: TourCategory;
}

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tourId: varchar("tour_id").notNull(),
  tourName: text("tour_name").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  startDate: timestamp("start_date").notNull(),
  travelers: integer("travelers").notNull(),
  totalPrice: integer("total_price").notNull(),
  specialRequests: text("special_requests"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  stripeSessionId: text("stripe_session_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookingsRelations = relations(bookings, ({ }) => ({}));

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  paymentStatus: true,
  stripeSessionId: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// Survey sessions for AI chat with Yul
export const surveySessions = pgTable("survey_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  status: text("status").notNull().default("active"), // active, completed, abandoned
  leadName: text("lead_name"),
  leadEmail: text("lead_email"),
  travelStyle: text("travel_style"),
  budgetRange: text("budget_range"),
  groupSize: text("group_size"),
  preferredDestinations: text("preferred_destinations"),
  travelTimeline: text("travel_timeline"),
  summary: text("summary"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const surveyMessages = pgTable("survey_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => surveySessions.id),
  role: text("role").notNull(), // user, assistant, system
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const surveySessionsRelations = relations(surveySessions, ({ many }) => ({
  messages: many(surveyMessages),
}));

export const surveyMessagesRelations = relations(surveyMessages, ({ one }) => ({
  session: one(surveySessions, {
    fields: [surveyMessages.sessionId],
    references: [surveySessions.id],
  }),
}));

export const insertSurveySessionSchema = createInsertSchema(surveySessions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertSurveyMessageSchema = createInsertSchema(surveyMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertSurveySession = z.infer<typeof insertSurveySessionSchema>;
export type SurveySession = typeof surveySessions.$inferSelect;
export type InsertSurveyMessage = z.infer<typeof insertSurveyMessageSchema>;
export type SurveyMessage = typeof surveyMessages.$inferSelect;

// Blog posts
export const blogPosts = pgTable("blog_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  coverImage: text("cover_image"),
  authorName: text("author_name").default("Soft Girl Travels"),
  status: text("status").notNull().default("draft"), // draft, published
  tags: text("tags").array(),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const blogPostsRelations = relations(blogPosts, ({ }) => ({}));

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  publishedAt: true,
});

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

// Client profiles for personalized experiences
export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  preferredDestination: text("preferred_destination"),
  travelStyle: text("travel_style"),
  budgetRange: text("budget_range"),
  notes: text("notes"),
  status: text("status").notNull().default("lead"), // lead, qualified, booked, vip
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clientsRelations = relations(clients, ({ many }) => ({
  trips: many(clientTrips),
}));

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

// Client trip itineraries (Funliday-style trip planning)
export const clientTrips = pgTable("client_trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  name: text("name").notNull(),
  destination: text("destination").notNull(),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  status: text("status").notNull().default("planning"), // planning, confirmed, completed, cancelled
  totalBudget: integer("total_budget"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clientTripsRelations = relations(clientTrips, ({ one, many }) => ({
  client: one(clients, {
    fields: [clientTrips.clientId],
    references: [clients.id],
  }),
  days: many(tripDays),
}));

export const insertClientTripSchema = createInsertSchema(clientTrips).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertClientTrip = z.infer<typeof insertClientTripSchema>;
export type ClientTrip = typeof clientTrips.$inferSelect;

// Trip day-by-day itinerary
export const tripDays = pgTable("trip_days", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull().references(() => clientTrips.id),
  dayNumber: integer("day_number").notNull(),
  date: timestamp("date"),
  title: text("title").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tripDaysRelations = relations(tripDays, ({ one, many }) => ({
  trip: one(clientTrips, {
    fields: [tripDays.tripId],
    references: [clientTrips.id],
  }),
  activities: many(tripActivities),
}));

export const insertTripDaySchema = createInsertSchema(tripDays).omit({
  id: true,
  createdAt: true,
});

export type InsertTripDay = z.infer<typeof insertTripDaySchema>;
export type TripDay = typeof tripDays.$inferSelect;

// Trip activities/events
export const tripActivities = pgTable("trip_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dayId: varchar("day_id").notNull().references(() => tripDays.id),
  time: text("time"),
  title: text("title").notNull(),
  description: text("description"),
  location: text("location"),
  cost: integer("cost"),
  category: text("category"), // flight, hotel, dining, activity, transport, other
  isBooked: boolean("is_booked").default(false),
  bookingReference: text("booking_reference"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tripActivitiesRelations = relations(tripActivities, ({ one }) => ({
  day: one(tripDays, {
    fields: [tripActivities.dayId],
    references: [tripDays.id],
  }),
}));

export const insertTripActivitySchema = createInsertSchema(tripActivities).omit({
  id: true,
  createdAt: true,
});

export type InsertTripActivity = z.infer<typeof insertTripActivitySchema>;
export type TripActivity = typeof tripActivities.$inferSelect;

// Destination video mappings for personalized backdrops
export const destinationVideos = pgTable("destination_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  destination: text("destination").notNull().unique(),
  videoUrl: text("video_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDestinationVideoSchema = createInsertSchema(destinationVideos).omit({
  id: true,
  createdAt: true,
});

export type InsertDestinationVideo = z.infer<typeof insertDestinationVideoSchema>;
export type DestinationVideo = typeof destinationVideos.$inferSelect;

// Affiliate programs and API pipeline
export const affiliatePrograms = pgTable("affiliate_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programName: text("program_name").notNull(),
  website: text("website").notNull(),
  status: text("status").notNull().default("not_applied"), // approved, declined, not_applied, pending
  declineReason: text("decline_reason"),
  notes: text("notes"),
  hasApiIntegration: boolean("has_api_integration").default(false),
  apiNotes: text("api_notes"),
  apiBaseUrl: text("api_base_url"),
  apiAuthType: text("api_auth_type"), // oauth2, api_key, none
  apiKeyName: text("api_key_name"), // e.g., SERPAPI_KEY, VIATOR_KEY
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const affiliateProgramsRelations = relations(affiliatePrograms, ({ }) => ({}));

export const insertAffiliateProgramSchema = createInsertSchema(affiliatePrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAffiliateProgram = z.infer<typeof insertAffiliateProgramSchema>;
export type AffiliateProgram = typeof affiliatePrograms.$inferSelect;

// Trip reminders for Virtual Clock & Reminders system
export const tripReminders = pgTable("trip_reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull().references(() => clientTrips.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  reminderType: text("reminder_type").notNull().default("email"), // email, sms
  triggerType: text("trigger_type").notNull().default("before_trip"), // before_trip, before_activity, custom
  triggerDaysBefore: integer("trigger_days_before").default(1),
  scheduledAt: timestamp("scheduled_at"),
  subject: text("subject"),
  body: text("body"),
  status: text("status").notNull().default("pending"), // pending, sent, failed, cancelled
  sentAt: timestamp("sent_at"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tripRemindersRelations = relations(tripReminders, ({ one }) => ({
  trip: one(clientTrips, {
    fields: [tripReminders.tripId],
    references: [clientTrips.id],
  }),
  client: one(clients, {
    fields: [tripReminders.clientId],
    references: [clients.id],
  }),
}));

export const insertTripReminderSchema = createInsertSchema(tripReminders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  sentAt: true,
  errorMessage: true,
});

export type InsertTripReminder = z.infer<typeof insertTripReminderSchema>;
export type TripReminder = typeof tripReminders.$inferSelect;

// Reminder configuration/templates
export const reminderConfigs = pgTable("reminder_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  reminderType: text("reminder_type").notNull().default("email"), // email, sms
  triggerType: text("trigger_type").notNull().default("before_trip"),
  triggerDaysBefore: integer("trigger_days_before").default(1),
  subjectTemplate: text("subject_template"),
  bodyTemplate: text("body_template"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReminderConfigSchema = createInsertSchema(reminderConfigs).omit({
  id: true,
  createdAt: true,
});

export type InsertReminderConfig = z.infer<typeof insertReminderConfigSchema>;
export type ReminderConfig = typeof reminderConfigs.$inferSelect;

// B2B Leads for LeadShark
export const b2bLeads = pgTable("b2b_leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  company: text("company"),
  contactName: text("contact_name"),
  email: text("email"),
  phone: text("phone"),
  linkedin: text("linkedin"),
  website: text("website"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  country: text("country"),
  industry: text("industry"),
  source: text("source").notNull(), // google_maps, facebook, upwork, instagram, skip_trace, pipeline_labs
  sourceQuery: text("source_query"),
  score: integer("score").default(0),
  icpScore: integer("icp_score").default(0),
  contactabilityScore: integer("contactability_score").default(0),
  intentScore: integer("intent_score").default(0),
  networkScore: integer("network_score").default(0),
  complianceScore: integer("compliance_score").default(0),
  emailStatus: text("email_status"), // verified, unverified, bounced
  intentSignal: text("intent_signal"),
  intentValue: text("intent_value"),
  rawData: jsonb("raw_data"),
  provenance: jsonb("provenance"),
  status: text("status").notNull().default("new"), // new, enriched, qualified, contacted, converted, rejected
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const b2bLeadsRelations = relations(b2bLeads, ({ }) => ({}));

export const insertB2bLeadSchema = createInsertSchema(b2bLeads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertB2bLead = z.infer<typeof insertB2bLeadSchema>;
export type B2bLead = typeof b2bLeads.$inferSelect;

// ─── PLATFORM ECOSYSTEM ─────────────────────────────────────────────────────

// Lead Pool — all incoming leads from every source (website, affiliate, Yul, walk-in)
export const leadPool = pgTable("lead_pool", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: text("source").notNull().default("website"), // website, affiliate, yul_chat, walk_in, referral
  sourceTag: text("source_tag"), // e.g. affiliate program name, referral name
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  destination: text("destination"),
  budget: text("budget"),
  groupSize: text("group_size"),
  travelDates: text("travel_dates"),
  message: text("message"),
  status: text("status").notNull().default("new"), // new, assigned, concierge, booked, closed, rejected
  assignedTo: text("assigned_to"), // agent name/email
  priority: text("priority").notNull().default("normal"), // low, normal, high, vip
  score: integer("score").default(0),
  intakeVerified: boolean("intake_verified").default(false),
  notes: text("notes"),
  convertedClientId: varchar("converted_client_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertLeadPoolSchema = createInsertSchema(leadPool).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLeadPool = z.infer<typeof insertLeadPoolSchema>;
export type LeadPool = typeof leadPool.$inferSelect;

// Vendor Contracts — ERP vendor management
export const vendorContracts = pgTable("vendor_contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorName: text("vendor_name").notNull(),
  vendorType: text("vendor_type").notNull().default("boutique_hotel"), // boutique_hotel, casino_hotel, chain_hotel, airline, tour_operator, restaurant, transport, activity
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  website: text("website"),
  destination: text("destination"),
  contractValue: integer("contract_value"), // in USD
  commissionRate: integer("commission_rate").default(10), // percent
  status: text("status").notNull().default("pending"), // active, pending, expired, cancelled
  notes: text("notes"),
  contractStartDate: timestamp("contract_start_date"),
  contractEndDate: timestamp("contract_end_date"),
  totalPayouts: integer("total_payouts").default(0),
  inventoryCount: integer("inventory_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertVendorContractSchema = createInsertSchema(vendorContracts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertVendorContract = z.infer<typeof insertVendorContractSchema>;
export type VendorContract = typeof vendorContracts.$inferSelect;

// Deal Publisher — published deals from boutique/casino/chain hotels
export const dealPublisher = pgTable("deal_publisher", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  dealType: text("deal_type").notNull().default("boutique"), // boutique, casino, chain, airline, package
  vendorId: varchar("vendor_id"),
  vendorName: text("vendor_name"),
  destination: text("destination").notNull(),
  originalPrice: integer("original_price"),
  discountedPrice: integer("discounted_price"),
  discountPercent: integer("discount_percent").default(0),
  description: text("description"),
  inclusions: text("inclusions").array(),
  featuredImage: text("featured_image"),
  affiliateLink: text("affiliate_link"),
  status: text("status").notNull().default("draft"), // draft, active, expired, paused
  validFrom: timestamp("valid_from"),
  validTo: timestamp("valid_to"),
  clickCount: integer("click_count").default(0),
  bookingCount: integer("booking_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDealPublisherSchema = createInsertSchema(dealPublisher).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDealPublisher = z.infer<typeof insertDealPublisherSchema>;
export type DealPublisherItem = typeof dealPublisher.$inferSelect;

// Affiliate Events — track affiliate callbacks & commissions
export const affiliateEvents = pgTable("affiliate_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  affiliateProgramId: varchar("affiliate_program_id"),
  eventType: text("event_type").notNull().default("click"), // click, lead, booking, commission
  sourceTag: text("source_tag"),
  leadId: varchar("lead_id"),
  bookingId: varchar("booking_id"),
  commissionAmount: integer("commission_amount").default(0), // cents
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAffiliateEventSchema = createInsertSchema(affiliateEvents).omit({
  id: true,
  createdAt: true,
});

export type InsertAffiliateEvent = z.infer<typeof insertAffiliateEventSchema>;
export type AffiliateEvent = typeof affiliateEvents.$inferSelect;

// ─── AGENT TIER SYSTEM — Crystal's Big Cat Promotion Engine ──────────────────

export const TIER_NAMES: Record<number, string> = {
  1: "Cheetah", 2: "Cougar", 3: "Leopard", 4: "Lion", 5: "Jaguar", 6: "Tiger",
};

export const WORKLOAD_LIMITS: Record<number, { soft: number; hard: number }> = {
  1: { soft: 3, hard: 5 }, 2: { soft: 5, hard: 7 }, 3: { soft: 8, hard: 10 },
  4: { soft: 12, hard: 15 }, 5: { soft: 15, hard: 18 }, 6: { soft: 18, hard: 22 },
};

export const PROMOTION_RULES: Array<{ fromTier: number; minMissions: number; minSuccess: number; minRating: number }> = [
  { fromTier: 1, minMissions: 10,  minSuccess: 0.75, minRating: 4.0 },
  { fromTier: 2, minMissions: 25,  minSuccess: 0.80, minRating: 4.2 },
  { fromTier: 3, minMissions: 50,  minSuccess: 0.85, minRating: 4.4 },
  { fromTier: 4, minMissions: 100, minSuccess: 0.90, minRating: 4.6 },
  { fromTier: 5, minMissions: 250, minSuccess: 0.95, minRating: 4.8 },
];

export const agentProfiles = pgTable("agent_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  displayName: text("display_name"),
  email: text("email"),
  phone: text("phone"),
  tier: integer("tier").notNull().default(1),
  agentStatus: text("agent_status").notNull().default("active"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
export const insertAgentProfileSchema = createInsertSchema(agentProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAgentProfile = z.infer<typeof insertAgentProfileSchema>;
export type AgentProfile = typeof agentProfiles.$inferSelect;

export const agentMissions = pgTable("agent_missions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull(),
  clientName: text("client_name"),
  title: text("title").notNull(),
  description: text("description"),
  complexity: text("complexity").notNull().default("simple"),
  clientClass: text("client_class").notNull().default("standard"),
  status: text("status").notNull().default("active"),
  outcome: text("outcome"),
  rating: integer("rating"),
  isEscalated: boolean("is_escalated").default(false),
  escalationResolved: boolean("escalation_resolved").default(false),
  onTimeDelivery: boolean("on_time_delivery"),
  revisionsRequested: integer("revisions_requested").default(0),
  notes: text("notes"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertAgentMissionSchema = createInsertSchema(agentMissions).omit({ id: true, createdAt: true, completedAt: true });
export type InsertAgentMission = z.infer<typeof insertAgentMissionSchema>;
export type AgentMission = typeof agentMissions.$inferSelect;

export const tierHistory = pgTable("tier_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull(),
  fromTier: integer("from_tier").notNull(),
  toTier: integer("to_tier").notNull(),
  changeType: text("change_type").notNull().default("promotion"),
  reason: text("reason").notNull(),
  metricsSnapshot: jsonb("metrics_snapshot"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertTierHistorySchema = createInsertSchema(tierHistory).omit({ id: true, createdAt: true });
export type InsertTierHistory = z.infer<typeof insertTierHistorySchema>;
export type TierHistoryEntry = typeof tierHistory.$inferSelect;

export const actionLogs = pgTable("action_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull(),
  actionType: text("action_type").notNull(),
  details: text("details").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertActionLogSchema = createInsertSchema(actionLogs).omit({ id: true, createdAt: true });
export type InsertActionLog = z.infer<typeof insertActionLogSchema>;
export type ActionLogEntry = typeof actionLogs.$inferSelect;
