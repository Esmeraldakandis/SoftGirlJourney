import { type User, type InsertUser, type Tour, type Service, type Deal, type Testimonial, type GalleryImage, type Booking, type InsertBooking, bookings, users, surveySessions, surveyMessages, blogPosts, clients, clientTrips, tripDays, tripActivities, destinationVideos, type SurveySession, type InsertSurveySession, type SurveyMessage, type InsertSurveyMessage, type BlogPost, type InsertBlogPost, type Client, type InsertClient, type ClientTrip, type InsertClientTrip, type TripDay, type InsertTripDay, type TripActivity, type InsertTripActivity, type DestinationVideo, type InsertDestinationVideo } from "@shared/schema";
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
        name: "Paris",
        location: "France",
        image: "/attached_assets/stock_images/paris_france_eiffel__40bc7135.jpg",
        price: 1500,
        duration: "10 - 15 Days",
        maxPeople: 20,
        category: "city",
        description: "Experience the city of lights with its iconic Eiffel Tower, world-class cuisine, and romantic ambiance. Stroll along the Seine, explore world-famous museums, and indulge in French pastries at charming cafes.",
        highlights: [
          "Visit the iconic Eiffel Tower at sunset",
          "Explore the Louvre Museum's masterpieces",
          "Stroll through Montmartre's artistic streets",
          "Cruise along the Seine River",
          "Taste authentic French cuisine"
        ],
        itinerary: [
          { day: 1, title: "Arrival in Paris", description: "Welcome to Paris! Airport pickup and transfer to your boutique hotel. Evening welcome dinner with wine tasting." },
          { day: 2, title: "Eiffel Tower & Seine Cruise", description: "Morning visit to the Eiffel Tower with champagne. Afternoon free for shopping. Evening Seine River cruise with dinner." },
          { day: 3, title: "Art & Culture Day", description: "Full day exploring the Louvre and Musée d'Orsay. Evening at a traditional French cabaret." },
          { day: 4, title: "Versailles Excursion", description: "Day trip to the Palace of Versailles. Explore the gardens and royal apartments." },
          { day: 5, title: "Montmartre & Farewell", description: "Morning in Montmartre, visit Sacré-Cœur. Farewell lunch and airport transfer." }
        ],
        inclusions: [
          "4-star boutique hotel accommodation",
          "Daily breakfast and select meals",
          "All entrance fees and guided tours",
          "Private airport transfers",
          "Seine River dinner cruise",
          "Professional English-speaking guide"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Personal expenses and tips",
          "Meals not mentioned"
        ]
      },
      {
        id: "2",
        name: "Tokyo",
        location: "Japan",
        image: "/attached_assets/stock_images/tokyo_japan_city_sky_81450dc4.jpg",
        price: 2000,
        duration: "9 - 12 Days",
        maxPeople: 15,
        category: "city",
        description: "Discover the perfect blend of ancient traditions and futuristic innovation in Japan's capital. From serene temples to neon-lit streets, Tokyo offers an unforgettable cultural experience.",
        highlights: [
          "Experience traditional tea ceremony",
          "Visit ancient Senso-ji Temple",
          "Explore vibrant Shibuya Crossing",
          "Day trip to Mount Fuji",
          "Taste authentic sushi at Tsukiji"
        ],
        itinerary: [
          { day: 1, title: "Welcome to Tokyo", description: "Arrive at Narita/Haneda Airport. Transfer to hotel in Shinjuku. Evening exploration of Golden Gai." },
          { day: 2, title: "Traditional Tokyo", description: "Visit Senso-ji Temple in Asakusa, traditional tea ceremony, and kimono experience." },
          { day: 3, title: "Modern Tokyo", description: "Explore Shibuya, Harajuku, and Akihabara. Evening robot restaurant experience." },
          { day: 4, title: "Mount Fuji Day Trip", description: "Full-day excursion to Mount Fuji and Lake Kawaguchi." },
          { day: 5, title: "Culinary Adventure", description: "Tsukiji Market tour, sushi-making class, and farewell dinner." }
        ],
        inclusions: [
          "Premium hotel accommodation",
          "Daily breakfast",
          "JR Pass for transportation",
          "All guided tours and activities",
          "Tea ceremony and cooking class",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Lunch and dinner (unless specified)",
          "Personal expenses"
        ]
      },
      {
        id: "3",
        name: "New York",
        location: "USA",
        image: "/attached_assets/stock_images/new_york_city_manhat_5cadba13.jpg",
        price: 1800,
        duration: "9 - 12 Days",
        maxPeople: 20,
        category: "city",
        description: "The city that never sleeps awaits with Broadway shows, iconic landmarks, and diverse neighborhoods. Experience the energy of Manhattan and discover why NYC is the world's cultural capital.",
        highlights: [
          "See a Broadway show",
          "Visit the Statue of Liberty",
          "Walk through Central Park",
          "Explore Times Square",
          "Shop on Fifth Avenue"
        ],
        itinerary: [
          { day: 1, title: "Manhattan Arrival", description: "Arrive at JFK/Newark. Transfer to midtown hotel. Evening Times Square orientation." },
          { day: 2, title: "Iconic Landmarks", description: "Visit Statue of Liberty and Ellis Island. Evening Broadway show." },
          { day: 3, title: "Central Park & Museums", description: "Morning in Central Park, afternoon at the Metropolitan Museum of Art." },
          { day: 4, title: "Brooklyn Adventure", description: "Walk the Brooklyn Bridge, explore DUMBO and Brooklyn Heights." },
          { day: 5, title: "Shopping & Farewell", description: "Fifth Avenue shopping, farewell dinner with skyline views." }
        ],
        inclusions: [
          "4-star Times Square hotel",
          "Daily breakfast",
          "Broadway show tickets",
          "Statue of Liberty ferry",
          "Museum admissions",
          "Airport transfers"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Most meals",
          "Shopping and tips"
        ]
      },
      {
        id: "4",
        name: "London",
        location: "UK",
        image: "/attached_assets/stock_images/london_uk_big_ben_to_9297cb03.jpg",
        price: 1600,
        duration: "4 - 8 Days",
        maxPeople: 25,
        category: "city",
        description: "Explore royal palaces, historic landmarks, and vibrant markets in Britain's capital. From the Tower of London to West End theaters, London combines history with modern sophistication.",
        highlights: [
          "Tour Buckingham Palace",
          "See the Crown Jewels",
          "Ride the London Eye",
          "Explore Borough Market",
          "Attend a West End show"
        ],
        itinerary: [
          { day: 1, title: "Royal Welcome", description: "Arrive at Heathrow. Hotel check-in near Westminster. Evening walk along the Thames." },
          { day: 2, title: "Royal London", description: "Buckingham Palace, Westminster Abbey, and Big Ben. Afternoon tea experience." },
          { day: 3, title: "Tower & Thames", description: "Tower of London with Crown Jewels. Thames River cruise. London Eye at sunset." },
          { day: 4, title: "Culture & Shopping", description: "British Museum, Covent Garden, and West End show. Farewell dinner." }
        ],
        inclusions: [
          "Central London hotel",
          "Daily English breakfast",
          "All attraction tickets",
          "Afternoon tea experience",
          "West End show tickets",
          "Airport transfers"
        ],
        exclusions: [
          "International flights",
          "Travel insurance",
          "Lunch and dinner",
          "Personal expenses"
        ]
      },
      {
        id: "5",
        name: "Rome",
        location: "Italy",
        image: "/attached_assets/stock_images/rome_italy_colosseum_0b53956e.jpg",
        price: 1400,
        duration: "9 - 12 Days",
        maxPeople: 16,
        category: "city",
        description: "Walk through ancient history with the Colosseum, Vatican, and authentic Italian cuisine. Rome's timeless beauty and rich heritage create an unforgettable journey through the ages.",
        highlights: [
          "Skip-the-line Colosseum tour",
          "Vatican Museums & Sistine Chapel",
          "Toss a coin at Trevi Fountain",
          "Pasta-making class",
          "Explore Trastevere neighborhood"
        ],
        itinerary: [
          { day: 1, title: "Benvenuti a Roma", description: "Arrive at Fiumicino Airport. Transfer to hotel near Spanish Steps. Welcome aperitivo." },
          { day: 2, title: "Ancient Rome", description: "Colosseum, Roman Forum, and Palatine Hill. Traditional Roman dinner." },
          { day: 3, title: "Vatican City", description: "Vatican Museums, Sistine Chapel, and St. Peter's Basilica. Papal audience (if available)." },
          { day: 4, title: "La Dolce Vita", description: "Trevi Fountain, Spanish Steps, pasta-making class. Farewell dinner in Trastevere." }
        ],
        inclusions: [
          "Boutique hotel near city center",
          "Daily Italian breakfast",
          "Skip-the-line attraction tickets",
          "Cooking class",
          "Wine tasting",
          "Airport transfers"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Lunch (unless specified)",
          "Gratuities"
        ]
      },
      {
        id: "6",
        name: "Dubai",
        location: "UAE",
        image: "/attached_assets/stock_images/dubai_uae_skyline_bu_feaf4081.jpg",
        price: 2400,
        duration: "9 - 12 Days",
        maxPeople: 12,
        category: "city",
        description: "Experience luxury, modern marvels, and desert adventures in this glamorous city. From the world's tallest building to golden sand dunes, Dubai offers extraordinary experiences.",
        highlights: [
          "Visit Burj Khalifa observation deck",
          "Desert safari with dinner",
          "Luxury yacht cruise",
          "Gold Souk shopping",
          "Dubai Mall and fountain show"
        ],
        itinerary: [
          { day: 1, title: "Luxury Arrival", description: "VIP airport pickup. Check-in at 5-star resort. Evening at Dubai Mall with fountain show." },
          { day: 2, title: "Iconic Dubai", description: "Burj Khalifa sunrise experience. Dubai Frame. Lunch at Atlantis The Palm." },
          { day: 3, title: "Desert Adventure", description: "Morning at leisure. Afternoon desert safari with dune bashing, camel riding, and BBQ dinner." },
          { day: 4, title: "Old Dubai & Modern Luxury", description: "Explore Dubai Creek, Gold Souk. Afternoon yacht cruise. Farewell dinner at Burj Al Arab." }
        ],
        inclusions: [
          "5-star resort accommodation",
          "Daily breakfast and select meals",
          "Private luxury transfers",
          "All activities and entrance fees",
          "Desert safari experience",
          "Yacht cruise"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Personal shopping",
          "Spa treatments"
        ]
      },
      {
        id: "7",
        name: "Bali",
        location: "Indonesia",
        image: "/attached_assets/stock_images/bali_indonesia_tropi_38c1e002.jpg",
        price: 1300,
        duration: "7 - 10 Days",
        maxPeople: 18,
        category: "beach",
        description: "Find serenity in tropical temples, pristine beaches, and lush rice terraces. Bali offers a perfect blend of spiritual experiences, natural beauty, and relaxation.",
        highlights: [
          "Visit sacred Uluwatu Temple",
          "Explore Ubud rice terraces",
          "Relax on pristine beaches",
          "Traditional Balinese spa",
          "Sunrise at Mount Batur"
        ],
        itinerary: [
          { day: 1, title: "Island Paradise Arrival", description: "Arrive at Ngurah Rai Airport. Transfer to Seminyak resort. Evening beach sunset." },
          { day: 2, title: "Ubud Culture", description: "Sacred Monkey Forest, Tegallalang Rice Terraces, traditional art villages." },
          { day: 3, title: "Temple & Beach", description: "Morning at Tirta Empul Temple. Afternoon at Uluwatu with Kecak fire dance at sunset." },
          { day: 4, title: "Mount Batur Sunrise", description: "Early morning trek to Mount Batur. Hot springs. Afternoon spa treatment." },
          { day: 5, title: "Beach Relaxation", description: "Free day at Nusa Dua beaches. Optional water sports. Farewell dinner." }
        ],
        inclusions: [
          "Beachfront villa accommodation",
          "Daily breakfast",
          "All tours and activities",
          "Spa treatment",
          "Airport transfers",
          "English-speaking guide"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Optional water sports",
          "Personal expenses"
        ]
      },
      {
        id: "8",
        name: "Swiss Alps",
        location: "Switzerland",
        image: "/attached_assets/stock_images/mountain_hiking_adve_7180588b.jpg",
        price: 2200,
        duration: "6 - 9 Days",
        maxPeople: 14,
        category: "mountain",
        description: "Breathtaking mountain views, charming villages, and world-class skiing adventures. Experience the pristine beauty of the Swiss Alps and the legendary Swiss hospitality.",
        highlights: [
          "Scenic train through mountains",
          "Visit charming Zermatt",
          "See the iconic Matterhorn",
          "Swiss chocolate experience",
          "Mountain cable car rides"
        ],
        itinerary: [
          { day: 1, title: "Welcome to Switzerland", description: "Arrive in Zurich. Transfer to Interlaken. Evening Swiss fondue dinner." },
          { day: 2, title: "Jungfrau Region", description: "Train to Jungfraujoch - Top of Europe. Stunning Alpine views." },
          { day: 3, title: "Zermatt & Matterhorn", description: "Travel to Zermatt via Glacier Express. Afternoon exploring car-free village." },
          { day: 4, title: "Mountain Adventures", description: "Gornergrat Railway for Matterhorn views. Optional hiking or skiing." },
          { day: 5, title: "Swiss Chocolate & Farewell", description: "Chocolate factory visit in Zurich. Swiss watch shopping. Farewell dinner." }
        ],
        inclusions: [
          "4-star Alpine hotels",
          "Daily breakfast and dinners",
          "Swiss Travel Pass",
          "All cable car and mountain trains",
          "Chocolate factory tour",
          "Professional mountain guide"
        ],
        exclusions: [
          "Flights",
          "Travel insurance",
          "Lunches",
          "Optional activities"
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
        image: "/attached_assets/stock_images/cultural_tour_museum_15cb746b.jpg"
      },
      {
        id: "3",
        title: "Honeymoon Planning",
        description: "Let us take care of your romantic adventure planning and bookings, so you can enjoy a hassle-free honeymoon journey.",
        image: "/attached_assets/stock_images/romantic_couple_hone_c7e28316.jpg"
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
        name: "Sarah Mitchell",
        role: "Marketing Manager",
        image: "/attached_assets/stock_images/woman_portrait_profe_5b5927c2.jpg",
        content: "I had an amazing experience with Soft Girl Travels! Their personalized service made my trip unforgettable. From stunning accommodations to curated itineraries, everything was perfect."
      },
      {
        id: "2",
        name: "James Wilson",
        role: "UX Designer",
        image: "/attached_assets/stock_images/man_portrait_profess_d24ad671.jpg",
        content: "I cannot recommend Soft Girl Travels enough. Their commitment to excellence truly sets them apart. I can't wait to book my next adventure with them!"
      },
      {
        id: "3",
        name: "Emily Chen",
        role: "Software Engineer",
        image: "/attached_assets/stock_images/woman_portrait_profe_4cbd040f.jpg",
        content: "Exploring the world with Soft Girl Travels was a dream! Their dedication to creating unforgettable moments was clear in every detail of our trip."
      },
      {
        id: "4",
        name: "Michael Brown",
        role: "Product Designer",
        image: "/attached_assets/stock_images/man_portrait_profess_51890d7d.jpg",
        content: "The customer service at Soft Girl Travels exceeded my expectations. Every detail was carefully thought out, ensuring a memorable journey."
      },
      {
        id: "5",
        name: "Olivia Taylor",
        role: "Art Director",
        image: "/attached_assets/stock_images/woman_portrait_profe_5f340182.jpg",
        content: "Traveling with Soft Girl Travels was a delight. Their knowledge of each destination made the trip both educational and enjoyable. Highly recommended!"
      },
      {
        id: "6",
        name: "David Garcia",
        role: "Content Writer",
        image: "/attached_assets/stock_images/man_portrait_profess_8b67eb20.jpg",
        content: "My journey with Soft Girl Travels was nothing short of extraordinary. The team's dedication to creating memories made every moment special."
      }
    ];
    this.galleryImages = [
      { id: "1", src: "/attached_assets/stock_images/paris_france_eiffel__40bc7135.jpg", alt: "Paris, France", category: "city" },
      { id: "2", src: "/attached_assets/stock_images/tokyo_japan_city_sky_81450dc4.jpg", alt: "Tokyo, Japan", category: "city" },
      { id: "3", src: "/attached_assets/stock_images/bali_indonesia_tropi_38c1e002.jpg", alt: "Bali, Indonesia", category: "beach" },
      { id: "4", src: "/attached_assets/stock_images/mountain_hiking_adve_7180588b.jpg", alt: "Mountain Adventure", category: "mountain" },
      { id: "5", src: "/attached_assets/stock_images/tropical_island_ocea_6560af18.jpg", alt: "Tropical Island", category: "beach" },
      { id: "6", src: "/attached_assets/stock_images/dubai_uae_skyline_bu_feaf4081.jpg", alt: "Dubai, UAE", category: "city" },
      { id: "7", src: "/attached_assets/stock_images/forest_nature_hiking_289779fb.jpg", alt: "Forest Trail", category: "forest" },
      { id: "8", src: "/attached_assets/stock_images/rome_italy_colosseum_0b53956e.jpg", alt: "Rome, Italy", category: "city" },
      { id: "9", src: "/attached_assets/stock_images/mountain_hiking_adve_946a3476.jpg", alt: "Mountain Vista", category: "mountain" },
      { id: "10", src: "/attached_assets/stock_images/london_uk_big_ben_to_9297cb03.jpg", alt: "London, UK", category: "city" },
      { id: "11", src: "/attached_assets/stock_images/new_york_city_manhat_5cadba13.jpg", alt: "New York, USA", category: "city" },
      { id: "12", src: "/attached_assets/stock_images/tropical_beach_parad_d9e768f3.jpg", alt: "Beach Paradise", category: "beach" }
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
}

export const storage = new MemStorage();
