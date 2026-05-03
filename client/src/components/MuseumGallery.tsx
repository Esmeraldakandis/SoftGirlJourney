import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Camera, ChevronLeft, ChevronRight, Globe, Heart, Sparkles } from "lucide-react";
import { Link } from "wouter";

import arizonaImage from "@assets/stock_images/arizona_desert_lands_afe6e1bd.jpg";
import hawaiiImage from "@assets/stock_images/maui_hawaii_gorgeous_8a1dc102.jpg";
import arubaImage from "@assets/stock_images/aruba_caribbean_crys_49ab3d87.jpg";
import brazilImage from "@assets/stock_images/brazil_rio_de_janeir_5d04e7f2.jpg";
import islandImage from "@assets/stock_images/tropical_island_ocea_6560af18.jpg";
import culturalImage from "@assets/stock_images/cultural_tour_local__4f9a3b37.jpg";
import baliImage from "@assets/stock_images/bali_indonesia_tropi_38c1e002.jpg";
import parisImage from "@assets/stock_images/paris_france_eiffel__40bc7135.jpg";
import tropicalImage from "@assets/stock_images/tropical_beach_parad_d9e768f3.jpg";
import ncImage from "@assets/stock_images/blue_ridge_mountains_48ccfeb2.jpg";

const GALLERY_DESTINATIONS = [
  {
    id: 1,
    name: "Sedona, Arizona",
    subtitle: "Red Rock Country",
    image: arizonaImage,
    description: "Where ancient red rocks meet spiritual energy. A desert wonderland of breathtaking vistas and mystical vortexes.",
    coordinates: "34.8697° N, 111.7610° W",
    continent: "North America",
    tourId: "1"
  },
  {
    id: 2,
    name: "Maui, Hawaii",
    subtitle: "The Valley Isle",
    image: hawaiiImage,
    description: "Paradise found in the Pacific. From the Road to Hana to Haleakala's sunrise, pure tropical magic awaits.",
    coordinates: "20.7984° N, 156.3319° W",
    continent: "Pacific Islands",
    tourId: "6"
  },
  {
    id: 3,
    name: "Aruba",
    subtitle: "One Happy Island",
    image: arubaImage,
    description: "Crystal waters, white sand beaches, and endless sunshine. The Caribbean's best-kept secret for pure bliss.",
    coordinates: "12.5211° N, 69.9683° W",
    continent: "Caribbean",
    tourId: "4"
  },
  {
    id: 4,
    name: "Rio de Janeiro",
    subtitle: "Cidade Maravilhosa",
    image: brazilImage,
    description: "Where mountains meet the sea and samba fills the air. Experience the rhythm of Brazil's vibrant soul.",
    coordinates: "22.9068° S, 43.1729° W",
    continent: "South America",
    tourId: "5"
  },
  {
    id: 5,
    name: "Punta Cana",
    subtitle: "Dominican Republic",
    image: tropicalImage,
    description: "Palm-lined beaches, all-inclusive luxury, and Bávaro's turquoise water. The Caribbean vacation everyone needs.",
    coordinates: "18.5601° N, 68.3725° W",
    continent: "Caribbean",
    tourId: "8"
  },
  {
    id: 6,
    name: "Bali, Indonesia",
    subtitle: "Island of the Gods",
    image: baliImage,
    description: "Rice terraces, healing temples, world-class spas, and the most photogenic sunsets on earth. A trip for the soul.",
    coordinates: "8.4095° S, 115.1889° E",
    continent: "Asia",
    tourId: "10"
  },
  {
    id: 7,
    name: "Paris, France",
    subtitle: "City of Light & Love",
    image: parisImage,
    description: "The Eiffel Tower, Seine river cruises, champagne in Montmartre, and the world's greatest art. C'est magnifique.",
    coordinates: "48.8566° N, 2.3522° E",
    continent: "Europe",
    tourId: "9"
  },
  {
    id: 8,
    name: "Jamaica",
    subtitle: "One Love",
    image: islandImage,
    description: "Dunn's River Falls, Doctor's Cave Beach, jerk chicken, and the warmest people on earth. Feel the rhythm.",
    coordinates: "18.1096° N, 77.2975° W",
    continent: "Caribbean",
    tourId: "7"
  },
  {
    id: 9,
    name: "Blue Ridge Mountains",
    subtitle: "North Carolina",
    image: ncImage,
    description: "Misty mountain views, Asheville's vibrant arts scene, the Biltmore Estate, and cascading waterfalls.",
    coordinates: "35.5951° N, 82.5515° W",
    continent: "North America",
    tourId: "2"
  },
  {
    id: 10,
    name: "Marrakech",
    subtitle: "The Red City",
    image: culturalImage,
    description: "Ancient souks, ornate riads, and spice-scented air. Where centuries of culture come alive in vibrant color.",
    coordinates: "31.6295° N, 7.9811° W",
    continent: "Africa",
    tourId: null
  }
];

