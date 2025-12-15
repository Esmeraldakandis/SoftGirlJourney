import type { Tour, Service, Deal, Testimonial, GalleryImage } from "@shared/schema";

import heroImage from "@assets/stock_images/tropical_beach_parad_d9e768f3.jpg";
import arizonaImage from "@assets/stock_images/arizona_desert_lands_afe6e1bd.jpg";
import northCarolinaImage from "@assets/stock_images/north_carolina_mount_245832ec.jpg";
import oahuImage from "@assets/stock_images/hawaii_oahu_north_sh_865b9f3a.jpg";
import mauiImage from "@assets/stock_images/maui_hawaii_tropical_c3986812.jpg";
import arubaImage from "@assets/stock_images/aruba_caribbean_beac_a7064b67.jpg";
import brazilImage from "@assets/stock_images/brazil_rio_de_janeir_5d04e7f2.jpg";
import medicalImage from "@assets/stock_images/medical_travel_healt_8fddcdd5.jpg";
import culturalImage from "@assets/stock_images/cultural_tour_local__4f9a3b37.jpg";
import honeymoonImage from "@assets/stock_images/luxury_honeymoon_cou_14a1a967.jpg";
import islandImage from "@assets/stock_images/tropical_island_ocea_6560af18.jpg";
import avatar1 from "@assets/stock_images/woman_portrait_profe_5b5927c2.jpg";
import avatar2 from "@assets/stock_images/woman_portrait_profe_4cbd040f.jpg";
import avatar3 from "@assets/stock_images/woman_portrait_profe_5f340182.jpg";
import avatar4 from "@assets/stock_images/man_portrait_profess_d24ad671.jpg";
import avatar5 from "@assets/stock_images/man_portrait_profess_51890d7d.jpg";
import avatar6 from "@assets/stock_images/man_portrait_profess_8b67eb20.jpg";

export { heroImage };

export const tours: Tour[] = [
  {
    id: "1",
    name: "Arizona Desert Escape",
    location: "Arizona, USA",
    image: arizonaImage,
    price: 1200,
    duration: "5 Days",
    maxPeople: 12,
    category: "desert",
    description: "Explore the stunning red rocks of Sedona, the majestic Grand Canyon, and experience the magic of Arizona's desert landscapes. Perfect for adventurous souls seeking natural beauty.",
    dates: "June 25-30, 2026"
  },
  {
    id: "2",
    name: "North Carolina Mountains",
    location: "North Carolina, USA",
    image: northCarolinaImage,
    price: 950,
    duration: "4 Days",
    maxPeople: 15,
    category: "mountain",
    description: "Discover the breathtaking Blue Ridge Mountains with scenic drives, charming mountain towns, and peaceful nature retreats. A perfect getaway for relaxation and adventure.",
    dates: "July 23-27, 2025"
  },
  {
    id: "3",
    name: "Hawaii Island Hopper",
    location: "Hawaii, USA",
    image: oahuImage,
    price: 2800,
    duration: "7 Days",
    maxPeople: 10,
    category: "beach",
    description: "Experience the best of Hawaii with this dual-island adventure! Start on O'ahu's legendary North Shore, then fly to Maui for tropical paradise. Surf, hike, and soak in aloha vibes.",
    dates: "Sept 1-8, 2026"
  },
  {
    id: "4",
    name: "ABC Islands Caribbean",
    location: "Aruba, Curacao & Bonaire",
    image: arubaImage,
    price: 3200,
    duration: "10 Days",
    maxPeople: 12,
    category: "beach",
    description: "Island hop through the stunning ABC Islands! Explore Aruba's white beaches, Curacao's colorful architecture, and Bonaire's world-class diving. The ultimate Caribbean adventure.",
    dates: "Nov 4-14, 2026"
  },
  {
    id: "5",
    name: "Brazil New Year's",
    location: "Rio de Janeiro, Brazil",
    image: brazilImage,
    price: 2500,
    duration: "7 Days",
    maxPeople: 15,
    category: "beach",
    description: "Ring in the New Year Brazilian style! Experience Rio's famous Copacabana Beach NYE celebration, explore stunning beaches, and dance to samba rhythms. An unforgettable celebration!",
    dates: "Dec 30, 2025 - Jan 6, 2026"
  },
  {
    id: "6",
    name: "Maui Paradise",
    location: "Maui, Hawaii",
    image: mauiImage,
    price: 1800,
    duration: "4 Days",
    maxPeople: 10,
    category: "beach",
    description: "Experience Maui's magical beaches, the Road to Hana, and stunning sunsets. Perfect for those seeking tropical relaxation and natural beauty in paradise.",
    dates: "Sept 4-8, 2026"
  }
];

export const services: Service[] = [
  {
    id: "1",
    title: "Medical Support",
    description: "We manage planning and booking for your adventure. Our services ensure a smooth travel experience with comprehensive medical support.",
    image: medicalImage
  },
  {
    id: "2",
    title: "Cultural Tours",
    description: "We handle the planning and booking for your adventure, ensuring every detail is covered for a seamless cultural travel experience.",
    image: culturalImage
  },
  {
    id: "3",
    title: "Honeymoon Planning",
    description: "Let us take care of your romantic adventure planning and bookings, so you can enjoy a hassle-free honeymoon journey.",
    image: honeymoonImage
  }
];

export const deals: Deal[] = [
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

export const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Sarah Mitchell",
    role: "Marketing Manager",
    image: avatar1,
    content: "I had an amazing experience with Soft Girl Travels! Their personalized service made my trip unforgettable. From stunning accommodations to curated itineraries, everything was perfect."
  },
  {
    id: "2",
    name: "James Wilson",
    role: "UX Designer",
    image: avatar4,
    content: "I cannot recommend Soft Girl Travels enough. Their commitment to excellence truly sets them apart. I can't wait to book my next adventure with them!"
  },
  {
    id: "3",
    name: "Emily Chen",
    role: "Software Engineer",
    image: avatar2,
    content: "Exploring the world with Soft Girl Travels was a dream! Their dedication to creating unforgettable moments was clear in every detail of our trip."
  },
  {
    id: "4",
    name: "Michael Brown",
    role: "Product Designer",
    image: avatar5,
    content: "The customer service at Soft Girl Travels exceeded my expectations. Every detail was carefully thought out, ensuring a memorable journey."
  },
  {
    id: "5",
    name: "Olivia Taylor",
    role: "Art Director",
    image: avatar3,
    content: "Traveling with Soft Girl Travels was a delight. Their knowledge of each destination made the trip both educational and enjoyable. Highly recommended!"
  },
  {
    id: "6",
    name: "David Garcia",
    role: "Content Writer",
    image: avatar6,
    content: "My journey with Soft Girl Travels was nothing short of extraordinary. The team's dedication to creating memories made every moment special."
  }
];

export const galleryImages: GalleryImage[] = [
  { id: "1", src: arizonaImage, alt: "Arizona Desert", category: "desert" },
  { id: "2", src: northCarolinaImage, alt: "North Carolina Mountains", category: "mountain" },
  { id: "3", src: oahuImage, alt: "O'ahu North Shore, Hawaii", category: "beach" },
  { id: "4", src: mauiImage, alt: "Maui, Hawaii", category: "beach" },
  { id: "5", src: arubaImage, alt: "Aruba Caribbean", category: "beach" },
  { id: "6", src: brazilImage, alt: "Rio de Janeiro, Brazil", category: "beach" },
  { id: "7", src: islandImage, alt: "Tropical Paradise", category: "beach" },
  { id: "8", src: heroImage, alt: "Beach Paradise", category: "beach" }
];
