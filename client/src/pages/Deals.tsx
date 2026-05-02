import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DealsSection } from "@/components/DealsSection";
import { SurveyChat } from "@/components/SurveyChat";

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
      <main className="flex-1 pt-16">
        <DealsSection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
