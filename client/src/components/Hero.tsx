import { Button } from "@/components/ui/button";
import { heroImage } from "@/lib/data";
import { Play, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-32">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
          <span className="text-sm text-white/90 font-medium">
            15+ Years of Adventure Experience
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight" data-testid="text-hero-title">
          Escape to Paradise
        </h1>

        <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed" data-testid="text-hero-subtitle">
          Ignite your wanderlust and unlock a world of possibilities. From serene beaches to bustling cities, we offer a diverse range of travel packages to suit every taste and budget.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="min-w-[160px] text-base"
            data-testid="button-book-tour-hero"
          >
            Book a Tour
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="min-w-[160px] text-base bg-white/10 backdrop-blur-sm border-white/30 text-white"
            data-testid="button-learn-more"
          >
            <Play className="w-4 h-4 mr-2" />
            Learn More
          </Button>
        </div>

        <div className="flex items-center justify-center gap-8 mt-16">
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-white" data-testid="text-stat-years">15+</p>
            <p className="text-sm text-white/70">Years Experience</p>
          </div>
          <div className="w-px h-12 bg-white/20" />
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-white" data-testid="text-stat-guides">10+</p>
            <p className="text-sm text-white/70">Expert Guides</p>
          </div>
          <div className="w-px h-12 bg-white/20" />
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-white" data-testid="text-stat-travelers">9.6K+</p>
            <p className="text-sm text-white/70">Happy Travelers</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-white/40 flex justify-center pt-2">
          <div className="w-1 h-3 rounded-full bg-white/60" />
        </div>
      </div>
    </section>
  );
}
