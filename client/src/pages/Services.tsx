import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServicesSection } from "@/components/ServicesSection";
import { SurveyChat } from "@/components/SurveyChat";
import { Heart, Star, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Services() {
  useEffect(() => {
    document.title = "Travel Planning Services | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
    meta.setAttribute("content", "Explore our bespoke travel planning services — custom itineraries, luxury concierge, group travel, honeymoons, and more. Let Soft Girl Travels design your perfect trip.");
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative pt-28 pb-16 overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-background dark:from-pink-950/20 dark:via-rose-950/10">
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(5)].map((_, i) => (
              <Heart
                key={i}
                className="absolute text-primary/10 dark:text-primary/20 animate-pulse"
                style={{ width: 18 + i * 10, height: 18 + i * 10, left: `${6 + i * 18}%`, top: `${10 + (i % 3) * 32}%`, animationDelay: `${i * 0.5}s` }}
              />
            ))}
          </div>
          <div className="relative container mx-auto px-4 max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
              <Sparkles className="w-4 h-4" />
              Bespoke Travel Planning
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Your Trip,{" "}
              <span className="text-primary italic">Your Way</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Whether you're planning a romantic honeymoon, a girls getaway, or a solo luxe adventure — Esmeralda personally designs every detail so you just have to show up and glow.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/contact">
                <Button size="lg" data-testid="button-services-cta">
                  <Heart className="w-4 h-4 mr-2" />
                  Start Planning
                </Button>
              </Link>
              <Link href="/deals">
                <Button size="lg" variant="outline" data-testid="button-services-deals">
                  <Star className="w-4 h-4 mr-2" />
                  View Deals
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <ServicesSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
