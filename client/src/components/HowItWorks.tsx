import { Heart, MessageCircle, Map, Plane, Star } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const steps = [
  {
    icon: MessageCircle,
    number: "01",
    title: "Tell us your dream",
    description: "Chat with Yul or fill out a quick form. Share your destination wishlist, travel style, dates, and budget. No judgment — dream big.",
    color: "text-pink-500 bg-pink-50 dark:bg-pink-950/30",
  },
  {
    icon: Heart,
    number: "02",
    title: "We build your plan",
    description: "Esmeralda personally curates your itinerary — hotels, flights, activities, transfers, and insider recommendations tailored to your vibe.",
    color: "text-rose-500 bg-rose-50 dark:bg-rose-950/30",
  },
  {
    icon: Map,
    number: "03",
    title: "You review & adjust",
    description: "We'll send you a beautiful itinerary to review. Love something? Keep it. Want changes? We'll fine-tune until it's exactly right.",
    color: "text-orange-500 bg-orange-50 dark:bg-orange-950/30",
  },
  {
    icon: Plane,
    number: "04",
    title: "Pack your bags",
    description: "Once everything is confirmed, you get your client portal with all your trip details, day-by-day schedule, and 24/7 support contact.",
    color: "text-purple-500 bg-purple-50 dark:bg-purple-950/30",
  },
  {
    icon: Star,
    number: "05",
    title: "Live your best trip",
    description: "Go explore! We're here if anything comes up. When you're back, we'll be ready to plan the next one.",
    color: "text-yellow-500 bg-yellow-50 dark:bg-yellow-950/30",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 bg-muted/20" id="how-it-works">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <Plane className="w-4 h-4" />
            Simple Process
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            From first dream to boarding pass — we handle everything so you just have to show up and glow.
          </p>
        </div>

        {/* Desktop: horizontal steps */}
        <div className="hidden lg:flex items-start gap-0 mb-12" data-testid="how-it-works-steps">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex-1 relative" data-testid={`step-${i + 1}`}>
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div className="absolute top-8 left-1/2 w-full h-0.5 bg-border z-0" />
                )}
                <div className="flex flex-col items-center text-center px-4 relative z-10">
                  <div className={`w-16 h-16 rounded-full ${step.color} flex items-center justify-center mb-4 border-4 border-background shadow-md`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold text-muted-foreground mb-1">{step.number}</span>
                  <h3 className="font-semibold text-sm mb-2 leading-tight">{step.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile: vertical steps */}
        <div className="lg:hidden space-y-6 mb-12">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex gap-4 items-start" data-testid={`step-mobile-${i + 1}`}>
                <div className={`w-12 h-12 rounded-full ${step.color} flex items-center justify-center shrink-0 border-2 border-background shadow`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-muted-foreground">{step.number}</span>
                  <h3 className="font-semibold mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <Link href="/contact">
            <Button size="lg" data-testid="button-how-it-works-cta">
              <Heart className="w-4 h-4 mr-2" />
              Start Planning My Trip
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
