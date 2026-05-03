import { Button } from "@/components/ui/button";
import { heroImage } from "@/lib/data";
import { Play, Sparkles, Heart, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import luxuryTravelVideo from "@assets/generated_videos/luxury_travel_montage_video.mp4";

interface HeroProps {
  personalizedVideo?: string;
  destinationName?: string;
}

export function Hero({ personalizedVideo, destinationName }: HeroProps) {
  const scrollToDestinations = () => {
    const element = document.getElementById("destinations");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const videoSrc = personalizedVideo || luxuryTravelVideo;

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        poster={heroImage}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-0" style={{ backgroundImage: `url(${heroImage})` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-32">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
          <span className="text-sm text-white/90 font-medium">
            Your Passport to Playful, Chic Adventures
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight" data-testid="text-hero-title">
          Ready to turn your travel dreams into reality?
        </h1>

        <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed" data-testid="text-hero-subtitle">
          At Soft Girl Travels, we curate experiences that feel as good as they look—think dreamy beaches, vibrant city escapes, and hidden gems that spark joy. Whether you're craving a luxe getaway or a budget-friendly adventure, we design trips that match your vibe, your style, and your wanderlust.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="min-w-[160px] text-base"
            onClick={scrollToDestinations}
            data-testid="button-book-tour-hero"
          >
            Browse Tours
          </Button>
          <Link href="/contact">
            <Button
              variant="outline"
              size="lg"
              className="min-w-[160px] text-base bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
              data-testid="button-plan-trip"
            >
              <Heart className="w-4 h-4 mr-2 fill-current" />
              Plan My Trip
            </Button>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-8 mt-16">
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-white" data-testid="text-stat-destinations">8+</p>
            <p className="text-sm text-white/70">Dream Destinations</p>
          </div>
          <div className="w-px h-12 bg-white/20" />
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-white" data-testid="text-stat-vibes">100%</p>
            <p className="text-sm text-white/70">Good Vibes Only</p>
          </div>
          <div className="w-px h-12 bg-white/20" />
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-white" data-testid="text-stat-custom">Custom</p>
            <p className="text-sm text-white/70">Trip Planning</p>
          </div>
        </div>
      </div>

      <button
        onClick={scrollToDestinations}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 group cursor-pointer transition-transform hover:scale-110 active:scale-95"
        aria-label="Scroll to destinations"
        data-testid="button-scroll-down"
      >
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-14 rounded-full bg-primary/80 backdrop-blur-sm border-2 border-primary-foreground/30 flex flex-col items-center justify-center gap-1 shadow-lg shadow-primary/30 group-hover:bg-primary transition-colors">
            <Heart className="w-4 h-4 text-primary-foreground fill-primary-foreground animate-pulse" />
            <ChevronDown className="w-4 h-4 text-primary-foreground animate-bounce" />
          </div>
          <span className="text-xs text-white/70 font-medium mt-1">Explore</span>
        </div>
      </button>
    </section>
  );
}
