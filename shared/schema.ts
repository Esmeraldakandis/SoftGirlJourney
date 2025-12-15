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

export type TourCategory = "all" | "beach" | "mountain" | "city" | "forest";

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
