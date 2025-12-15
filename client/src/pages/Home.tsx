import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ToursSection } from "@/components/ToursSection";
import { ServicesSection } from "@/components/ServicesSection";
import { DealsSection } from "@/components/DealsSection";
import { GallerySection } from "@/components/GallerySection";
import { Footer } from "@/components/Footer";
import { SurveyChat } from "@/components/SurveyChat";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <ToursSection />
        <ServicesSection />
        <DealsSection />
        <GallerySection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
