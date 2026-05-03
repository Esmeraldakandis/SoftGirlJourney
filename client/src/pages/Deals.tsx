import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DealsSection } from "@/components/DealsSection";
import { SurveyChat } from "@/components/SurveyChat";
import { Flame, Tag, Clock } from "lucide-react";

export default function Deals() {
  useEffect(() => {
    document.title = "Exclusive Travel Deals & Discounts | Soft Girl Travels";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); (meta as HTMLMetaElement).name = "description"; document.head.appendChild(meta); }
    meta.setAttribute("content", "Grab exclusive travel deals, limited-time discounts, and special packages curated by Soft Girl Travels. Don't miss out on these dreamy getaways.");
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative pt-28 pb-16 overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-background dark:from-pink-950/20 dark:via-rose-950/10">
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <Flame
                key={i}
                className="absolute text-primary/10 dark:text-primary/20 animate-pulse"
                style={{ width: 20 + i * 12, height: 20 + i * 12, left: `${8 + i * 15}%`, top: `${15 + (i % 3) * 30}%`, animationDelay: `${i * 0.4}s` }}
              />
            ))}
          </div>
          <div className="relative container mx-auto px-4 max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
              <Tag className="w-4 h-4" />
              Limited-Time Offers
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Exclusive Deals &{" "}
              <span className="text-primary italic">Discounts</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              Hand-picked offers on dreamy destinations — from Caribbean beach escapes to mountain retreats. These deals move fast.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary" />
                Countdown timers on every deal
              </div>
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-primary" />
                New deals added weekly
              </div>
            </div>
          </div>
        </section>

        <DealsSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