export function MuseumGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const nextSlide = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % GALLERY_DESTINATIONS.length);
  };

  const prevSlide = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + GALLERY_DESTINATIONS.length) % GALLERY_DESTINATIONS.length);
  };

  const currentDestination = GALLERY_DESTINATIONS[activeIndex];

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    })
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background via-card/50 to-background overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-pink-500/20 text-primary mb-4">
            <Camera className="w-4 h-4" />
            <span className="text-sm font-medium">Wanderlust Gallery</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="text-section-title-museum">
            Destinations That Inspire
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Immerse yourself in the world's most breathtaking locations. Each destination tells a story waiting to become yours.
          </p>
        </motion.div>

        <div className="relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-[500px]">
            <div className="relative aspect-[4/3] rounded-md overflow-hidden">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={activeIndex}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0"
                >
                  <img
                    src={currentDestination.image}
                    alt={currentDestination.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                  
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <Badge className="bg-white/20 backdrop-blur-sm text-white border-0">
                      <Globe className="w-3 h-3 mr-1" />
                      {currentDestination.continent}
                    </Badge>
                  </div>
                  
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="absolute bottom-4 left-4 right-4"
                  >
                    <p className="text-white/80 text-xs font-mono flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {currentDestination.coordinates}
                    </p>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              <div className="absolute bottom-4 right-4 flex gap-2 z-10">
                <Button
                  size="icon"
                  variant="secondary"
                  className="bg-white/20 backdrop-blur-sm border-0 text-white"
                  onClick={prevSlide}
                  data-testid="button-gallery-prev"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  className="bg-white/20 backdrop-blur-sm border-0 text-white"
                  onClick={nextSlide}
                  data-testid="button-gallery-next"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <motion.div
              key={`info-${activeIndex}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="space-y-6"
            >
              <div>
                <p className="text-primary font-medium text-sm uppercase tracking-wider mb-2">
                  {currentDestination.subtitle}
                </p>
                <h3 className="text-4xl sm:text-5xl font-bold mb-4" data-testid="text-destination-name">
                  {currentDestination.name}
                </h3>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {currentDestination.description}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <Link href={currentDestination.tourId ? `/tour/${currentDestination.tourId}` : "/discover"}>
                  <Button size="lg" className="gap-2" data-testid="button-explore-destination">
                    <Sparkles className="w-4 h-4" />
                    {currentDestination.tourId ? "Book This Trip" : "Explore Destinations"}
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="gap-2">
                    <Heart className="w-4 h-4" />
                    Plan My Trip
                  </Button>
                </Link>
              </div>

              <div className="flex gap-2 pt-4">
                {GALLERY_DESTINATIONS.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setDirection(index > activeIndex ? 1 : -1);
                      setActiveIndex(index);
                    }}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === activeIndex 
                        ? 'w-8 bg-primary' 
                        : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                    data-testid={`button-gallery-dot-${index}`}
                  />
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-3 md:grid-cols-6 gap-4"
          >
            {GALLERY_DESTINATIONS.map((dest, index) => (
              <button
                key={dest.id}
                onClick={() => {
                  setDirection(index > activeIndex ? 1 : -1);
                  setActiveIndex(index);
                }}
                className={`relative aspect-square rounded-md overflow-hidden group ${
                  index === activeIndex ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
                }`}
                data-testid={`button-gallery-thumb-${index}`}
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className={`absolute inset-0 transition-opacity duration-300 ${
                  index === activeIndex 
                    ? 'bg-primary/20' 
                    : 'bg-black/40 group-hover:bg-black/20'
                }`} />
                <p className="absolute bottom-1 left-1 right-1 text-white text-[10px] font-medium truncate">
                  {dest.name}
                </p>
              </button>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
