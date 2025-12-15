import { type User, type InsertUser, type Tour, type Service, type Deal, type Testimonial, type GalleryImage } from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tours: Tour[];
  private services: Service[];
  private deals: Deal[];
  private testimonials: Testimonial[];
  private galleryImages: GalleryImage[];

  constructor() {
    this.users = new Map();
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
        description: "Experience the city of lights with its iconic Eiffel Tower, world-class cuisine, and romantic ambiance."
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
        description: "Discover the perfect blend of ancient traditions and futuristic innovation in Japan's capital."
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
        description: "The city that never sleeps awaits with Broadway shows, iconic landmarks, and diverse neighborhoods."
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
        description: "Explore royal palaces, historic landmarks, and vibrant markets in Britain's capital."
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
        description: "Walk through ancient history with the Colosseum, Vatican, and authentic Italian cuisine."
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
        description: "Experience luxury, modern marvels, and desert adventures in this glamorous city."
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
        description: "Find serenity in tropical temples, pristine beaches, and lush rice terraces."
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
        description: "Breathtaking mountain views, charming villages, and world-class skiing adventures."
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
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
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
}

export const storage = new MemStorage();
