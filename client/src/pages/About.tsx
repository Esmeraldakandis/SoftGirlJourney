import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Star, Globe, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import logoMascot from "@assets/generated_images/soft_girl_mascot_logo.png";

const values = [
  {
    icon: Heart,
    title: "Personalized to You",
    description: "Every trip is crafted around your energy, vibe, budget, and bucket list. No cookie-cutter packages.",
  },
  {
    icon: Globe,
    title: "Global Connections",
    description: "Insider relationships with hotels, guides, and local experiences that you won't find on Google.",
  },
  {
    icon: Star,
    title: "Luxury on Any Budget",
    description: "From first-class splurges to boutique budget gems — we find the most beautiful options at every price point.",
  },
  {
    icon: Sparkles,
    title: "Soft Girl Aesthetic",
    description: "We believe travel should feel magical, feminine, and fun. Every detail — from the itinerary to the vibe — reflects that.",
  },
];

const milestones = [
  { year: "2023", event: "Soft Girl Travels founded by Esmeralda" },
  { year: "2024", event: "First 50 clients sent to dream destinations" },
  { year: "2024", event: "AI-powered trip planning launched" },
  { year: "2025", event: "Expanded to Caribbean, Brazil & beyond" },
  { year: "2026", event: "1,000+ wanderlust moments created" },
];

export default function About() {
  useEffect(() => {
    document.title = "About Esmeralda & Soft Girl Travels — Our Story";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      (meta as HTMLMetaElement).name = "description";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "Meet Esmeralda, the heart behind Soft Girl Travels. Born from a love of adventure and beautiful places, we're on a mission to help you see the world — your way.");
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-50 via-rose-50 to-background dark:from-pink-950/20 dark:via-rose-950/10 pointer-events-none" />
        <div className="relative container mx-auto px-4 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-0 hover:bg-primary/10">
                <Heart className="w-3 h-3 mr-1" /> Our Story
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Travel designed{" "}
                <span className="text-primary italic">for you,</span>
                <br />by someone who loves it
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Hi, I'm Esmeralda — founder, travel curator, and your personal guide to the world's most beautiful places.
                Soft Girl Travels was born from my obsession with finding the perfect trip for every type of soul.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/contact">
                  <Button size="lg" data-testid="button-about-contact">
                    Let's Plan Your Trip
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/discover">
                  <Button size="lg" variant="outline" data-testid="button-about-discover">
                    Explore Destinations
                  </Button>
                </Link>
              </div>
            </div>

            {/* Photo card */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-rose-300/20 rounded-3xl blur-xl" />
                <Card className="relative overflow-hidden rounded-3xl shadow-2xl border-0 w-80">
                  <CardContent className="p-0">
                    <div className="aspect-[3/4] bg-gradient-to-br from-pink-100 to-rose-200 dark:from-pink-900 dark:to-rose-950 flex items-center justify-center">
                      <img
                        src={logoMascot}
                        alt="Esmeralda — Soft Girl Travels"
                        className="w-48 h-48 object-cover rounded-full shadow-lg"
                        data-testid="img-esmeralda"
                      />
                    </div>
                    <div className="p-6 text-center">
                      <p className="font-bold text-xl">Esmeralda</p>
                      <p className="text-sm text-muted-foreground">Founder & Travel Curator</p>
                      <div className="flex justify-center gap-1 mt-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                {/* Floating badge */}
                <div className="absolute -bottom-4 -left-4 bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-3 flex items-center gap-2 border border-border" data-testid="badge-trips">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Destinations</p>
                    <p className="font-bold text-sm">40+ Countries</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Origin story */}
      <section className="py-16 container mx-auto px-4 max-w-3xl">
        <h2 className="text-3xl font-bold mb-6 text-center">How it all started</h2>
        <div className="prose prose-lg max-w-none text-muted-foreground space-y-4 text-center">
          <p>
            I took my first solo trip at 23 — a spontaneous flight to Aruba with a carry-on and a lot of hope.
            That trip changed everything. I came back knowing that travel wasn't just a hobby; it was my purpose.
          </p>
          <p>
            After years of planning my own adventures and those of friends and family (everyone called me for advice),
            I realized I could turn this passion into something real. Soft Girl Travels was born from the belief that
            every woman deserves to see the world — beautifully, safely, and exactly the way she imagined it.
          </p>
          <p>
            Today, I help clients create once-in-a-lifetime experiences — from spa retreats in Bali to sailing the
            Caribbean, city glamour in Paris, and road trips through the American Southwest. Every trip is a story,
            and I'm here to help you write yours.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-3xl font-bold mb-2 text-center">What we stand for</h2>
          <p className="text-muted-foreground text-center mb-10">The principles that guide every trip we plan</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <Card key={v.title} className="text-center" data-testid={`card-value-${v.title.toLowerCase().replace(/\s+/g, "-")}`}>
                  <CardContent className="pt-6 pb-5">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{v.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{v.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 container mx-auto px-4 max-w-2xl">
        <h2 className="text-3xl font-bold mb-2 text-center">Our journey</h2>
        <p className="text-muted-foreground text-center mb-10">Milestones that shaped Soft Girl Travels</p>
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-8">
            {milestones.map((m, i) => (
              <div key={i} className="flex gap-6 items-start" data-testid={`milestone-${i}`}>
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center z-10 relative">
                    <span className="text-xs font-bold text-primary">{m.year}</span>
                  </div>
                </div>
                <div className="pt-4">
                  <p className="font-medium">{m.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-rose-100/30 dark:from-primary/10 dark:to-rose-950/20">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <Sparkles className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Ready to wander?</h2>
          <p className="text-muted-foreground mb-8">
            Let's make your dream trip happen. Tell me where you want to go and I'll handle the rest.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact">
              <Button size="lg" data-testid="button-about-cta-contact">
                <Heart className="w-4 h-4 mr-2" />
                Start Planning
              </Button>
            </Link>
            <Link href="/">
              <Button size="lg" variant="outline" data-testid="button-about-cta-home">
                View Our Tours
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <SurveyChat />
    </div>
  );
}
