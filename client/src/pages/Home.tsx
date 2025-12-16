import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ToursSection } from "@/components/ToursSection";
import { ServicesSection } from "@/components/ServicesSection";
import { MuseumGallery } from "@/components/MuseumGallery";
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
        <MuseumGallery />
        <GallerySection />
      </main>
      <Footer />
      <SurveyChat />
    </div>
  );
}
