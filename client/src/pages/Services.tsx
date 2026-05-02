import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServicesSection } from "@/components/ServicesSection";
import { SurveyChat } from "@/components/SurveyChat";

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
      <main className="flex-1 pt-16">
        <ServicesSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
