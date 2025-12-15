import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type TourCategory = "all" | "beach" | "mountain" | "city" | "forest";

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
